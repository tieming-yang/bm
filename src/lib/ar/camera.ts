export type InAppBrowserKind = "line" | "wechat" | "instagram" | "facebook" | "webview";

export type InAppBrowserInfo = {
  readonly kind: InAppBrowserKind;
};

export type ARCameraFailureReason =
  | "cameraRequiresSecureOrigin"
  | "browserUnsupported"
  | "inAppBrowserBlocked"
  | "permissionDenied"
  | "cameraBusy"
  | "noCameraFound"
  | "cameraTimeout"
  | "cameraFailed";

export type ARCameraOutcome =
  | { readonly ok: true; readonly stream: MediaStream }
  | { readonly ok: false; readonly reason: ARCameraFailureReason | "cancelled" };

export type PendingCameraRequest = {
  readonly promise: Promise<ARCameraOutcome>;
  readonly cancel: () => void;
};

type CameraEffects = {
  readonly isSecureContext?: boolean;
  readonly userAgent?: string;
  readonly getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  readonly schedule?: typeof setTimeout;
  readonly cancel?: typeof clearTimeout;
};

const CAMERA_TIMEOUT_MS = 12_000;
const CAMERA_BUSY_RETRY_DELAY_MS = 350;

const PREFERRED_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "environment" },
    width: { ideal: 1280 },
    height: { ideal: 720 },
  },
};

const FALLBACK_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: true,
};

/** Detect embedded social or QR-scanner WebViews that commonly restrict WebRTC camera capture. */
export function detectInAppBrowser(userAgent: string): InAppBrowserInfo | null {
  if (!userAgent) return null;
  if (/\bLine\//i.test(userAgent)) return { kind: "line" };
  if (/\bMicroMessenger\//i.test(userAgent)) return { kind: "wechat" };
  if (/\bInstagram\b/i.test(userAgent)) return { kind: "instagram" };
  if (/\b(?:FBAN|FBAV|FB_IAB)\b/i.test(userAgent)) return { kind: "facebook" };
  if (/\bwv\b|;\s*wv\)/i.test(userAgent)) return { kind: "webview" };
  if (/(?:iPhone|iPod|iPad).*AppleWebKit/i.test(userAgent) && !/(?:Safari|CriOS|FxiOS|EdgiOS|OPiOS)\//i.test(userAgent)) {
    return { kind: "webview" };
  }
  return null;
}

/** Build a direct external-browser handoff URL when the host WebView supports a safe URL parameter. */
export function buildExternalBrowserURL(
  currentURL: string,
  browser: InAppBrowserInfo | null
): string | null {
  if (!browser || browser.kind !== "line" || !currentURL) return null;
  let parsed: URL;
  try {
    parsed = new URL(currentURL);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  parsed.searchParams.set("openExternalBrowser", "1");
  return parsed.toString();
}

function readErrorName(error: unknown): string {
  if (error && typeof error === "object" && "name" in error && typeof error.name === "string") {
    return error.name;
  }
  return "";
}

/** Classify an untrusted getUserMedia rejection into an actionable user-facing failure reason. */
export function classifyCameraError(error: unknown, userAgent = ""): ARCameraFailureReason {
  const name = readErrorName(error);
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return detectInAppBrowser(userAgent) ? "inAppBrowserBlocked" : "permissionDenied";
  }
  if (
    name === "NotFoundError" ||
    name === "DevicesNotFoundError" ||
    name === "OverconstrainedError" ||
    name === "ConstraintNotSatisfiedError"
  ) {
    return "noCameraFound";
  }
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
    return "cameraBusy";
  }
  return "cameraFailed";
}

/** Stop every track on a MediaStream and ignore already-closed hardware handles. */
export function stopMediaStream(stream: MediaStream | null | undefined) {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignore already-stopped native tracks.
    }
  }
}

/**
 * Start camera acquisition synchronously inside a user gesture, handling constraint fallback,
 * transient QR-scanner hardware contention, prompt timeouts, and late-stream cancellation.
 */
