import {
  requestARCamera,
  stopMediaStream,
  type ARCameraFailureReason,
  type PendingCameraRequest,
} from "./camera";

export type MindARUpdate =
  | { readonly type: "processDone" }
  | {
      readonly type: "updateMatrix";
      readonly targetIndex: number;
      readonly worldMatrix: number[] | null;
    };

export type MindARController = {
  addImageTargetsFromBuffer: (buffer: ArrayBuffer) => unknown;
  dummyRun: (input: HTMLVideoElement) => Promise<void> | void;
  processVideo: (input: HTMLVideoElement) => void;
  stopProcessVideo: () => void;
  dispose: () => void;
  inputLoader?: {
    tempPixelHandle?: { dataId?: object };
    context?: { canvas?: { width: number; height: number } };
  };
  tracker?: {
    featurePointsListT?: unknown[];
    imagePixelsListT?: unknown[];
    imagePropertiesListT?: unknown[];
  };
  cropDetector?: {
    detector?: {
      tensorCaches?: Record<string, unknown>;
    };
  };
};

export type MindARControllerConstructor = new (options: {
  inputWidth: number;
  inputHeight: number;
  maxTrack?: number;
  warmupTolerance?: number | null;
  missTolerance?: number | null;
  filterMinCF?: number | null;
  filterBeta?: number | null;
  onUpdate?: (data: MindARUpdate) => void;
}) => MindARController;

export type ARSessionFailureStatus =
  | ARCameraFailureReason
  | "failedToLoadLibraries"
  | "targetLoadFailed"
  | "engineInitFailed"
  | "engineTimeout";

export type ARSessionPromptStatus = "videoPlaybackBlocked" | "cameraInterrupted";

export type ARSessionStatus =
  | "startingCamera"
  | "startingEngine"
  | "pointAtTarget"
  | ARSessionPromptStatus
  | ARSessionFailureStatus;

export type ARSessionHandle = {
  readonly stop: () => void;
  readonly pauseScanning: () => void;
  readonly resumeScanning: () => void;
  readonly resumeVideo: () => Promise<boolean>;
};

export type ARSessionEffects = {
  readonly requestCamera?: () => PendingCameraRequest;
  readonly loadEngine?: () => Promise<{ Controller: MindARControllerConstructor }>;
  readonly fetchTargets?: (url: string, signal: AbortSignal) => Promise<ArrayBuffer>;
  readonly schedule?: typeof setTimeout;
  readonly cancel?: typeof clearTimeout;
  readonly documentTarget?: Pick<
    Document,
    "visibilityState" | "addEventListener" | "removeEventListener"
  >;
  readonly windowTarget?: Pick<Window, "addEventListener" | "removeEventListener">;
  readonly disposeTensorData?: (dataId: object) => void;
};

const FRAME_READY_TIMEOUT_MS = 8_000;
const ENGINE_STARTUP_TIMEOUT_MS = 20_000;

let cachedEnginePromise: Promise<{ Controller: MindARControllerConstructor }> | null = null;

/** Preload the standalone MindAR image controller chunk in the background; clear cache on transient network errors. */
export function preloadAREngine(): Promise<{ Controller: MindARControllerConstructor }> {
  if (!cachedEnginePromise) {
    cachedEnginePromise = import("mind-ar/dist/mindar-image.prod.js")
      .then((mod) => ({ Controller: mod.Controller as unknown as MindARControllerConstructor }))
      .catch((error) => {
        cachedEnginePromise = null;
        throw error;
      });
  }
  return cachedEnginePromise;
}

