"use client";

import toTitle from "@/utils/to-title";
import { Center, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircleIcon,
  BoxIcon,
  FilmIcon,
  GlobeIcon,
  PauseIcon,
  PlayIcon,
  ScanIcon,
  XIcon,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import type { Group } from "three";
import Loading from "@/app/loading";
import { Button } from "@/components/ui/button";
import useTranslation from "@/hooks/use-translation";
import { bindNarration, type NarrationStatus } from "@/lib/ar/narration";

type ModelOverlayProps = {
  modelURL: string;
  title: string;
  titleZh?: string;
  videoURL?: string;
  audioURL?: string;
  audioZhURL?: string;
  onRescan?: () => void;
  onExit?: () => void;
};

const MODEL_FACE_USER_Y_ROTATION = -Math.PI / 2;

export default function ModelOverlay({
  modelURL,
  title,
  titleZh,
  videoURL,
  audioURL,
  audioZhURL,
  onRescan,
  onExit,
}: ModelOverlayProps) {
  const hasVideo = typeof videoURL === "string" && videoURL.trim().length > 0;
  const mediaKey = `${modelURL}|${videoURL ?? ""}`;
  const [videoSelection, setVideoSelection] = useState<{ key: string; show: boolean }>({
    key: mediaKey,
    show: false,
  });
  const showVideo = hasVideo && videoSelection.key === mediaKey && videoSelection.show;

  return (
    <>
      {showVideo && videoURL ? (
        <OverlayVideo videoURL={videoURL} />
      ) : (
        <FigureModel modelURL={modelURL} />
      )}
      <OverlayHUD
        key={modelURL}
        title={title}
        titleZh={titleZh}
        audioURL={audioURL}
        audioZhURL={audioZhURL}
        hasVideo={hasVideo}
        showVideo={showVideo}
        onSelectVideo={(nextShowVideo) => setVideoSelection({ key: mediaKey, show: nextShowVideo })}
        onRescan={onRescan}
        onExit={onExit}
      />
    </>
  );
}

function FigureModel({ modelURL }: { modelURL: string }) {
  const { t } = useTranslation("ar");
  const interactionRef = useRef({
    activePointers: new Map<number, { x: number; y: number }>(),
    lastX: 0,
    lastY: 0,
    pinchStartDistance: 0,
    pinchStartScale: 1,
  });
  const [rotation, setRotation] = useState({ x: 0, y: MODEL_FACE_USER_Y_ROTATION });
  const [scale, setScale] = useState(1);
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null);
  const [canvasEpoch, setCanvasEpoch] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [loadedAttemptKey, setLoadedAttemptKey] = useState<string | null>(null);

  const attemptKey = `${modelURL}#${canvasEpoch}`;
  const isLoadingModel = !contextLost && loadedAttemptKey !== attemptKey;

  useEffect(() => {
    if (!canvasElement) return;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvasElement.addEventListener("webglcontextlost", handleContextLost);
    canvasElement.addEventListener("webglcontextrestored", handleContextRestored);
    return () => {
      canvasElement.removeEventListener("webglcontextlost", handleContextLost);
      canvasElement.removeEventListener("webglcontextrestored", handleContextRestored);
    };
  }, [canvasElement]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const pointers = interactionRef.current.activePointers;

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointers.size === 1) {
      interactionRef.current.lastX = event.clientX;
      interactionRef.current.lastY = event.clientY;
    }

    if (pointers.size === 2) {
      interactionRef.current.pinchStartDistance = getPointerDistance(pointers);
      interactionRef.current.pinchStartScale = scale;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const pointers = interactionRef.current.activePointers;

    if (!pointers.has(event.pointerId)) return;

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointers.size === 2) {
      const currentDistance = getPointerDistance(pointers);
      const startDistance = interactionRef.current.pinchStartDistance;

      if (startDistance > 0) {
        const nextScale =
          interactionRef.current.pinchStartScale * (currentDistance / startDistance);
        setScale(clamp(nextScale, 0.5, 3));
      }

      return;
    }

    if (pointers.size !== 1) return;

    const deltaX = event.clientX - interactionRef.current.lastX;
    const deltaY = event.clientY - interactionRef.current.lastY;

    interactionRef.current.lastX = event.clientX;
    interactionRef.current.lastY = event.clientY;

    setRotation((current) => ({
      x: clamp(current.x + deltaY * 0.01, -0.8, 0.8),
      y: current.y + deltaX * 0.01,
    }));
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const pointers = interactionRef.current.activePointers;

    pointers.delete(event.pointerId);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (pointers.size === 1) {
      const [remainingPointer] = Array.from(pointers.values());
      interactionRef.current.lastX = remainingPointer.x;
      interactionRef.current.lastY = remainingPointer.y;
    }

    if (pointers.size < 2) {
      interactionRef.current.pinchStartDistance = 0;
      interactionRef.current.pinchStartScale = scale;
    }
  };

  return (
    <>
      <div
        className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
        style={{ touchAction: "none" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <Canvas
          key={attemptKey}
          camera={{ position: [0, 0, 3.2], fov: 35 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => {
            gl.setClearAlpha(0);
            setCanvasElement(gl.domElement);
          }}
        >
          <ambientLight intensity={1.6} />
          <directionalLight position={[2, 3, 4]} intensity={2.2} />
          <React.Suspense fallback={null}>
            <Center>
              <group rotation={[rotation.x, rotation.y, 0]} scale={scale}>
                <RotatingGLB
                  modelURL={modelURL}
                  attemptKey={attemptKey}
                  onReady={setLoadedAttemptKey}
                />
              </group>
            </Center>
          </React.Suspense>
        </Canvas>
      </div>

      {isLoadingModel ? (
        <div className="pointer-events-none absolute inset-0 z-15 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <Loading />
          <p
            role="status"
            className="rounded-full border border-white/15 bg-[#131313]/85 px-4 py-1.5 text-xs text-white/90 backdrop-blur-md sm:text-sm"
          >
            {t("ar.viewer.status.loadingModel")}
          </p>
        </div>
      ) : null}

      {contextLost ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-5 pb-24">
          <section
            role="alert"
            className="pointer-events-auto mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-white/15 bg-[#131313]/95 p-6 text-center text-white shadow-2xl sm:p-8"
          >
            <AlertCircleIcon className="h-8 w-8 text-[#f1d7a4]" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-white/90 sm:text-base">
              {t("ar.viewer.status.webglContextLost")}
            </p>
            <Button
              type="button"
              onClick={() => {
                setContextLost(false);
                setCanvasElement(null);
                setCanvasEpoch((current) => current + 1);
              }}
            >
              {t("ar.viewer.actions.reloadModel")}
            </Button>
          </section>
        </div>
      ) : null}
    </>
  );
}

function OverlayVideo({ videoURL }: { videoURL: string }) {
  return (
    <div className="absolute bg-transparent inset-0 z-10 flex items-center justify-center pointer-events-none">
      <video
        key={videoURL}
        src={videoURL}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-contain scale-110"
      />
    </div>
  );
}

function OverlayHUD({
  title,
  titleZh,
  audioURL,
  audioZhURL,
  hasVideo,
  showVideo,
  onSelectVideo,
  onRescan,
  onExit,
}: {
  title: string;
  titleZh?: string;
  audioURL?: string;
  audioZhURL?: string;
  hasVideo: boolean;
  showVideo: boolean;
  onSelectVideo: (show: boolean) => void;
  onRescan?: () => void;
  onExit?: () => void;
}) {
  const { t, currentLanguage } = useTranslation("ar");
  const reducedMotion = useReducedMotion();
  const appLanguage = currentLanguage === "zh-TW" ? "zh-TW" : "en";
  const [languageOverride, setLanguageOverride] = useState<{
    base: "en" | "zh-TW";
    value: "en" | "zh-TW";
  } | null>(null);
  const language = languageOverride?.base === appLanguage ? languageOverride.value : appLanguage;
  const showTitleZh = language === "zh-TW";
  const source = showTitleZh ? audioZhURL : audioURL;
  const [audioStatus, setAudioStatus] = useState<NarrationStatus>(() =>
    source ? "loading" : "paused"
  );
  const audioRef = useRef<HTMLAudioElement>(null);
  const transportRef = useRef<ReturnType<typeof bindNarration> | null>(null);
  const playingIntentRef = useRef(true);
  const displayedTitle = showTitleZh && titleZh ? titleZh : toTitle(title);

  useEffect(() => {
    const audio = audioRef.current;
    if (!source || !audio) return;
    const transport = bindNarration(
      audio,
      (next) => {
        setAudioStatus(next);
        if (["blocked", "failed", "ended"].includes(next)) playingIntentRef.current = false;
      },
      playingIntentRef.current
    );
    transportRef.current = transport;
    return () => {
      transportRef.current = null;
      transport.dispose();
    };
  }, [source]);

  const effectiveAudioStatus: NarrationStatus | "unavailable" = !source
    ? "unavailable"
    : audioStatus;
  const isPlaying = effectiveAudioStatus === "playing" || effectiveAudioStatus === "loading";
  const message =
    effectiveAudioStatus === "unavailable"
      ? "audioUnavailable"
      : effectiveAudioStatus === "blocked"
        ? "audioBlocked"
        : effectiveAudioStatus === "failed"
          ? "audioFailed"
          : null;
  const inSession = Boolean(onExit || onRescan);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center bg-linear-to-b from-black/65 via-black/20 to-transparent px-4 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-8 text-center">
        <div className="max-w-md" style={{ perspective: 1200 }}>
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={`${language}-${displayedTitle}`}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 16, rotateX: -18, filter: "blur(8px)" }
              }
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -16, rotateX: 18, filter: "blur(6px)" }
              }
              transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={
                showTitleZh
                  ? "block font-chinese text-4xl text-white md:text-6xl"
                  : "block text-3xl font-semibold tracking-[0.14em] text-white uppercase md:text-5xl"
              }
              style={{
                transformOrigin: "50% 50%",
                textShadow:
                  "0 1px 0 rgba(241,215,164,0.85), 0 2px 0 rgba(152,166,138,0.72), 0 3px 0 rgba(19,19,19,0.9), 0 14px 28px rgba(0,0,0,0.45)",
              }}
            >
              {displayedTitle}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 bg-linear-to-t from-black/80 via-black/35 to-transparent px-3 pt-8 ${
          inSession
            ? "pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
            : "pb-[calc(var(--navigation-height)+0.5rem)]"
        }`}
      >
        {message ? (
          <p
            role="status"
            className="max-w-sm rounded-full border border-[#f1d7a4]/35 bg-[#131313]/90 px-3.5 py-1.5 text-center text-xs text-[#f1d7a4] backdrop-blur-md"
          >
            {t(`ar.viewer.status.${message}`)}
          </p>
        ) : null}

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          {hasVideo ? (
            <div
              role="group"
              className="inline-flex items-center rounded-full border border-white/15 bg-[#131313]/80 p-0.5 backdrop-blur-xl"
            >
              <button
                type="button"
                aria-label={t("ar.viewer.actions.showModel")}
                aria-pressed={!showVideo}
                onClick={() => onSelectVideo(false)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                  !showVideo
                    ? "bg-white font-semibold text-[#131313]"
                    : "font-medium text-white/75 hover:text-white"
                }`}
              >
                <BoxIcon size={14} aria-hidden="true" />
                <span>{t("ar.viewer.actions.modelMode")}</span>
              </button>
              <button
                type="button"
                aria-label={t("ar.viewer.actions.showVideo")}
                aria-pressed={showVideo}
                onClick={() => onSelectVideo(true)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                  showVideo
                    ? "bg-white font-semibold text-[#131313]"
                    : "font-medium text-white/75 hover:text-white"
                }`}
              >
                <FilmIcon size={14} aria-hidden="true" />
                <span>{t("ar.viewer.actions.videoMode")}</span>
              </button>
            </div>
          ) : null}

          <button
            type="button"
            aria-label={t("ar.viewer.actions.toggleTitleLanguage")}
            aria-pressed={showTitleZh}
            onClick={() =>
              setLanguageOverride({ base: appLanguage, value: showTitleZh ? "en" : "zh-TW" })
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-[#131313]/80 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xl transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <GlobeIcon size={13} aria-hidden="true" />
            <span className={!showTitleZh ? "font-semibold text-white" : "text-white/55"}>EN</span>
            <span className="text-white/35" aria-hidden="true">
              ·
            </span>
            <span className={showTitleZh ? "font-semibold text-white" : "text-white/55"}>繁</span>
          </button>
        </div>

        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 rounded-full border border-white/15 bg-[#131313]/90 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
          {onExit ? (
            <>
              <button
                type="button"
                aria-label={t("ar.viewer.actions.exit")}
                onClick={onExit}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <XIcon size={15} aria-hidden="true" />
                <span>{t("ar.viewer.actions.exitShort")}</span>
              </button>
              <div className="h-5 w-px shrink-0 bg-white/15" aria-hidden="true" />
            </>
          ) : null}

          <button
            type="button"
            disabled={!source}
            aria-busy={effectiveAudioStatus === "loading"}
            onClick={() => {
              playingIntentRef.current = !isPlaying;
              if (isPlaying) transportRef.current?.pause();
              else void transportRef.current?.play();
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#98a68a] px-4 text-xs font-semibold text-[#131313] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:pointer-events-none disabled:opacity-40"
          >
            {isPlaying ? (
              <PauseIcon size={14} aria-hidden="true" />
            ) : (
              <PlayIcon size={14} aria-hidden="true" />
            )}
            <span>{isPlaying ? t("ar.viewer.actions.pause") : t("ar.viewer.actions.play")}</span>
          </button>

          {onRescan ? (
            <>
              <div className="h-5 w-px shrink-0 bg-white/15" aria-hidden="true" />
              <button
                type="button"
                onClick={onRescan}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#f1d7a4]/35 bg-[#f1d7a4]/15 px-3.5 text-xs font-medium text-[#f1d7a4] transition hover:bg-[#f1d7a4]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <ScanIcon size={14} aria-hidden="true" />
                <span>{t("ar.viewer.actions.rescan")}</span>
              </button>
            </>
          ) : null}
        </div>

        <audio
          ref={audioRef}
          key={source ?? "unavailable"}
          src={source}
          className="hidden"
          preload="auto"
        />
      </div>
    </>
  );
}

function RotatingGLB({
  modelURL,
  attemptKey,
  onReady,
}: {
  modelURL: string;
  attemptKey: string;
  onReady: (attemptKey: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  const { scene } = useGLTF(modelURL);
  const groupRef = useRef<Group>(null);
  const animTimeRef = useRef(0);
  const readyKeyRef = useRef<string | null>(null);
  const duration = 2; // 1.2 seconds entry animation
  const rotatoinOffset = -Math.PI * 6;

  // Reset animation whenever the model changes
  useEffect(() => {
    animTimeRef.current = 0;
    if (groupRef.current) {
      groupRef.current.scale.setScalar(reducedMotion ? 1 : 0);
      groupRef.current.rotation.y = reducedMotion ? 0 : rotatoinOffset;
    }
  }, [modelURL, reducedMotion, rotatoinOffset]);

  useFrame((_state, delta) => {
    if (readyKeyRef.current !== attemptKey) {
      readyKeyRef.current = attemptKey;
      onReady(attemptKey);
    }
    if (reducedMotion) return;
    if (animTimeRef.current < duration) {
      animTimeRef.current = Math.min(animTimeRef.current + delta, duration);
      const t = animTimeRef.current / duration;

      // Cubic ease-out: 1 - (1 - t)^3
      const easeT = 1 - Math.pow(1 - t, 3);

      if (groupRef.current) {
        groupRef.current.scale.set(easeT, easeT, easeT);
        groupRef.current.rotation.y = (1 - easeT) * rotatoinOffset;
      }
    }
  });

  useEffect(() => {
    console.debug("R3F AR model loaded", { modelURL });
  }, [modelURL]);

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getPointerDistance(pointers: Map<number, { x: number; y: number }>) {
  const [firstPointer, secondPointer] = Array.from(pointers.values());

  if (!firstPointer || !secondPointer) return 0;

  return Math.hypot(firstPointer.x - secondPointer.x, firstPointer.y - secondPointer.y);
}
