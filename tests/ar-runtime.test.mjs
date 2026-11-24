import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import i18next from "i18next";
import { loadSourceModule } from "./helpers/source-module.mjs";

const { startARSession, disposeARController } = loadSourceModule("src/lib/ar/session.ts", {
  "./camera": loadSourceModule("src/lib/ar/camera.ts"),
});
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

const viewerDialogMocks = {
  Dialog: ({ children }) => children,
  DialogContent: ({ children, className }) => React.createElement("div", { role: "dialog", "aria-modal": true, className }, children),
  DialogTitle: ({ children, className }) => React.createElement("h2", { className }, children),
};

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

function sessionHarness({
  autoplayBlocked = false,
  initialReadyState = 2,
  videoWidth = 1280,
  videoHeight = 720,
  throwOnDispose = false,
  throwOnTargetsDecode = false,
  throwOnWarmup = false,
} = {}) {
  let stream = null;
  let paused = autoplayBlocked;
  let trackState = "live";
  let trackStops = 0;
  let controllerDisposes = 0;
  let stopProcessCalls = 0;
  let processCalls = 0;
  let targetFetches = 0;
  let engineLoads = 0;
  let tensorDisposes = 0;
  const disposedDataIds = [];
  const statuses = [];
  const foundTargets = [];
  const timers = new Map();
  const constructorCalls = [];

  const track = {
    ...events(),
    get readyState() { return trackState; },
    stop() {
      trackState = "ended";
      trackStops += 1;
    },
  };

  let resolveCamera;
  let cameraCancelled = false;
  const cameraRequest = {
    promise: new Promise((resolve) => { resolveCamera = resolve; }),
    cancel() { cameraCancelled = true; },
  };

  let resolveEngine;
  let rejectEngine;
  let resolveTargets;
  let rejectTargets;
  let resolveWarmup;
  let rejectWarmup;
  let lastController = null;
  let onUpdateCallback = null;

  const tempDataId = { id: "temp-pixel-tex" };
  const canvas = { width: videoWidth, height: videoHeight };
  const makeTensor = () => ({ dispose() { tensorDisposes += 1; } });

  function FakeController(options) {
    constructorCalls.push(options);
    onUpdateCallback = options.onUpdate;
    this.inputLoader = {
      tempPixelHandle: { dataId: tempDataId },
      context: { canvas },
    };
    this.tracker = {
      featurePointsListT: [makeTensor(), makeTensor()],
      imagePixelsListT: [makeTensor()],
      imagePropertiesListT: [makeTensor()],
    };
    this.cropDetector = {
      detector: {
        tensorCaches: { octave0: makeTensor(), octave1: [makeTensor()] },
      },
    };
    this.addImageTargetsFromBuffer = (buffer) => {
      if (throwOnTargetsDecode) throw new Error("Corrupt .mind msgpack");
      assert.ok(buffer.byteLength > 0);
      return { dimensions: [[512, 512]] };
    };
    this.dummyRun = () => {
      if (throwOnWarmup) return Promise.reject(new Error("WebGL shader compile failed"));
      return new Promise((resolve, reject) => {
        resolveWarmup = resolve;
        rejectWarmup = reject;
      });
    };
    this.processVideo = () => { processCalls += 1; };
    this.stopProcessVideo = () => { stopProcessCalls += 1; };
    this.dispose = () => {
      controllerDisposes += 1;
      if (throwOnDispose) throw new Error("Partial SDK teardown");
    };
    lastController = this;
  }

  let allowNextPlay = !autoplayBlocked;
  const attrs = new Map();
  const video = {
    ...events(),
    readyState: initialReadyState,
    videoWidth,
    videoHeight,
    width: 0,
    height: 0,
    muted: false,
    defaultMuted: false,
    playsInline: false,
    autoplay: false,
    get paused() { return paused; },
    setAttribute(name, value) { attrs.set(name, value); },
    getAttribute(name) { return attrs.get(name); },
    pause() { paused = true; },
    play() {
      if (!allowNextPlay) {
        paused = true;
        return Promise.reject(Object.assign(new Error("Low Power Mode"), { name: "NotAllowedError" }));
      }
      paused = false;
      return Promise.resolve();
    },
  };
  Object.defineProperty(video, "srcObject", {
    configurable: true,
    get: () => stream,
    set: (value) => { stream = value; },
  });

  const doc = { ...events(), visibilityState: "visible" };
  const win = { ...events() };

  const session = startARSession(
    {
      video,
      targetURL: "https://ar-assets.beyond-media.art/targets/collection-00/v0/targets.mind",
      cameraRequest,
      onStatus: (value) => statuses.push(value),
      onTargetFound: (index) => foundTargets.push(index),
    },
    {
      loadEngine() {
        engineLoads += 1;
        return new Promise((resolve, reject) => {
          resolveEngine = () => resolve({ Controller: FakeController });
          rejectEngine = reject;
        });
      },
      fetchTargets(_url, signal) {
        targetFetches += 1;
        return new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => reject(Object.assign(new Error("Aborted"), { name: "AbortError" })));
          resolveTargets = () => resolve(new Uint8Array([1, 2, 3, 4]).buffer);
          rejectTargets = reject;
        });
      },
      schedule(fn, delay) {
        const id = { delay };
        timers.set(id, { fn, delay });
        return id;
      },
      cancel(id) { timers.delete(id); },
      documentTarget: doc,
      windowTarget: win,
      disposeTensorData(dataId) { disposedDataIds.push(dataId); },
    }
  );

  const tick = async (turns = 6) => {
    for (let i = 0; i < turns; i += 1) await Promise.resolve();
  };

  return {
    session,
    video,
    track,
    doc,
    win,
    statuses,
    foundTargets,
    timers,
    constructorCalls,
    canvas,
    tempDataId,
    disposedDataIds,
    tick,
    grantCamera: async () => {
      resolveCamera({ ok: true, stream: { getTracks: () => [track] } });
      await tick();
    },
    failCamera: async (reason) => {
      resolveCamera({ ok: false, reason });
      await tick();
    },
    allowPlay: (allowed = true) => { allowNextPlay = allowed; },
    pauseVideoElement: () => { paused = true; },
    endTrack: () => {
      trackState = "ended";
      track.emit("ended");
    },
    finishEngineAndTargets: async () => {
      resolveEngine();
      resolveTargets();
      await tick();
    },
    failTargets: async (error = new Error("HTTP 404")) => {
      resolveEngine();
      rejectTargets(error);
      await tick();
    },
    failEngineLoad: async (error = new Error("Chunk load failed")) => {
      rejectEngine(error);
      resolveTargets?.();
      await tick();
    },
    finishWarmup: async () => {
      resolveWarmup();
      await tick();
    },
    emitTargetMatrix: (targetIndex, worldMatrix = [1, 0, 0, 0]) => {
      onUpdateCallback?.({ type: "updateMatrix", targetIndex, worldMatrix });
    },
    controller: () => lastController,
    cameraCancelled: () => cameraCancelled,
    trackStops: () => trackStops,
    controllerDisposes: () => controllerDisposes,
    stopProcessCalls: () => stopProcessCalls,
    processCalls: () => processCalls,
    targetFetches: () => targetFetches,
    engineLoads: () => engineLoads,
    tensorDisposes: () => tensorDisposes,
  };
}

