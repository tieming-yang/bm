import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import i18next from "i18next";
import { loadSourceModule } from "./helpers/source-module.mjs";

const { startARSession } = loadSourceModule("src/lib/ar/session.ts");
const { bindNarration } = loadSourceModule("src/lib/ar/narration.ts");
const {
  detectInAppBrowser,
  buildExternalBrowserURL,
  classifyCameraError,
  requestARCamera,
} = loadSourceModule("src/lib/ar/camera.ts");
const { getR2URL } = loadSourceModule("src/utils/get-r2-path.ts", {
  "@/models/config": {
    __esModule: true,
    default: { r2ARAssetsBaseURL: "https://ar-assets.beyond-media.art/" },
  },
});
const { ARScheme } = loadSourceModule("src/app/(works)/ar/data.ts", {
  "../../../lib/firebase/firebase.ts": { __esModule: true, default: { db: {} } },
  "firebase/firestore": { collection() {}, getDocs() {} },
});

function events() {
  const handlers = new Map();
  return {
    addEventListener(name, fn, options) { const list = handlers.get(name) ?? []; list.push({ fn, once: options?.once }); handlers.set(name, list); },
    removeEventListener(name, fn) { handlers.set(name, (handlers.get(name) ?? []).filter((entry) => entry.fn !== fn)); },
    emit(name) {
      const event = { stopped: false, stopImmediatePropagation() { this.stopped = true; } };
      for (const entry of [...(handlers.get(name) ?? [])]) {
        if (entry.once) this.removeEventListener(name, entry.fn);
        entry.fn(event);
        if (event.stopped) break;
      }
    },
  };
}

function camera({ loaded = true, throwOnStop = false } = {}) {
  let stream = null;
  let trackStops = 0;
  let controllerStops = 0;
  let starts = 0;
  let frames = 0;
  const statuses = [];
  const timers = new Map();
  const microtasks = [];
  const video = { ...events(), readyState: 0, pause() {}, remove() {} };
  Object.defineProperty(video, "srcObject", { configurable: true, get: () => stream, set: (value) => { stream = value; } });
  const system = {
    video,
    start() { starts++; },
    stop() { controllerStops++; if (throwOnStop) throw new Error("Partial SDK teardown"); },
  };
  const scene = { ...events(), hasLoaded: loaded, systems: { "mindar-image-system": system } };
  const effects = {
    schedule(fn, delay) { assert.equal(delay, 30000); const id = {}; timers.set(id, fn); return id; },
    cancel(id) { timers.delete(id); },
    microtask(fn) { microtasks.push(fn); },
  };
  const cleanup = startARSession(scene, (value) => statuses.push(value), effects);
  return {
    scene, system, video, statuses, timers, cleanup,
    grant() {
      video.addEventListener("loadedmetadata", () => { system.controller = { processVideo() { frames++; }, stopProcessVideo() {}, dispose() {} }; });
      video.srcObject = { getTracks: () => [{ stop() { trackStops++; } }] };
      if (video.srcObject) video.emit("loadedmetadata");
      while (microtasks.length) microtasks.shift()();
    },
    flush() { while (microtasks.length) microtasks.shift()(); },
    starts: () => starts, stops: () => controllerStops, trackStops: () => trackStops, frames: () => frames,
  };
}

test("AR waits for scene readiness and requests camera once", () => {
  const attempt = camera({ loaded: false });
  assert.equal(attempt.starts(), 0);
  attempt.scene.emit("loaded");
  attempt.scene.emit("loaded");
  assert.equal(attempt.starts(), 1);
  assert.deepEqual(attempt.statuses, ["startingCamera"]);
  assert.equal(attempt.timers.size, 0);
  attempt.cleanup();
});

test("AR watchdog begins after metadata and readiness cancels it", () => {
  const attempt = camera();
  assert.equal(attempt.timers.size, 0);
  attempt.grant();
  assert.equal(attempt.timers.size, 1);
  attempt.scene.emit("arReady");
  assert.equal(attempt.timers.size, 0);
  assert.deepEqual(attempt.statuses, ["startingCamera", "startingEngine", "pointAtTarget"]);
  attempt.cleanup();
});

test("engine timeout is visible and late engine work cannot restart video", () => {
  const attempt = camera();
  attempt.grant();
  [...attempt.timers.values()][0]();
  assert.equal(attempt.statuses.at(-1), "engineTimeout");
  attempt.system.controller.processVideo();
  assert.equal(attempt.frames(), 0);
  attempt.scene.emit("arReady");
  attempt.flush();
  assert.equal(attempt.statuses.at(-1), "engineTimeout");
  assert.ok(attempt.trackStops() > 0);
  attempt.cleanup();
});

