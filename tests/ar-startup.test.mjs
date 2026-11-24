import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import i18next from "i18next";
import { loadSourceModule } from "./helpers/source-module.mjs";

async function translation(language) {
  const messages = JSON.parse(readFileSync(`src/lib/i18n/locales/${language}/ar.json`, "utf8"));
  const instance = i18next.createInstance();
  await instance.init({ lng: language, resources: { [language]: { ar: messages } } });
  return { t: instance.getFixedT(language, "ar"), currentLanguage: language };
}

for (const language of ["en", "zh-TW"]) {
  for (const reducedMotion of [false, true]) {
    test(`startup shows real phases in ${language}, reduced motion ${reducedMotion}`, async () => {
      const translated = await translation(language);
      const animations = [];
      const StartupLoading = loadSourceModule("src/app/(works)/ar/components/startup-loading.tsx", {
        "@/hooks/use-translation": { __esModule: true, default: () => translated },
        "framer-motion": {
          useReducedMotion: () => reducedMotion,
          motion: {
            div: ({ children, initial, animate, transition, ...props }) => {
              animations.push({ animate, transition });
              return React.createElement("div", props, children);
            },
          },
        },
      }).default;

      for (const status of ["startingCamera", "startingEngine"]) {
        animations.length = 0;
        const html = renderToStaticMarkup(React.createElement(StartupLoading, { status }));
        const hint = status === "startingCamera" ? "cameraHint" : "recognitionHint";
        assert.ok(html.includes(translated.t(`ar.viewer.status.${status}`)));
        assert.ok(html.includes(translated.t(`ar.viewer.startup.${hint}`)));
        assert.ok(html.includes(translated.t("ar.viewer.startup.cameraStep")));
        assert.ok(html.includes(translated.t("ar.viewer.startup.recognitionStep")));
        assert.equal((html.match(/role="status"/g) ?? []).length, 1);
        assert.match(html, /aria-live="polite" aria-atomic="true"/);
        assert.match(html, /aria-hidden="true"/);
        assert.equal(animations.length, 2);
        for (const { animate, transition } of animations) {
          assert.equal(Object.values(animate).some(Array.isArray), !reducedMotion);
          assert.equal(transition.repeat === Infinity, !reducedMotion);
        }
        assert.doesNotMatch(html, /<canvas|<img|<video|progressbar/);
      }
    });
  }
}

for (const status of ["startingCamera", "startingEngine", "pointAtTarget", "targetUnlocked", "permissionDenied", "videoPlaybackBlocked"]) {
  test(`viewer stays modal through ${status} and routes dismissal to exit`, async () => {
    const translated = await translation("en");
    let stateIndex = 0;
    let dialog;
    let content;
    let exitCount = 0;
    let cameraRequestCount = 0;
    const Viewer = loadSourceModule("src/app/(works)/ar/components/ar-viewer.tsx", {
      react: {
        __esModule: true,
        default: React,
        ...React,
        useState(initial) {
          stateIndex += 1;
          return React.useState(stateIndex === 2 ? status : initial);
        },
      },
      "@/hooks/use-translation": { __esModule: true, default: () => translated },
      "@/components/ui/button": { Button: ({ children, ...props }) => React.createElement("button", props, children) },
      "@/components/ui/content-state": { ContentState: ({ title }) => React.createElement("p", { role: "alert" }, title) },
      "@/components/ui/dialog": {
        Dialog: (props) => { dialog = props; return props.children; },
        DialogContent: (props) => {
          content = props;
          return React.createElement("div", { role: "dialog", "aria-modal": true, className: props.className }, props.children);
        },
        DialogTitle: ({ children, className }) => React.createElement("h2", { className }, children),
      },
      "@/lib/ar/camera": {
        buildExternalBrowserURL() {}, detectInAppBrowser() {},
        requestARCamera() { cameraRequestCount += 1; },
      },
      "@/lib/ar/session": { startARSession() {} },
      "@/utils/get-r2-path": { getR2URL: (path) => path },
      "./model-overlay": { __esModule: true, default: () => null },
      "./startup-loading": { __esModule: true, default: ({ status: phase }) => React.createElement("p", { role: "status", "data-startup-phase": phase }, translated.t(`ar.viewer.status.${phase}`)) },
    }).default;
    const html = renderToStaticMarkup(React.createElement(Viewer, {
      arData: { id: "second", title: "collection-02", targetsPath: "/second.mind", items: [] },
      targetURL: "/second.mind",
      onExit() { exitCount += 1; },
    }));

    assert.equal(dialog.open, true);
    assert.equal(dialog.modal, true);
    assert.equal(content.showCloseButton, false);
    assert.equal(content["aria-modal"], "true");
    assert.equal(content["aria-describedby"], undefined);
    assert.equal(content.style.animation, "none");
    assert.match(content.className, /h-dvh/);
    assert.match(content.className, /overflow-hidden overscroll-none/);
    assert.ok(html.includes(translated.t("ar.page.title")));
    if (status === "startingCamera" || status === "startingEngine") {
      assert.match(html, new RegExp(`data-startup-phase="${status}"`));
      assert.equal((html.match(/role="status"/g) ?? []).length, 1);
      assert.ok(html.includes(translated.t("ar.viewer.actions.exit")));
    } else {
      assert.doesNotMatch(html, /data-startup-phase/);
    }
    if (status === "pointAtTarget") assert.ok(html.includes(translated.t("ar.viewer.status.pointAtTarget")));
    dialog.onOpenChange(true);
    assert.equal(exitCount, 0);
    dialog.onOpenChange(false);
    assert.equal(exitCount, 1);
    let focusHandled = false;
    content.onCloseAutoFocus({ preventDefault() { focusHandled = true; } });
    assert.equal(focusHandled, true);
    assert.equal(cameraRequestCount, 0, "Rendering or reusing the modal must not request another camera");
  });
}
