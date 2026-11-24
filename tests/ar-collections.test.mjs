import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import i18next from "i18next";
import { loadSourceModule } from "./helpers/source-module.mjs";

const { resolveARCollectionSelection } = loadSourceModule("src/lib/ar/collections.ts");
const { cn } = loadSourceModule("src/lib/utils.ts");
const uiImports = { "../../lib/utils": { cn } };
const card = loadSourceModule("src/components/ui/card.tsx", uiImports);
const button = loadSourceModule("src/components/ui/button.tsx", uiImports);
const radio = loadSourceModule("src/components/ui/radio-group.tsx", uiImports);

function collection(id, title, names = ["Aaron", "Abel", "Abraham", "Adam", "Cain"]) {
  return {
    id, title, description: "", version: "2.0", targetsPath: `/targets/${id}.mind`,
    items: names.map((name, index) => ({ modelId: `${id}-${index}`, title: name, titleZh: `${name}中文`, modelPath: `/models/${id}-${index}.glb` })),
  };
}

async function translations(language) {
  const messages = JSON.parse(readFileSync(`src/lib/i18n/locales/${language}/ar.json`, "utf8"));
  const instance = i18next.createInstance();
  await instance.init({ lng: language, resources: { [language]: { ar: messages } } });
  return { t: instance.getFixedT(language, "ar"), currentLanguage: language };
}

test("collection selection retains a chosen ID across refreshes and order changes", () => {
  const first = collection("first", "collection-01");
  const second = collection("second", "collection-02");
  assert.equal(resolveARCollectionSelection([first, second], null), first);
  assert.equal(resolveARCollectionSelection([first, second], second.id), second);
  const refreshed = { ...second, version: "3.0" };
  assert.equal(resolveARCollectionSelection([refreshed, first], second.id), refreshed);
  assert.deepEqual(first.items.map((item) => item.title), ["Aaron", "Abel", "Abraham", "Adam", "Cain"]);
});

test("collection selection recovers from removed or empty collections", () => {
  const empty = collection("empty", "collection-00", []);
  const available = collection("available", "collection-02");
  assert.equal(resolveARCollectionSelection([empty, available], null), available);
  assert.equal(resolveARCollectionSelection([empty, available], empty.id), available);
  assert.equal(resolveARCollectionSelection([available], "removed"), available);
  assert.equal(resolveARCollectionSelection([empty], empty.id), null);
  assert.equal(resolveARCollectionSelection([], null), null);
});

for (const language of ["en", "zh-TW"]) {
  test(`collection picker renders localized selection, counts, previews and full roster in ${language}`, async () => {
    const translation = await translations(language);
    const Picker = loadSourceModule("src/app/(works)/ar/components/collection-picker.tsx", {
      "@/components/ui/button": button,
      "@/components/ui/card": card,
      "@/components/ui/radio-group": radio,
      "@/hooks/use-translation": { __esModule: true, default: () => translation },
      "@/lib/utils": { cn },
    }).default;
    const first = collection("first", "collection-01");
    const second = collection("second", "collection-02", ["Amos", "Bathsheba", "Daniel", "Elijah", "Solomon"]);
    const empty = collection("empty", "An empty collection", []);
    const html = renderToStaticMarkup(React.createElement(Picker, {
      collections: [first, second, empty], selectedCollection: second,
      onSelect() {}, onStart() {}, startButtonRef: null,
    }));
    assert.ok(html.includes(translation.t("ar.page.collections.title")));
    assert.ok(html.includes(translation.t("ar.page.collections.characterCount", { count: 5 })));
    assert.ok(html.includes(translation.t("ar.page.collections.viewCharacters", { count: 5 })));
    assert.ok(html.includes(translation.t("ar.page.collections.unavailable")));
    assert.ok(html.includes(translation.t("ar.page.collections.more", { count: 1 })));
    assert.match(html, /role="radiogroup"/);
    const radios = html.match(/<button\b[^>]*role="radio"[^>]*>/g);
    assert.equal(radios.length, 3);
    assert.match(radios[0], /aria-checked="false"/);
    assert.match(radios[1], /aria-checked="true"/);
    assert.match(radios[2], /disabled=""/);
    assert.match(html, /<details\b/);
    assert.match(html, /<summary\b/);
    assert.ok(html.includes(language === "en" ? "Collection 02" : "第 2 輯"));
    assert.ok(html.includes(language === "en" ? "Amos · Bathsheba · Daniel · Elijah" : "Amos中文 · Bathsheba中文 · Daniel中文 · Elijah中文"));
    assert.ok(html.includes(language === "en" ? "Solomon" : "Solomon中文"));
    assert.ok(html.includes("An empty collection"));

    const unavailable = renderToStaticMarkup(React.createElement(Picker, {
      collections: [empty], selectedCollection: null, onSelect() {}, onStart() {}, startButtonRef: null,
    }));
    assert.ok(unavailable.includes(translation.t("ar.page.collections.noneAvailable")));
    assert.match(unavailable.match(/<button\b[^>]*>/g).at(-1), /disabled=""/);
  });
}