export function requestARCamera(overrides: CameraEffects = {}): PendingCameraRequest {
  const isSecure =
    overrides.isSecureContext ??
    (typeof window !== "undefined" ? Boolean(window.isSecureContext) : false);
  const userAgent =
    overrides.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  const getUserMedia =
    overrides.getUserMedia ??
    (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia
      ? navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
      : undefined);
  const schedule = overrides.schedule ?? setTimeout;
  const cancelTimer = overrides.cancel ?? clearTimeout;

  if (!isSecure) {
    return {
      promise: Promise.resolve({ ok: false, reason: "cameraRequiresSecureOrigin" }),
      cancel() {},
    };
  }

  if (!getUserMedia) {
    const reason: ARCameraFailureReason = detectInAppBrowser(userAgent)
      ? "inAppBrowserBlocked"
      : "browserUnsupported";
    return {
      promise: Promise.resolve({ ok: false, reason }),
      cancel() {},
    };
  }

  let cancelled = false;
  let timedOut = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let retryTimerId: ReturnType<typeof setTimeout> | undefined;
  let resolveWait: (() => void) | undefined;

  const clearTimers = () => {
    if (timeoutId !== undefined) {
      cancelTimer(timeoutId);
      timeoutId = undefined;
    }
    if (retryTimerId !== undefined) {
      cancelTimer(retryTimerId);
      retryTimerId = undefined;
    }
  };

  // Invoke getUserMedia synchronously before awaiting so transient user activation stays active.
  const firstAttempt = getUserMedia(PREFERRED_CAMERA_CONSTRAINTS);

  const acquireWithFallbacks = async (): Promise<ARCameraOutcome> => {
    const guardStream = (stream: MediaStream): ARCameraOutcome => {
      if (cancelled || timedOut) {
        stopMediaStream(stream);
        return {
          ok: false,
          reason: cancelled
            ? "cancelled"
            : detectInAppBrowser(userAgent)
              ? "inAppBrowserBlocked"
              : "cameraTimeout",
        };
      }
      return { ok: true, stream };
    };

    try {
      const stream = await firstAttempt;
      return guardStream(stream);
    } catch (firstError) {
      if (cancelled) return { ok: false, reason: "cancelled" };
      if (timedOut) {
        return {
          ok: false,
          reason: detectInAppBrowser(userAgent) ? "inAppBrowserBlocked" : "cameraTimeout",
        };
      }

      const name = readErrorName(firstError);

      if (
        name === "OverconstrainedError" ||
        name === "ConstraintNotSatisfiedError" ||
        name === "NotFoundError" ||
        name === "DevicesNotFoundError"
      ) {
        try {
          const fallbackStream = await getUserMedia(FALLBACK_CAMERA_CONSTRAINTS);
          return guardStream(fallbackStream);
        } catch (fallbackError) {
          if (cancelled) return { ok: false, reason: "cancelled" };
          return { ok: false, reason: classifyCameraError(fallbackError, userAgent) };
        }
      }

      if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
        await new Promise<void>((resolve) => {
          resolveWait = resolve;
          retryTimerId = schedule(() => {
            retryTimerId = undefined;
            resolveWait = undefined;
            resolve();
          }, CAMERA_BUSY_RETRY_DELAY_MS);
        });
        if (cancelled) return { ok: false, reason: "cancelled" };
        if (timedOut) {
          return {
            ok: false,
            reason: detectInAppBrowser(userAgent) ? "inAppBrowserBlocked" : "cameraTimeout",
          };
        }
        try {
          const retriedStream = await getUserMedia(PREFERRED_CAMERA_CONSTRAINTS);
          return guardStream(retriedStream);
        } catch (retryError) {
          if (cancelled) return { ok: false, reason: "cancelled" };
          return { ok: false, reason: classifyCameraError(retryError, userAgent) };
        }
      }

      return { ok: false, reason: classifyCameraError(firstError, userAgent) };
    }
  };

  const timeoutOutcome = new Promise<ARCameraOutcome>((resolve) => {
    timeoutId = schedule(() => {
      timeoutId = undefined;
      timedOut = true;
      resolveWait?.();
      resolveWait = undefined;
      resolve({
        ok: false,
        reason: detectInAppBrowser(userAgent) ? "inAppBrowserBlocked" : "cameraTimeout",
      });
    }, CAMERA_TIMEOUT_MS);
  });

  const promise = Promise.race([acquireWithFallbacks(), timeoutOutcome]).finally(clearTimers);

  return {
    promise,
    cancel() {
      if (cancelled) return;
      cancelled = true;
      clearTimers();
      resolveWait?.();
      resolveWait = undefined;
    },
  };
}