test("camera failure produces a retryable state before controller initialization", () => {
  const attempt = camera();
  attempt.scene.emit("arError");
  assert.equal(attempt.statuses.at(-1), "cameraFailed");
  assert.doesNotThrow(attempt.cleanup);
});

test("late permission result is stopped after exit without starting the engine", () => {
  const attempt = camera();
  attempt.cleanup();
  attempt.grant();
  assert.equal(attempt.trackStops(), 1);
  assert.equal(attempt.system.controller, undefined);
  assert.equal(attempt.timers.size, 0);
});

test("late target loading is disposed again even when it reuses the same controller", () => {
  const attempt = camera();
  attempt.grant();
  attempt.cleanup();
  assert.equal(attempt.stops(), 1);
  attempt.system.controller.processVideo();
  assert.equal(attempt.frames(), 0);
  attempt.scene.emit("arReady");
  attempt.flush();
  assert.equal(attempt.stops(), 2);
  assert.notEqual(attempt.statuses.at(-1), "pointAtTarget");
});

test("SDK teardown failure still stops camera tracks", () => {
  const attempt = camera({ throwOnStop: true });
  attempt.grant();
  assert.doesNotThrow(attempt.cleanup);
  assert.ok(attempt.trackStops() > 0);
  assert.equal(attempt.stops(), 1);
  attempt.cleanup();
  assert.equal(attempt.stops(), 1);
});

function narration(autoplay = true) {
  const statuses = [];
  const pending = [];
  let loads = 0;
  const audio = { ...events(), currentTime: 15, pause() {}, load() { loads++; }, play() { return new Promise((resolve, reject) => pending.push({ resolve, reject })); } };
  return { audio, pending, statuses, loads: () => loads, transport: bindNarration(audio, (status) => statuses.push(status), autoplay) };
}

test("narration waits for actual playing events and supports pause and stop", () => {
  const player = narration();
  assert.deepEqual(player.statuses, ["loading"]);
  player.audio.emit("playing");
  assert.equal(player.statuses.at(-1), "playing");
  player.transport.pause();
  assert.equal(player.statuses.at(-1), "paused");
  player.audio.emit("playing");
  assert.equal(player.statuses.at(-1), "paused");
  player.transport.stop();
  player.audio.emit("pause");
  assert.equal(player.statuses.at(-1), "stopped");
  assert.equal(player.audio.currentTime, 0);
  player.transport.dispose();
});

test("autoplay denial becomes Play-ready and retry reloads failed media", async () => {
  const player = narration();
  player.pending[0].reject(Object.assign(new Error("Denied"), { name: "NotAllowedError" }));
  await Promise.resolve();
  assert.equal(player.statuses.at(-1), "blocked");
  player.audio.emit("error");
  void player.transport.play();
  assert.equal(player.loads(), 1);
  player.transport.dispose();
});

test("pause and source disposal ignore obsolete play rejections", async () => {
  const player = narration();
  player.transport.pause();
  player.pending[0].reject(new Error("Interrupted"));
  await Promise.resolve();
  assert.equal(player.statuses.at(-1), "paused");
  void player.transport.play();
  player.transport.dispose();
  const count = player.statuses.length;
  player.pending[1].reject(new Error("Old source"));
  player.audio.emit("playing");
  await Promise.resolve();
  assert.equal(player.statuses.length, count);
});

test("paused intent does not autoplay a newly selected clip", () => {
  const player = narration(false);
  assert.equal(player.pending.length, 0);
  assert.deepEqual(player.statuses, ["paused"]);
  player.transport.dispose();
});

