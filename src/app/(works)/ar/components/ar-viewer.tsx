"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircleIcon,
  CameraIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContentState } from "@/components/ui/content-state";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import useTranslation from "@/hooks/use-translation";
import {
  buildExternalBrowserURL,
  detectInAppBrowser,
  requestARCamera,
  type PendingCameraRequest,
} from "@/lib/ar/camera";
import {
  startARSession,
  type ARSessionFailureStatus,
  type ARSessionHandle,
  type ARSessionStatus,
} from "@/lib/ar/session";
import { AR } from "../data";
import { getR2URL } from "@/utils/get-r2-path";
import ModelOverlay from "./model-overlay";
import StartupLoading from "./startup-loading";

type ViewerStatus = ARSessionStatus | "targetUnlocked";

type CameraAttemptState = {
  readonly id: number;
  readonly cameraRequest?: PendingCameraRequest;
};

const FAILURE_STATUSES: ReadonlySet<ViewerStatus> = new Set<ARSessionFailureStatus>([
  "cameraRequiresSecureOrigin",
  "browserUnsupported",
  "inAppBrowserBlocked",
  "permissionDenied",
  "cameraBusy",
  "noCameraFound",
  "cameraTimeout",
  "cameraFailed",
  "failedToLoadLibraries",
  "targetLoadFailed",
  "engineInitFailed",
  "engineTimeout",
]);

function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopyText(text));
  }
  return Promise.resolve(fallbackCopyText(text));
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