test("AR session verifies decoded video frames, syncs InputLoader dimensions, and preserves tracking tolerances", async () => {
  const attempt = sessionHarness({ initialReadyState: 1 });
  assert.deepEqual(attempt.statuses, ["startingCamera"]);

  await attempt.grantCamera();
  // Metadata alone (readyState === 1) must NOT start the engine or cancel the frame watchdog
  assert.equal(attempt.statuses.at(-1), "startingCamera");
  assert.equal([...attempt.timers.values()].some((entry) => entry.delay === 8000), true);

  attempt.video.readyState = 2;
  attempt.video.emit("loadeddata");
  await attempt.tick();

  assert.equal(attempt.video.width, 1280);
  assert.equal(attempt.video.height, 720);
  assert.equal(attempt.video.muted, true);
  assert.equal(attempt.video.playsInline, true);
  assert.equal(attempt.statuses.at(-1), "startingEngine");
  assert.equal([...attempt.timers.values()].some((entry) => entry.delay === 20000), true);

  await attempt.finishEngineAndTargets();
  assert.equal(attempt.constructorCalls.length, 1);
  assert.equal(attempt.constructorCalls[0].warmupTolerance, 3);
  assert.equal(attempt.constructorCalls[0].missTolerance, 5);
  assert.equal(attempt.constructorCalls[0].maxTrack, 1);

  await attempt.finishWarmup();
  assert.equal(attempt.timers.size, 0);
  assert.deepEqual(attempt.statuses, ["startingCamera", "startingEngine", "pointAtTarget"]);
  assert.equal(attempt.processCalls(), 1);
  attempt.session.stop();
});