for (const language of ["en", "zh-TW"]) {
  test(`AR narration uses ${language} and exposes bottom dock controls with reduced motion`, async () => {
    const messages = JSON.parse(readFileSync(new URL(`../src/lib/i18n/locales/${language}/ar.json`, import.meta.url), "utf8"));
    const instance = i18next.createInstance();
    await instance.init({ lng: language, resources: { [language]: { ar: messages } } });
    const Overlay = loadSourceModule("src/app/(works)/ar/components/model-overlay.tsx", {
      "@/utils/to-title": { __esModule: true, default: (value) => value },
      "@react-three/drei": { Center: ({ children }) => children },
      "@react-three/fiber": { Canvas: () => null, useFrame() {} },
      "framer-motion": { useReducedMotion: () => true, AnimatePresence: ({ children }) => children, motion: { span: ({ children, className }) => React.createElement("span", { className }, children) } },
      "@/hooks/use-translation": { __esModule: true, default: () => ({ t: instance.getFixedT(language, "ar"), currentLanguage: language }) },
      "@/lib/ar/narration": { bindNarration },
    }).default;

    const standaloneMarkup = renderToStaticMarkup(React.createElement(Overlay, { modelURL: "/model.glb", title: "Adam", titleZh: "亞當", audioURL: "/english.mp3", audioZhURL: "/chinese.mp3" }));
    assert.match(standaloneMarkup, language === "en" ? /src="\/english.mp3"/ : /src="\/chinese.mp3"/);
    assert.ok(standaloneMarkup.includes(messages.ar.viewer.actions.pause));
    assert.ok(standaloneMarkup.includes(messages.ar.viewer.actions.toggleTitleLanguage));
    assert.equal(standaloneMarkup.includes(messages.ar.viewer.actions.stop), false);
    assert.equal(standaloneMarkup.includes(messages.ar.viewer.actions.showVideo), false);
    assert.equal(standaloneMarkup.includes(messages.ar.viewer.actions.rescan), false);
    assert.equal(standaloneMarkup.includes(messages.ar.viewer.actions.exit), false);
    assert.doesNotMatch(standaloneMarkup, /animate-bounce/);

    const sessionMarkup = renderToStaticMarkup(React.createElement(Overlay, {
      modelURL: "/model.glb",
      videoURL: "/story.mp4",
      title: "Adam",
      titleZh: "亞當",
      audioURL: "/english.mp3",
      audioZhURL: "/chinese.mp3",
      onRescan: () => {},
      onExit: () => {},
    }));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.showModel));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.showVideo));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.exit));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.exitShort));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.rescan));

    if (language === "zh-TW") {
      const missing = renderToStaticMarkup(React.createElement(Overlay, { modelURL: "/model.glb", title: "Adam", audioURL: "/english.mp3" }));
      assert.ok(missing.includes(messages.ar.viewer.status.audioUnavailable));
      assert.doesNotMatch(missing, /src="\/english.mp3"/);
    }

    const Viewer = loadSourceModule("src/app/(works)/ar/components/ar-viewer.tsx", {
      "@/app/loading": { __esModule: true, default: () => React.createElement("span", null, "loading") },
      "@/components/ui/content-state": { ContentState: ({ title }) => React.createElement("p", { role: "alert" }, title) },
      "@/hooks/use-translation": { __esModule: true, default: () => ({ t: instance.getFixedT(language, "ar"), currentLanguage: language }) },
      "@/lib/ar/session": { startARSession },
      "@/utils/get-r2-path": { getR2URL: (p) => p },
      "./model-overlay": { __esModule: true, default: () => null },
    }).default;
    const viewerMarkup = renderToStaticMarkup(React.createElement(Viewer, {
      arData: { id: "ar-1", title: "Bible AR", description: "", version: "1", targetsPath: "/targets.mind", items: [] },
      targetURL: "/targets.mind",
      onExit: () => {},
    }));
    assert.ok(viewerMarkup.includes(messages.ar.viewer.status.loadingLibraries));
    assert.ok(viewerMarkup.includes(messages.ar.viewer.actions.exit));
    assert.doesNotMatch(viewerMarkup, /top-5\s+right-5/);
  });
}