export default function ARViewer({
  arData,
  targetURL,
  initialCameraRequest,
  onExit,
}: {
  arData: AR;
  targetURL: string;
  initialCameraRequest?: PendingCameraRequest;
  onExit: () => void;
}) {
  const { t } = useTranslation("ar");
  const [attemptState, setAttemptState] = useState<CameraAttemptState>(() => ({
    id: 0,
    cameraRequest: initialCameraRequest,
  }));
  const [status, setStatus] = useState<ViewerStatus>("startingCamera");
  const sessionRef = useRef<ARSessionHandle | null>(null);

  const failed = FAILURE_STATUSES.has(status);
  const needsResumePrompt =
    status === "videoPlaybackBlocked" || status === "cameraInterrupted";

  const restartWithFreshCamera = () => {
    attemptState.cameraRequest?.cancel();
    const nextCameraRequest = requestARCamera();
    setStatus("startingCamera");
    setAttemptState((current) => ({
      id: current.id + 1,
      cameraRequest: nextCameraRequest,
    }));
  };

  return (
    <Dialog open modal onOpenChange={(open) => { if (!open) onExit(); }}>
    <DialogContent
      showCloseButton={false}
      aria-modal="true"
      aria-describedby={undefined}
      onCloseAutoFocus={(event) => event.preventDefault()}
      className="inset-0 top-0 left-0 flex h-dvh w-screen max-h-none max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden overscroll-none rounded-none border-0 bg-black p-0 text-white shadow-none"
      style={{ animation: "none" }}
    >
      <DialogTitle className="sr-only">{t("ar.page.title")}</DialogTitle>
      {!failed && (
        <ARCameraAttempt
          key={attemptState.id}
          arData={arData}
          targetURL={targetURL}
          cameraRequest={attemptState.cameraRequest}
          sessionRef={sessionRef}
          onStatus={setStatus}
          onExit={onExit}
        />
      )}

      {failed ? (
        <>
          <div className="absolute inset-0 z-30 flex flex-col items-center overflow-y-auto overscroll-contain bg-background px-5 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pb-[calc(6rem+env(safe-area-inset-bottom,0px))] text-foreground">
            <div className="my-auto w-full">
            {status === "inAppBrowserBlocked" ? (
              <InAppBrowserPrompt onRetry={restartWithFreshCamera} />
            ) : (
              <ContentState
                kind="error"
                title={t(`ar.viewer.status.${status}`, {
                  origin: typeof window === "undefined" ? "" : window.location.origin,
                })}
                onRetry={restartWithFreshCamera}
              />
            )}
            </div>
          </div>
          <ExitDock label={t("ar.viewer.actions.exit")} onExit={onExit} />
        </>
      ) : needsResumePrompt ? (
        <>
          <div className="absolute inset-0 z-30 flex flex-col items-center overflow-y-auto overscroll-contain bg-black/75 px-5 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pb-[calc(6rem+env(safe-area-inset-bottom,0px))] backdrop-blur-sm">
            <section
              role="alert"
              className="m-auto flex w-full max-w-md shrink-0 flex-col items-center gap-4 rounded-3xl border border-white/15 bg-[#131313]/95 p-6 text-center text-white shadow-2xl sm:p-8"
            >
              <CameraIcon className="h-8 w-8 text-[#f1d7a4]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-white/90 sm:text-base">
                {t(`ar.viewer.status.${status}`)}
              </p>
              <Button
                type="button"
                onClick={() => {
                  if (status === "videoPlaybackBlocked" && sessionRef.current) {
                    void sessionRef.current.resumeVideo();
                    return;
                  }
                  restartWithFreshCamera();
                }}
              >
                {t("ar.viewer.actions.resumeCamera")}
              </Button>
            </section>
          </div>
          <ExitDock label={t("ar.viewer.actions.exit")} onExit={onExit} />
        </>
      ) : status === "startingCamera" || status === "startingEngine" ? (
        <>
          <StartupLoading status={status} />
          <ExitDock label={t("ar.viewer.actions.exit")} onExit={onExit} />
        </>
      ) : (
        status !== "targetUnlocked" && (
          <>
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 pb-20">
                <div
                  className="relative h-56 w-56 rounded-3xl border border-white/25 bg-white/[0.02]"
                  aria-hidden="true"
                >
                  <div className="absolute -top-0.5 -left-0.5 h-6 w-6 rounded-tl-2xl border-t-2 border-l-2 border-[#f1d7a4]" />
                  <div className="absolute -top-0.5 -right-0.5 h-6 w-6 rounded-tr-2xl border-t-2 border-r-2 border-[#f1d7a4]" />
                  <div className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-2xl border-b-2 border-l-2 border-[#f1d7a4]" />
                  <div className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-2xl border-b-2 border-r-2 border-[#f1d7a4]" />
                </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center bg-linear-to-t from-black/80 via-black/35 to-transparent px-3 pt-8 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
              <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-[#131313]/90 py-1.5 pr-1.5 pl-4 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#f1d7a4] animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <p role="status" className="text-xs text-white/90 sm:text-sm">
                  {t(`ar.viewer.status.${status}`)}
                </p>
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
        )
      )}
    </DialogContent>
    </Dialog>
  );
}

function ExitDock({ label, onExit }: { label: string; onExit: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
      <div className="pointer-events-auto flex items-center rounded-full border border-white/15 bg-[#131313]/90 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <XIcon size={15} aria-hidden="true" />
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}

function InAppBrowserPrompt({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation("ar");
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const currentURL = typeof window === "undefined" ? "" : window.location.href;
  const userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const externalBrowserURL = buildExternalBrowserURL(
    currentURL,
    detectInAppBrowser(userAgent)
  );

  const handleCopy = () => {
    if (!currentURL) return;
    void copyTextToClipboard(currentURL).then((ok) => {
      if (!ok) return;
      setCopied(true);
      if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        resetTimerRef.current = null;
        setCopied(false);
      }, 2500);
    });
  };

  return (
    <section
      role="alert"
      className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border bg-card p-6 text-center text-white sm:p-8"
    >
      <AlertCircleIcon className="h-8 w-8 text-primary" aria-hidden="true" />
      <h2 className="text-xl font-semibold">{t("ar.viewer.status.inAppBrowserBlocked")}</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {t("ar.viewer.status.inAppBrowserHint")}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        {externalBrowserURL ? (
          <Button asChild>
            <a href={externalBrowserURL} rel="noopener noreferrer">
              <ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t("ar.viewer.actions.openInBrowser")}</span>
            </a>
          </Button>
        ) : null}
        <Button
          type="button"
          variant={externalBrowserURL ? "outline" : "default"}
          onClick={handleCopy}
        >
          {copied ? (
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <CopyIcon className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {copied ? t("ar.viewer.actions.linkCopied") : t("ar.viewer.actions.copyLink")}
          </span>
        </Button>
        <Button type="button" variant="outline" onClick={onRetry}>
          {t("ar.viewer.actions.tryAgain")}
        </Button>
      </div>
    </section>
  );
}

function ARCameraAttempt({
  arData: initialData,
  targetURL: initialTargetURL,
  cameraRequest: initialCameraRequest,
  sessionRef,
  onStatus,
  onExit,
}: {
  arData: AR;
  targetURL: string;
  cameraRequest?: PendingCameraRequest;
  sessionRef: React.RefObject<ARSessionHandle | null>;
  onStatus: (status: ViewerStatus) => void;
  onExit: () => void;
}) {
  const [{ arData, targetURL, cameraRequest }] = useState(() => ({
    arData: initialData,
    targetURL: initialTargetURL,
    cameraRequest: initialCameraRequest,
  }));
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const unlockedRef = useRef(false);
  const [activeTargetIndex, setActiveTargetIndex] = useState<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;

    const session = startARSession({
      video,
      targetURL,
      cameraRequest,
      onStatus: (nextStatus) => {
        if (!active) return;
        // Keep unlocked 3D overlay visible on auto-recovery unless a prompt/failure requires attention.
        if (unlockedRef.current && nextStatus === "pointAtTarget") {
          onStatus("targetUnlocked");
          return;
        }
        onStatus(nextStatus);
      },
      onTargetFound: (index) => {
        if (!active || !arData.items[index]) return;
        unlockedRef.current = true;
        session.pauseScanning();
        setActiveTargetIndex(index);
        onStatus("targetUnlocked");
      },
    });
    sessionRef.current = session;

    return () => {
      active = false;
      unlockedRef.current = false;
      if (sessionRef.current === session) {
        sessionRef.current = null;
      }
      session.stop();
    };
  }, [arData, cameraRequest, onStatus, sessionRef, targetURL]);

  const item = activeTargetIndex === null ? undefined : arData.items[activeTargetIndex];

  return (
    <div className="relative h-full w-full touch-none overflow-hidden overscroll-none bg-transparent ar-camera-stage isolate">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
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
            unlockedRef.current = false;
            setActiveTargetIndex(null);
            onStatus("pointAtTarget");
            sessionRef.current?.resumeScanning();
          }}
          onExit={onExit}
        />
      )}
    </div>
  );
}