test("paused autoplay (Low Power Mode) surfaces videoPlaybackBlocked instead of a black screen and resumes on tap", async () => {
  const attempt = sessionHarness({ autoplayBlocked: true });
  await attempt.grantCamera();

  // Crucial regression check: must NOT advance to startingEngine or pointAtTarget while video is paused
  assert.deepEqual(attempt.statuses, ["startingCamera", "videoPlaybackBlocked"]);
  assert.equal(attempt.engineLoads(), 0);

  attempt.allowPlay(true);
  const resumed = await attempt.session.resumeVideo();
  assert.equal(resumed, true);
  await attempt.tick();

  assert.equal(attempt.statuses.at(-1), "startingEngine");
  await attempt.finishEngineAndTargets();
  await attempt.finishWarmup();
  assert.equal(attempt.statuses.at(-1), "pointAtTarget");
  attempt.session.stop();
});

test("camera frame stall before decoded data triggers 8s cameraTimeout and releases hardware tracks", async () => {
  const attempt = sessionHarness({ initialReadyState: 1, videoWidth: 0, videoHeight: 0 });
  await attempt.grantCamera();
  const frameTimer = [...attempt.timers.values()].find((entry) => entry.delay === 8000);
  assert.ok(frameTimer);
  frameTimer.fn();
  await attempt.tick();

  assert.equal(attempt.statuses.at(-1), "cameraTimeout");
  assert.ok(attempt.trackStops() > 0);
});

test("target fetch and decode errors fail immediately as targetLoadFailed instead of hanging for 30s", async () => {
  const networkFail = sessionHarness();
  await networkFail.grantCamera();
  await networkFail.failTargets(new Error("R2 404"));
  assert.equal(networkFail.statuses.at(-1), "targetLoadFailed");
  assert.ok(networkFail.trackStops() > 0);

  const corruptMind = sessionHarness({ throwOnTargetsDecode: true });
  await corruptMind.grantCamera();
  await corruptMind.finishEngineAndTargets();
  assert.equal(corruptMind.statuses.at(-1), "targetLoadFailed");
  assert.equal(corruptMind.controllerDisposes(), 1);
  assert.equal(corruptMind.tensorDisposes(), 6);
});

test("engine timeout is visible and late warmup completion cannot restart video processing", async () => {
  const attempt = sessionHarness();
  await attempt.grantCamera();
  await attempt.finishEngineAndTargets();

  const engineTimer = [...attempt.timers.values()].find((entry) => entry.delay === 20000);
  assert.ok(engineTimer);
  engineTimer.fn();
  assert.equal(attempt.statuses.at(-1), "engineTimeout");

  attempt.controller().processVideo(attempt.video);
  assert.equal(attempt.processCalls(), 0);
  await attempt.finishWarmup();
  assert.equal(attempt.statuses.at(-1), "engineTimeout");
  assert.equal(attempt.processCalls(), 0);
  assert.ok(attempt.trackStops() > 0);
});

test("camera failure produces an explicit retryable reason before controller initialization", async () => {
  const attempt = sessionHarness();
  await attempt.failCamera("permissionDenied");
  assert.equal(attempt.statuses.at(-1), "permissionDenied");
  assert.equal(attempt.controller(), null);
  assert.doesNotThrow(() => attempt.session.stop());
});