async function pageHarness(initialCollections) {
  const translation = await translations("en");
  const hooks = [];
  let cursor = 0;
  let dirty = false;
  let effects = [];
  let tree;
  let focusCount = 0;
  let retryCount = 0;
  const cameraRequests = [];
  const query = { data: initialCollections, isLoading: false, isError: false, refetch() { retryCount += 1; } };
  const Picker = () => null;
  const Viewer = () => null;
  const Feedback = () => null;

  const Page = loadSourceModule("src/app/(works)/ar/client-ar-page.tsx", {
    react: {
      useState(initial) {
        const index = cursor++;
        if (!hooks[index]) hooks[index] = { value: initial };
        return [hooks[index].value, (update) => {
          const next = typeof update === "function" ? update(hooks[index].value) : update;
          if (!Object.is(next, hooks[index].value)) dirty = true;
          hooks[index].value = next;
        }];
      },
      useRef(initial) {
        const index = cursor++;
        if (!hooks[index]) hooks[index] = { current: initial };
        return hooks[index];
      },
      useEffect(callback, dependencies) {
        const index = cursor++;
        const previous = hooks[index];
        if (!previous || dependencies.some((value, at) => !Object.is(value, previous.dependencies[at]))) {
          effects.push(() => {
            previous?.cleanup?.();
            hooks[index] = { dependencies, cleanup: callback() };
          });
        }
      },
    },
    "@tanstack/react-query": { useQuery: () => query },
    "./data": { readAR() {} },
    "@/utils/query-keys": { QueryKey: { ar: ["ar"] } },
    "../../loading": { __esModule: true, default: () => null },
    "@/hooks/use-translation": { useMultiTranslation: () => translation },
    "./components/ar-viewer": { __esModule: true, default: Viewer },
    "./components/collection-picker": { __esModule: true, default: Picker },
    "../../../utils/get-r2-path": { getR2URL: (path) => `https://assets.example.test${path}` },
    "@/lib/ar/collections": { resolveARCollectionSelection },
    "@/lib/ar/session": { preloadAREngine: () => Promise.resolve() },
    "@/lib/ar/camera": {
      requestARCamera() {
        const request = { promise: Promise.resolve({ ok: false, reason: "permissionDenied" }), cancellations: 0, cancel() { this.cancellations += 1; } };
        cameraRequests.push(request);
        return request;
      },
    },
    "@/components/ui/card": card,
    "@/components/ui/content-state": { ContentState: Feedback },
  }).default;

  const findPicker = (element) => {
    if (!element || typeof element !== "object") return null;
    if (element.type === Picker) return element.props;
    for (const child of React.Children.toArray(element.props?.children)) {
      const match = findPicker(child);
      if (match) return match;
    }
    return null;
  };
  const harness = {
    query, cameraRequests,
    render() {
      let renders = 0;
      do {
        assert.ok(renders++ < 6, "Page state did not settle");
        cursor = 0;
        dirty = false;
        effects = [];
        tree = Page();
        const picker = findPicker(tree);
        if (picker) picker.startButtonRef.current = { focus() { focusCount += 1; } };
        for (const effect of effects) effect();
      } while (dirty);
      return tree;
    },
    picker: () => findPicker(tree),
    viewer: () => tree.type === Viewer ? tree.props : null,
    feedback: () => tree.type === Feedback ? tree.props : null,
    focusCount: () => focusCount,
    retryCount: () => retryCount,
    unmount() { for (const hook of hooks) hook?.cleanup?.(); },
  };
  harness.render();
  return harness;
}

test("Start AR captures the chosen collection and matching target, and exit restores selection and focus", async () => {
  const first = collection("first", "collection-01");
  const second = collection("second", "collection-02");
  const page = await pageHarness([first, second]);
  assert.equal(page.picker().selectedCollection.id, first.id);
  assert.equal(page.cameraRequests.length, 0);
  page.query.data = [second, first];
  page.render();
  assert.equal(page.picker().selectedCollection.id, first.id);
  page.picker().onSelect(second.id);
  page.render();
  assert.equal(page.picker().selectedCollection.id, second.id);
  page.picker().onStart();
  assert.equal(page.cameraRequests.length, 1, "Camera request must happen in the start gesture");
  page.render();
  assert.equal(page.viewer().arData, second);
  assert.equal(page.viewer().targetURL, "https://assets.example.test/targets/second.mind");
  assert.equal(page.viewer().initialCameraRequest, page.cameraRequests[0]);

  page.query.data = [{ ...second, targetsPath: "/targets/new-version.mind", items: [] }, first];
  page.query.isError = true;
  page.render();
  assert.equal(page.viewer().arData, second, "A refresh must preserve the active collection snapshot");
  assert.equal(page.viewer().targetURL, "https://assets.example.test/targets/second.mind");
  page.query.data = [second, first];
  page.query.isError = false;
  page.render();
  page.viewer().onExit();
  page.render();
  assert.equal(page.picker().selectedCollection.id, second.id);
  assert.equal(page.focusCount(), 1);
  assert.ok(page.cameraRequests[0].cancellations > 0);

  page.picker().onStart();
  page.render();
  assert.equal(page.viewer().arData, second);
  page.unmount();
  assert.ok(page.cameraRequests[1].cancellations > 0);
});

test("an empty collection cannot request a camera, and query errors retain retry feedback", async () => {
  const page = await pageHarness([collection("empty", "collection-00", [])]);
  assert.equal(page.picker().selectedCollection, null);
  page.picker().onStart();
  assert.equal(page.cameraRequests.length, 0);
  page.query.data = [];
  page.render();
  assert.equal(page.feedback().kind, "empty");
  page.query.isError = true;
  page.render();
  assert.equal(page.feedback().kind, "error");
  page.feedback().onRetry();
  assert.equal(page.retryCount(), 1);
});
