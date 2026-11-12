"use client";

import React, { useEffect, useRef, useState } from "react";
import { XIcon } from "lucide-react";
import Loading from "@/app/loading";
import { ContentState } from "@/components/ui/content-state";
import useTranslation from "@/hooks/use-translation";
import { startARSession, type ARScene, type ARStartupStatus } from "@/lib/ar/session";
import { AR } from "../data";
import { getR2URL } from "@/utils/get-r2-path";
import ModelOverlay from "./model-overlay";

type ViewerStatus = ARStartupStatus | "loadingLibraries" | "failedToLoadLibraries" | "cameraRequiresSecureOrigin" | "browserUnsupported" | "targetUnlocked";

export default function ARViewer({
  arData,
  targetURL,
  onExit,
}: {
  arData: AR;
  targetURL: string;
  onExit: () => void;
}) {
  const { t } = useTranslation("ar");
  const [attempt, setAttempt] = useState(0);
  const [librariesReady, setLibrariesReady] = useState(false);
  const [status, setStatus] = useState<ViewerStatus>("loadingLibraries");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await import("aframe");
        await import("mind-ar/dist/mindar-image-aframe.prod.js");
        if (!active) return;
        if (!window.isSecureContext) return setStatus("cameraRequiresSecureOrigin");
        if (!navigator.mediaDevices?.getUserMedia) return setStatus("browserUnsupported");
        setStatus("startingCamera");
        setLibrariesReady(true);
      } catch (error) {
        console.error("Failed to load MindAR", error);
        if (active) setStatus("failedToLoadLibraries");
      }
    })();
    return () => { active = false; };
  }, [attempt]);

  const failed = ["failedToLoadLibraries", "cameraRequiresSecureOrigin", "browserUnsupported", "cameraFailed", "engineTimeout"].includes(status);

  return (
    <div className="fixed inset-0 z-(--layer-dialog) overflow-hidden text-white bg-black" role="region" aria-label={t("ar.page.title")}>
      {librariesReady && !failed && <ARCameraAttempt key={attempt} arData={arData} targetURL={targetURL} onStatus={setStatus} onExit={onExit} />}
      {failed ? (
        <>
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-background px-5 pb-24">
            <ContentState
              kind="error"
              title={t(`ar.viewer.status.${status}`, { origin: typeof window === "undefined" ? "" : window.location.origin })}
              onRetry={() => {
                setLibrariesReady(false);
                setStatus("loadingLibraries");
                setAttempt((value) => value + 1);
              }}
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
            <div className="pointer-events-auto flex items-center rounded-full border border-white/15 bg-[#131313]/90 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <XIcon size={15} aria-hidden="true" />
                <span>{t("ar.viewer.actions.exit")}</span>
              </button>
            </div>
          </div>
        </>
      ) : status !== "targetUnlocked" && (
        <>
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 pb-20">
            {status === "pointAtTarget" ? (
              <div className="relative h-56 w-56 rounded-3xl border border-white/25 bg-white/[0.02]" aria-hidden="true">
                <div className="absolute -top-0.5 -left-0.5 h-6 w-6 rounded-tl-2xl border-t-2 border-l-2 border-[#f1d7a4]" />
                <div className="absolute -top-0.5 -right-0.5 h-6 w-6 rounded-tr-2xl border-t-2 border-r-2 border-[#f1d7a4]" />
                <div className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-2xl border-b-2 border-l-2 border-[#f1d7a4]" />
                <div className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-2xl border-b-2 border-r-2 border-[#f1d7a4]" />
              </div>
            ) : (
              <Loading />
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center bg-linear-to-t from-black/80 via-black/35 to-transparent px-3 pt-8 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
            <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-[#131313]/90 py-1.5 pr-1.5 pl-4 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#f1d7a4] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
              <p role="status" className="text-xs text-white/90 sm:text-sm">{t(`ar.viewer.status.${status}`)}</p>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs font-medium text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <XIcon size={15} aria-hidden="true" />
                <span>{t("ar.viewer.actions.exit")}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ARCameraAttempt({
  arData: initialData,
  targetURL: initialTargetURL,
  onStatus,
  onExit,
}: {
  arData: AR;
  targetURL: string;
  onStatus: (status: ViewerStatus) => void;
  onExit: () => void;
}) {
  const [{ arData, targetURL }] = useState(() => ({ arData: initialData, targetURL: initialTargetURL }));
  const sceneRef = useRef<ARScene | null>(null);
  const targetRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeTargetIndex, setActiveTargetIndex] = useState<number | null>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let active = true;
    const stop = startARSession(scene, (next) => { if (active) onStatus(next); });
    const cleanups = targetRefs.current.map((target, index) => {
      if (!target) return () => {};
      const found = () => {
        if (!active || !arData.items[index]) return;
        setActiveTargetIndex(index);
        onStatus("targetUnlocked");
      };
      target.addEventListener("targetFound", found);
      return () => target.removeEventListener("targetFound", found);
    });
    return () => {
      active = false;
      cleanups.forEach((cleanup) => cleanup());
      stop();
    };
  }, [arData, onStatus]);

  const item = activeTargetIndex === null ? undefined : arData.items[activeTargetIndex];

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-transparent ar-camera-stage isolate">
      {React.createElement("a-scene", {
        ref: sceneRef,
        "mindar-image": `imageTargetSrc: ${targetURL}; maxTrack: 1; warmupTolerance: 3; missTolerance: 5; autoStart: false; uiError: no; uiLoading: no; uiScanning: no`,
        "vr-mode-ui": "enabled: false",
        "device-orientation-permission-ui": "enabled: false",
        "loading-screen": "enabled: false",
        renderer: "colorManagement: true; alpha: true",
        style: { position: "absolute", inset: 0, zIndex: 1, height: "100%", width: "100%", background: "transparent" },
      }, React.createElement("a-camera", { position: "0 0 0", "look-controls": "enabled: false" }),
      ...arData.items.map((entry, index) => React.createElement("a-entity", {
        key: entry.modelId,
        ref: (element: HTMLElement | null) => { targetRefs.current[index] = element; },
        "mindar-image-target": `targetIndex: ${index}`,
      })))}
      {item && (
        <ModelOverlay
          key={item.modelId}
          modelURL={getR2URL(item.modelPath)}
          title={item.title}
          titleZh={item.titleZh}
          videoURL={item.videoPath ? getR2URL(item.videoPath) : undefined}
          audioURL={item.audioPath ? getR2URL(item.audioPath) : undefined}
          audioZhURL={item.audioPathZh ? getR2URL(item.audioPathZh) : undefined}
          onRescan={() => {
            setActiveTargetIndex(null);
            onStatus("pointAtTarget");
          }}
          onExit={onExit}
        />
      )}
      <style jsx global>{`
        .ar-camera-stage > video {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          object-position: center center !important;
          z-index: 0 !important;
          pointer-events: none !important;
        }
        .ar-camera-stage a-scene,
        .ar-camera-stage a-scene canvas {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          background: transparent !important;
        }
        .ar-camera-stage a-scene canvas { z-index: 1 !important; }
      `}</style>
    </div>
  );
}