test("late permission result after exit stops hardware tracks without starting the engine", async () => {
  const attempt = sessionHarness();
  attempt.session.stop();
  assert.equal(attempt.cameraCancelled(), true);
  await attempt.grantCamera();
  assert.equal(attempt.trackStops(), 1);
  assert.equal(attempt.engineLoads(), 0);
  assert.equal(attempt.timers.size, 0);
});

test("SDK teardown failure still stops camera tracks and frees all leaked TF.js tensors idempotently", async () => {
  const attempt = sessionHarness({ throwOnDispose: true });
  await attempt.grantCamera();
  await attempt.finishEngineAndTargets();
  await attempt.finishWarmup();

  const previousWarn = console.warn;
  console.warn = () => {};
  try {
    assert.doesNotThrow(() => attempt.session.stop());
  } finally {
    console.warn = previousWarn;
  }

  assert.ok(attempt.trackStops() > 0);
  assert.equal(attempt.controllerDisposes(), 1);
  assert.equal(attempt.tensorDisposes(), 6);
  assert.deepEqual(attempt.disposedDataIds, [attempt.tempDataId]);
  assert.equal(attempt.canvas.width, 0);
  assert.equal(attempt.canvas.height, 0);

  // Repeated disposal on same controller must be a safe no-op
  disposeARController(attempt.controller());
  assert.equal(attempt.controllerDisposes(), 1);
  assert.equal(attempt.tensorDisposes(), 6);
});