async function defaultFetchTargets(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Target fetch failed with status ${response.status}`);
  }
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength === 0) {
    throw new Error("Target buffer is empty");
  }
  return buffer;
}

function defaultDisposeTensorData(dataId: object) {
  const tfEngine = (
    globalThis as {
      _tfengine?: { backend?: { disposeData?: (id: object) => void } };
    }
  )._tfengine;
  tfEngine?.backend?.disposeData?.(dataId);
}

function disposeTensorValue(value: unknown) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) disposeTensorValue(item);
    return;
  }
  if ("dispose" in value && typeof value.dispose === "function") {
    try {
      value.dispose();
    } catch {
      // Ignore already-disposed tensors.
    }
    return;
  }
  for (const child of Object.values(value as Record<string, unknown>)) {
    if (child && typeof child === "object" && ("dispose" in child || Array.isArray(child))) {
      disposeTensorValue(child);
    }
  }
}

const disposedControllers = new WeakSet<object>();

/** Stop MindAR processing, close its worker, and release leaked TF.js WebGL textures and 2D canvas buffers. */
export function disposeARController(
  controller: MindARController | undefined,
  disposeTensorData: (dataId: object) => void = defaultDisposeTensorData
) {
  if (!controller || disposedControllers.has(controller)) return;
  disposedControllers.add(controller);

  try {
    controller.stopProcessVideo?.();
  } catch {
    // Ignore partial controller stop errors.
  }

  try {
    controller.dispose?.();
  } catch (error) {
    console.warn("MindAR cleanup failed", error);
  }

  disposeTensorValue(controller.tracker?.featurePointsListT);
  disposeTensorValue(controller.tracker?.imagePixelsListT);
  disposeTensorValue(controller.tracker?.imagePropertiesListT);
  disposeTensorValue(controller.cropDetector?.detector?.tensorCaches);

  const dataId = controller.inputLoader?.tempPixelHandle?.dataId;
  if (dataId) {
    try {
      disposeTensorData(dataId);
    } catch {
      // Ignore backend disposal errors if WebGL context already closed.
    }
  }

  const canvas = controller.inputLoader?.context?.canvas;
  if (canvas) {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function releaseVideoElement(video: HTMLVideoElement) {
  try {
    video.pause?.();
  } catch {
    // Ignore pause errors on detached elements.
  }
  const stream = video.srcObject as MediaStream | null;
  stopMediaStream(stream);
  try {
    video.srcObject = null;
  } catch {
    // Ignore read-only mock environments.
  }
}

function syncVideoIntrinsicAttributes(video: HTMLVideoElement): boolean {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!(width > 0 && height > 0)) return false;
  video.width = width;
  video.height = height;
  video.setAttribute?.("width", String(width));
  video.setAttribute?.("height", String(height));
  return true;
}

function hasEndedVideoTrack(stream: MediaStream | null | undefined): boolean {
  if (!stream) return true;
  const tracks = stream.getTracks();
  if (tracks.length === 0) return true;
  return tracks.some((track) => track.readyState === "ended");
}

/**
 * Own one complete AR camera + MindAR recognition lifecycle on an app-managed <video>,
 * enforcing explicit playback, frame/engine watchdogs, pause-when-unlocked GPU scheduling,
 * mid-session track/visibility recovery, and deterministic tensor teardown.
 */
export function startARSession(
  options: {
    video: HTMLVideoElement;
    targetURL: string;
    cameraRequest?: PendingCameraRequest;
    onStatus: (status: ARSessionStatus) => void;
    onTargetFound: (targetIndex: number) => void;
  },
  overrides: ARSessionEffects = {}
): ARSessionHandle {
  const { video, targetURL, onStatus, onTargetFound } = options;
  if (!video) {
    throw new Error("startARSession requires a mounted HTMLVideoElement");
  }
  if (!targetURL || typeof targetURL !== "string") {
    throw new Error("startARSession requires a non-empty targetURL");
  }

  const schedule = overrides.schedule ?? setTimeout;
  const cancelTimer = overrides.cancel ?? clearTimeout;
  const loadEngine = overrides.loadEngine ?? preloadAREngine;
  const fetchTargets = overrides.fetchTargets ?? defaultFetchTargets;
  const disposeTensorData = overrides.disposeTensorData ?? defaultDisposeTensorData;
  const docTarget =
    overrides.documentTarget ?? (typeof document !== "undefined" ? document : undefined);
  const winTarget = overrides.windowTarget ?? (typeof window !== "undefined" ? window : undefined);

  const cameraRequest =
    options.cameraRequest ?? (overrides.requestCamera ? overrides.requestCamera() : requestARCamera());

  let active = true;
  let ready = false;
  let scanningPaused = false;
  let interrupted = false;
  let frameTimer: ReturnType<typeof setTimeout> | undefined;
  let engineTimer: ReturnType<typeof setTimeout> | undefined;
  let fetchAbort: AbortController | undefined;
  let controller: MindARController | undefined;
  let activeStream: MediaStream | undefined;
  let unblockPlaybackGate: (() => void) | undefined;
  const listenerCleanups: Array<() => void> = [];

  const clearTimers = () => {
    if (frameTimer !== undefined) {
      cancelTimer(frameTimer);
      frameTimer = undefined;
    }
    if (engineTimer !== undefined) {
      cancelTimer(engineTimer);
      engineTimer = undefined;
    }
  };

  const cleanupListeners = () => {
    while (listenerCleanups.length > 0) {
      listenerCleanups.pop()?.();
    }
  };

  const stop = () => {
    active = false;
    clearTimers();
    fetchAbort?.abort();
    fetchAbort = undefined;
    cameraRequest.cancel();
    unblockPlaybackGate?.();
    unblockPlaybackGate = undefined;
    cleanupListeners();
    disposeARController(controller, disposeTensorData);
    controller = undefined;
    if (activeStream) {
      stopMediaStream(activeStream);
      activeStream = undefined;
    }
    releaseVideoElement(video);
  };

  const fail = (status: ARSessionFailureStatus) => {
    if (!active) return;
    stop();
    onStatus(status);
  };

  const tryPlayVideo = async (): Promise<boolean> => {
    try {
      const playPromise = video.play?.();
      if (playPromise) await playPromise;
      return !video.paused;
    } catch {
      return false;
    }
  };

  const markCameraInterrupted = () => {
    if (!active || interrupted) return;
    interrupted = true;
    try {
      controller?.stopProcessVideo?.();
    } catch {
      // Ignore stop errors.
    }
    onStatus("cameraInterrupted");
  };

  const resumeVideo = async (): Promise<boolean> => {
    if (!active) return false;
    if (hasEndedVideoTrack(activeStream)) {
      markCameraInterrupted();
      return false;
    }
    const playing = await tryPlayVideo();
    if (!active) return false;
    if (!playing) {
      onStatus("videoPlaybackBlocked");
      return false;
    }
    if (unblockPlaybackGate) {
      const release = unblockPlaybackGate;
      unblockPlaybackGate = undefined;
      release();
      return true;
    }
    if (ready && !interrupted) {
      syncVideoIntrinsicAttributes(video);
      onStatus("pointAtTarget");
      if (!scanningPaused) {
        controller?.processVideo(video);
      }
    }
    return true;
  };

  const waitForDecodedFrame = (): Promise<boolean> => {
    if (video.readyState >= 2 && syncVideoIntrinsicAttributes(video) && !video.paused) {
      return Promise.resolve(true);
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const frameEvents = ["loadeddata", "canplay", "playing", "resize", "loadedmetadata"];

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (frameTimer !== undefined) {
          cancelTimer(frameTimer);
          frameTimer = undefined;
        }
        for (const eventName of frameEvents) {
          video.removeEventListener?.(eventName, checkFrame);
        }
        resolve(ok);
      };

      const checkFrame = () => {
        if (!active) return finish(false);
        if (video.readyState >= 2 && syncVideoIntrinsicAttributes(video) && !video.paused) {
          finish(true);
        }
      };

      for (const eventName of frameEvents) {
        video.addEventListener?.(eventName, checkFrame);
      }
      listenerCleanups.push(() => finish(false));

      frameTimer = schedule(() => {
        frameTimer = undefined;
        finish(false);
      }, FRAME_READY_TIMEOUT_MS);

      checkFrame();
    });
  };

  const bindMidSessionGuards = (stream: MediaStream) => {
    for (const track of stream.getTracks()) {
      if (typeof track.addEventListener !== "function") continue;
      const onEnded = () => markCameraInterrupted();
      track.addEventListener("ended", onEnded);
      listenerCleanups.push(() => track.removeEventListener?.("ended", onEnded));
    }

    const syncDimensions = () => {
      if (active) syncVideoIntrinsicAttributes(video);
    };
    video.addEventListener?.("resize", syncDimensions);
    listenerCleanups.push(() => video.removeEventListener?.("resize", syncDimensions));

    if (winTarget) {
      winTarget.addEventListener("resize", syncDimensions);
      listenerCleanups.push(() => winTarget.removeEventListener("resize", syncDimensions));
    }

    const onForegroundCheck = () => {
      if (!active || !ready) return;
      if (docTarget && docTarget.visibilityState && docTarget.visibilityState !== "visible") {
        return;
      }
      if (hasEndedVideoTrack(stream)) {
        markCameraInterrupted();
        return;
      }
      if (video.paused) {
        void tryPlayVideo().then((playing) => {
          if (!active || !ready || interrupted) return;
          if (!playing) {
            controller?.stopProcessVideo?.();
            onStatus("videoPlaybackBlocked");
          } else {
            syncVideoIntrinsicAttributes(video);
            onStatus("pointAtTarget");
            if (!scanningPaused) {
              controller?.processVideo(video);
            }
          }
        });
      }
    };

    if (docTarget) {
      docTarget.addEventListener("visibilitychange", onForegroundCheck);
      listenerCleanups.push(() =>
        docTarget.removeEventListener("visibilitychange", onForegroundCheck)
      );
    }
    if (winTarget) {
      winTarget.addEventListener("pageshow", onForegroundCheck);
      listenerCleanups.push(() => winTarget.removeEventListener("pageshow", onForegroundCheck));
    }
  };

  void (async () => {
    onStatus("startingCamera");
    const cameraOutcome = await cameraRequest.promise;
    if (!active) {
      if (cameraOutcome.ok) stopMediaStream(cameraOutcome.stream);
      return;
    }
    if (!cameraOutcome.ok) {
      if (cameraOutcome.reason === "cancelled") return;
      fail(cameraOutcome.reason);
      return;
    }

    const stream = cameraOutcome.stream;
    activeStream = stream;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.setAttribute?.("muted", "");
    video.setAttribute?.("playsinline", "");
    video.setAttribute?.("webkit-playsinline", "");
    video.srcObject = stream;

    bindMidSessionGuards(stream);
    if (!active || interrupted) return;

    const initialPlaySucceeded = await tryPlayVideo();
    if (!active || interrupted) return;

    if (!initialPlaySucceeded) {
      onStatus("videoPlaybackBlocked");
      await new Promise<void>((resolve) => {
        unblockPlaybackGate = resolve;
      });
      if (!active || interrupted) return;
    }

    const frameReady = await waitForDecodedFrame();
    if (!active || interrupted) return;
    if (!frameReady) {
      fail("cameraTimeout");
      return;
    }

    onStatus("startingEngine");
    let engineTimedOut = false;
    fetchAbort = new AbortController();
    engineTimer = schedule(() => {
      engineTimer = undefined;
      engineTimedOut = true;
      fetchAbort?.abort();
      fail("engineTimeout");
    }, ENGINE_STARTUP_TIMEOUT_MS);

    let EngineController: MindARControllerConstructor;
    let targetBuffer: ArrayBuffer;
    try {
      const [engineMod, fetchedBuffer] = await Promise.all([
        loadEngine().catch((error) => {
          throw { stage: "engine" as const, error };
        }),
        fetchTargets(targetURL, fetchAbort.signal).catch((error) => {
          throw { stage: "targets" as const, error };
        }),
      ]);
      EngineController = engineMod.Controller;
      targetBuffer = fetchedBuffer;
    } catch (failure) {
      if (!active || engineTimedOut) return;
      const stage =
        failure && typeof failure === "object" && "stage" in failure ? failure.stage : "engine";
      fail(stage === "targets" ? "targetLoadFailed" : "failedToLoadLibraries");
      return;
    }

    if (!active || interrupted || engineTimedOut) return;
    syncVideoIntrinsicAttributes(video);

    let nextController: MindARController;
    try {
      nextController = new EngineController({
        inputWidth: video.videoWidth,
        inputHeight: video.videoHeight,
        maxTrack: 1,
        warmupTolerance: 3,
        missTolerance: 5,
        onUpdate: (data) => {
          if (!active || scanningPaused || interrupted) return;
          if (data.type === "updateMatrix" && data.worldMatrix !== null) {
            onTargetFound(data.targetIndex);
          }
        },
      });
      const rawProcessVideo = nextController.processVideo.bind(nextController);
      nextController.processVideo = (input: HTMLVideoElement) => {
        if (!active || scanningPaused || interrupted) return;
        rawProcessVideo(input);
      };
      controller = nextController;
    } catch (error) {
      console.error("MindAR controller creation failed", error);
      fail("engineInitFailed");
      return;
    }

    try {
      nextController.addImageTargetsFromBuffer(targetBuffer);
    } catch (error) {
      console.error("MindAR target decode failed", error);
      fail("targetLoadFailed");
      return;
    }

    try {
      await nextController.dummyRun(video);
    } catch (error) {
      console.error("MindAR warmup failed", error);
      if (active && !engineTimedOut) fail("engineInitFailed");
      return;
    }

    if (!active || engineTimedOut) {
      disposeARController(nextController, disposeTensorData);
      return;
    }
    if (interrupted) return;

    clearTimers();
    ready = true;
    if (!scanningPaused) {
      onStatus("pointAtTarget");
      nextController.processVideo(video);
    }
  })();

  return {
    stop,
    pauseScanning() {
      scanningPaused = true;
      try {
        controller?.stopProcessVideo?.();
      } catch {
        // Ignore stop errors.
      }
    },
    resumeScanning() {
      if (!active) return;
      scanningPaused = false;
      if (hasEndedVideoTrack(activeStream)) {
        markCameraInterrupted();
        return;
      }
      if (!ready || !controller) return;
      syncVideoIntrinsicAttributes(video);
      if (video.paused) {
        void resumeVideo();
        return;
      }
      onStatus("pointAtTarget");
      controller.processVideo(video);
    },
    resumeVideo,
  };
}