test("R2 path helper normalizes relative paths and rejects malformed or external URLs", () => {
  assert.equal(getR2URL("/targets/collection-00/v0/targets.mind"), "https://ar-assets.beyond-media.art/targets/collection-00/v0/targets.mind");
  assert.equal(getR2URL("targets/collection-00/v0/targets.mind"), "https://ar-assets.beyond-media.art/targets/collection-00/v0/targets.mind");
  assert.throws(() => getR2URL(""), /Invalid R2 asset path/);
  assert.throws(() => getR2URL("   "), /Invalid R2 asset path/);
  assert.throws(() => getR2URL("https://evil.example/targets.mind"), /Invalid R2 asset path/);
  assert.throws(() => getR2URL("//evil.example/targets.mind"), /Invalid R2 asset path/);

  const timestamp = { seconds: 1, nanoseconds: 0 };
  assert.throws(() => ARScheme.parse({
    id: "ar-1",
    title: "Bible AR",
    description: "",
    version: "0",
    targetsPath: "   ",
    items: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
});

test("in-app browser detection and camera error classification distinguish actionable causes", () => {
  const safariUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
  const lineUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/15.1.0";
  const instagramUA = "Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP4A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 360.0.0.0";

  assert.equal(detectInAppBrowser(safariUA), null);
  assert.deepEqual(detectInAppBrowser(lineUA), { kind: "line" });
  assert.deepEqual(detectInAppBrowser(instagramUA), { kind: "instagram" });

  assert.equal(
    buildExternalBrowserURL("https://beyond-media.art/ar?card=adam", detectInAppBrowser(lineUA)),
    "https://beyond-media.art/ar?card=adam&openExternalBrowser=1"
  );
  assert.equal(buildExternalBrowserURL("https://beyond-media.art/ar", detectInAppBrowser(instagramUA)), null);
  assert.equal(buildExternalBrowserURL("javascript:alert(1)", { kind: "line" }), null);

  const denied = Object.assign(new Error("Denied"), { name: "NotAllowedError" });
  assert.equal(classifyCameraError(denied, safariUA), "permissionDenied");
  assert.equal(classifyCameraError(denied, lineUA), "inAppBrowserBlocked");
  assert.equal(classifyCameraError(Object.assign(new Error("Busy"), { name: "NotReadableError" }), safariUA), "cameraBusy");
  assert.equal(classifyCameraError(Object.assign(new Error("Missing"), { name: "OverconstrainedError" }), safariUA), "noCameraFound");
  assert.equal(classifyCameraError(new Error("Unexpected"), safariUA), "cameraFailed");
});

test("requestARCamera preserves synchronous invocation, constraint fallback, busy backoff, timeout, and cancellation", async () => {
  assert.deepEqual(await requestARCamera({ isSecureContext: false }).promise, {
    ok: false,
    reason: "cameraRequiresSecureOrigin",
  });
  assert.deepEqual(await requestARCamera({ isSecureContext: true, getUserMedia: undefined, userAgent: "Line/15.0" }).promise, {
    ok: false,
    reason: "inAppBrowserBlocked",
  });

  // 1. OverconstrainedError falls back to generic video constraints
  const constraintsSeen = [];
  const fallbackStream = { getTracks: () => [{ stop() {} }] };
  const overconstrainedOutcome = await requestARCamera({
    isSecureContext: true,
    userAgent: "Safari/604.1",
    getUserMedia(constraints) {
      constraintsSeen.push(constraints);
      if (constraintsSeen.length === 1) {
        return Promise.reject(Object.assign(new Error("No rear cam"), { name: "OverconstrainedError" }));
      }
      return Promise.resolve(fallbackStream);
    },
  }).promise;
  assert.equal(constraintsSeen.length, 2);
  assert.deepEqual(constraintsSeen[1], { audio: false, video: true });
  assert.deepEqual(overconstrainedOutcome, { ok: true, stream: fallbackStream });

  // 2. NotReadableError retries once after 350ms when QR-scanner releases camera hardware
  const timers = [];
  let attempts = 0;
  let syncInvoked = false;
  const recoveredStream = { getTracks: () => [{ stop() {} }] };
  const busyRecovery = requestARCamera({
    isSecureContext: true,
    userAgent: "Safari/604.1",
    schedule(fn, delay) {
      const entry = { fn, delay, cleared: false };
      timers.push(entry);
      return entry;
    },
    cancel(entry) { entry.cleared = true; },
    getUserMedia() {
      syncInvoked = true;
      attempts += 1;
      if (attempts === 1) {
        return Promise.reject(Object.assign(new Error("Hardware locked"), { name: "NotReadableError" }));
      }
      return Promise.resolve(recoveredStream);
    },
  });
  // Verify synchronous invocation inside click gesture before any microtask ticks
  assert.equal(syncInvoked, true);
  await Promise.resolve();
  await Promise.resolve();
  const retryTimer = timers.find((entry) => entry.delay === 350);
  assert.ok(retryTimer);
  retryTimer.fn();
  assert.deepEqual(await busyRecovery.promise, { ok: true, stream: recoveredStream });

  // 3. Cancellation and prompt timeout stop late-arriving hardware tracks
  let resolveHung;
  let stoppedLateTracks = 0;
  const hungTimers = [];
  const hungRequest = requestARCamera({
    isSecureContext: true,
    userAgent: "Safari/604.1",
    schedule(fn, delay) {
      const entry = { fn, delay };
      hungTimers.push(entry);
      return entry;
    },
    cancel() {},
    getUserMedia: () => new Promise((resolve) => { resolveHung = resolve; }),
  });
  hungTimers.find((entry) => entry.delay === 12000).fn();
  assert.deepEqual(await hungRequest.promise, { ok: false, reason: "cameraTimeout" });
  resolveHung({ getTracks: () => [{ stop() { stoppedLateTracks += 1; } }] });
  await Promise.resolve();
  assert.equal(stoppedLateTracks, 1);

  let resolveCancelled;
  let stoppedCancelledTracks = 0;
  const cancelledRequest = requestARCamera({
    isSecureContext: true,
    userAgent: "Safari/604.1",
    getUserMedia: () => new Promise((resolve) => { resolveCancelled = resolve; }),
  });
  cancelledRequest.cancel();
  resolveCancelled({ getTracks: () => [{ stop() { stoppedCancelledTracks += 1; } }] });
  assert.deepEqual(await cancelledRequest.promise, { ok: false, reason: "cancelled" });
  assert.equal(stoppedCancelledTracks, 1);
});