test("pauseScanning halts TF.js GPU loop while unlocked, and resumeScanning reuses Controller; foreground recovery handles paused video and ended tracks", async () => {
  const attempt = sessionHarness();
  await attempt.grantCamera();
  await attempt.finishEngineAndTargets();
  await attempt.finishWarmup();
  assert.equal(attempt.processCalls(), 1);
  assert.equal(attempt.targetFetches(), 1);

  attempt.emitTargetMatrix(0);
  assert.deepEqual(attempt.foundTargets, [0]);

  attempt.session.pauseScanning();
  assert.equal(attempt.stopProcessCalls(), 1);
  attempt.emitTargetMatrix(1);
  assert.deepEqual(attempt.foundTargets, [0]);

  attempt.session.resumeScanning();
  assert.equal(attempt.processCalls(), 2);
  assert.equal(attempt.targetFetches(), 1);

  // Simulate background pause + blocked auto-resume on visibilitychange
  attempt.pauseVideoElement();
  attempt.allowPlay(false);
  attempt.doc.emit("visibilitychange");
  await attempt.tick();
  assert.equal(attempt.statuses.at(-1), "videoPlaybackBlocked");

  attempt.allowPlay(true);
  await attempt.session.resumeVideo();
  assert.equal(attempt.statuses.at(-1), "pointAtTarget");
  assert.equal(attempt.processCalls(), 3);

  // Simulate OS ending MediaStreamTrack mid-session
  attempt.endTrack();
  assert.equal(attempt.statuses.at(-1), "cameraInterrupted");
  attempt.session.stop();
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
    const overlayMocks = {
      "@/app/loading": { __esModule: true, default: () => React.createElement("span", null, "loading") },
      "@/components/ui/button": {
        Button: ({ children, asChild, ...props }) =>
          asChild ? children : React.createElement("button", props, children),
      },
      "@/utils/to-title": { __esModule: true, default: (value) => value },
      "@react-three/drei": { Center: ({ children }) => children },
      "@react-three/fiber": { Canvas: () => null, useFrame() {} },
      "framer-motion": { useReducedMotion: () => true, AnimatePresence: ({ children }) => children, motion: { span: ({ children, className }) => React.createElement("span", { className }, children) } },
      "@/hooks/use-translation": { __esModule: true, default: () => ({ t: instance.getFixedT(language, "ar"), currentLanguage: language }) },
      "@/lib/ar/narration": { bindNarration },
    };
    const Overlay = loadSourceModule("src/app/(works)/ar/components/model-overlay.tsx", overlayMocks).default;

    const standaloneMarkup = renderToStaticMarkup(React.createElement(Overlay, { modelURL: "/model.glb", title: "Adam", titleZh: "亞當", audioURL: "/english.mp3", audioZhURL: "/chinese.mp3" }));
    assert.match(standaloneMarkup, language === "en" ? /src="\/english.mp3"/ : /src="\/chinese.mp3"/);
    assert.ok(standaloneMarkup.includes(messages.ar.viewer.status.loadingModel));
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
    assert.ok(sessionMarkup.includes(messages.ar.viewer.status.loadingModel));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.showModel));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.showVideo));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.exit));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.exitShort));
    assert.ok(sessionMarkup.includes(messages.ar.viewer.actions.rescan));

    // Verify 3D model ready hides loadingModel, and WebGL context loss renders reloadModel CTA
    let overlayMode = "ready";
    let overlayStateCall = 0;
    const FakeOverlayReact = {
      ...React,
      useState(initial) {
        overlayStateCall += 1;
        if (overlayMode === "contextLost" && overlayStateCall === 6) {
          return [true, () => {}];
        }
        if (overlayMode === "ready" && overlayStateCall === 7) {
          return ["/model.glb#0", () => {}];
        }
        return React.useState(initial);
      },
    };
    const CustomOverlay = loadSourceModule("src/app/(works)/ar/components/model-overlay.tsx", {
      ...overlayMocks,
      react: { __esModule: true, default: FakeOverlayReact, ...FakeOverlayReact },
    }).default;

    overlayStateCall = 0;
    const readyMarkup = renderToStaticMarkup(React.createElement(CustomOverlay, {
      modelURL: "/model.glb",
      title: "Adam",
      audioURL: "/english.mp3",
      audioZhURL: "/chinese.mp3",
    }));
    assert.equal(readyMarkup.includes(messages.ar.viewer.status.loadingModel), false);
    assert.equal(readyMarkup.includes(messages.ar.viewer.status.webglContextLost), false);

    overlayMode = "contextLost";
    overlayStateCall = 0;
    const contextLostMarkup = renderToStaticMarkup(React.createElement(CustomOverlay, {
      modelURL: "/model.glb",
      title: "Adam",
      audioURL: "/english.mp3",
      audioZhURL: "/chinese.mp3",
      onRescan: () => {},
      onExit: () => {},
    }));
    assert.equal(contextLostMarkup.includes(messages.ar.viewer.status.loadingModel), false);
    assert.ok(contextLostMarkup.includes(messages.ar.viewer.status.webglContextLost));
    assert.ok(contextLostMarkup.includes(messages.ar.viewer.actions.reloadModel));
    assert.ok(contextLostMarkup.includes(messages.ar.viewer.actions.exit));
    assert.ok(contextLostMarkup.includes(messages.ar.viewer.actions.rescan));

    if (language === "zh-TW") {
      const missing = renderToStaticMarkup(React.createElement(Overlay, { modelURL: "/model.glb", title: "Adam", audioURL: "/english.mp3" }));
      assert.ok(missing.includes(messages.ar.viewer.status.audioUnavailable));
      assert.doesNotMatch(missing, /src="\/english.mp3"/);
    }

    let viewerStatusOverride = null;
    const Viewer = loadSourceModule("src/app/(works)/ar/components/ar-viewer.tsx", {
      "@/components/ui/dialog": viewerDialogMocks,
      "./startup-loading": { __esModule: true, default: ({ status }) => React.createElement("p", { role: "status" }, instance.getFixedT(language, "ar")(`ar.viewer.status.${status}`)) },
      "@/app/loading": { __esModule: true, default: () => React.createElement("span", null, "loading") },
      "@/components/ui/button": {
        Button: ({ children, asChild, ...props }) =>
          asChild ? children : React.createElement("button", props, children),
      },
      "@/components/ui/content-state": { ContentState: ({ title }) => React.createElement("p", { role: "alert" }, title) },
      "@/hooks/use-translation": { __esModule: true, default: () => ({ t: instance.getFixedT(language, "ar"), currentLanguage: language }) },
      "@/lib/ar/camera": {
        buildExternalBrowserURL,
        detectInAppBrowser,
        requestARCamera,
      },
      "@/lib/ar/session": { startARSession },
      "@/utils/get-r2-path": { getR2URL: (p) => p },
      "./model-overlay": { __esModule: true, default: () => null },
    }).default;
    const viewerMarkup = renderToStaticMarkup(React.createElement(Viewer, {
      arData: { id: "ar-1", title: "Bible AR", description: "", version: "1", targetsPath: "/targets.mind", items: [] },
      targetURL: "/targets.mind",
      onExit: () => {},
    }));
    assert.ok(viewerMarkup.includes(messages.ar.viewer.status.startingCamera));
    assert.ok(viewerMarkup.includes(messages.ar.viewer.actions.exit));
    assert.match(viewerMarkup, /<video\b[^>]*autoplay=""[^>]*muted=""[^>]*playsinline=""/i);
    assert.doesNotMatch(viewerMarkup, /<a-scene\b/i);
    assert.doesNotMatch(viewerMarkup, /top-5\s+right-5/);

    // Verify In-App Browser Prompt & CTA rendering (LINE external browser link + Copy Link + Try Again + Exit dock)
    const previousWindow = globalThis.window;
    const previousNavigator = globalThis.navigator;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { href: "https://beyond-media.art/ar", origin: "https://beyond-media.art" } },
    });
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) Mobile/15E148 Line/15.1.0" },
    });
    try {
      let stateCall = 0;
      const FakeStateReact = {
        ...React,
        useState(initial) {
          stateCall += 1;
          // 2nd useState in ARViewer is ViewerStatus
          if (stateCall === 2 && viewerStatusOverride) {
            return [viewerStatusOverride, () => {}];
          }
          return React.useState(initial);
        },
      };
      const CustomViewer = loadSourceModule("src/app/(works)/ar/components/ar-viewer.tsx", {
        "@/components/ui/dialog": viewerDialogMocks,
        "./startup-loading": { __esModule: true, default: ({ status }) => React.createElement("p", { role: "status" }, instance.getFixedT(language, "ar")(`ar.viewer.status.${status}`)) },
        react: { __esModule: true, default: FakeStateReact, ...FakeStateReact },
        "@/app/loading": { __esModule: true, default: () => React.createElement("span", null, "loading") },
        "@/components/ui/button": {
          Button: ({ children, asChild, ...props }) =>
            asChild ? children : React.createElement("button", props, children),
        },
        "@/components/ui/content-state": { ContentState: ({ title }) => React.createElement("p", { role: "alert" }, title) },
        "@/hooks/use-translation": { __esModule: true, default: () => ({ t: instance.getFixedT(language, "ar"), currentLanguage: language }) },
        "@/lib/ar/camera": { buildExternalBrowserURL, detectInAppBrowser, requestARCamera },
        "@/lib/ar/session": { startARSession },
        "@/utils/get-r2-path": { getR2URL: (p) => p },
        "./model-overlay": { __esModule: true, default: () => null },
      }).default;

      viewerStatusOverride = "inAppBrowserBlocked";
      const inAppMarkup = renderToStaticMarkup(React.createElement(CustomViewer, {
        arData: { id: "ar-1", title: "Bible AR", description: "", version: "1", targetsPath: "/targets.mind", items: [] },
        targetURL: "/targets.mind",
        onExit: () => {},
      }));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.status.inAppBrowserBlocked));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.status.inAppBrowserHint));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.actions.openInBrowser));
      assert.ok(inAppMarkup.includes("https://beyond-media.art/ar?openExternalBrowser=1"));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.actions.copyLink));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.actions.tryAgain));
      assert.ok(inAppMarkup.includes(messages.ar.viewer.actions.exit));
    } finally {
      Object.defineProperty(globalThis, "window", { configurable: true, value: previousWindow });
      Object.defineProperty(globalThis, "navigator", { configurable: true, value: previousNavigator });
    }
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
