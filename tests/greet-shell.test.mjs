import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSourceModule } from "./helpers/source-module.mjs";

function renderShell(pathname) {
  const mounted = [];
  const chrome = (tag) => () => {
    mounted.push(tag);
    return React.createElement(tag, null, `Website ${tag}`);
  };
  const { default: SiteShell } = loadSourceModule("src/components/site-shell.tsx", {
    "next/navigation": { usePathname: () => pathname },
    "./header": chrome("header"),
    "./navbar": chrome("nav"),
    "./footer": chrome("footer"),
    "./chinese-only-guard": ({ children }) => {
      mounted.push("guard");
      return children;
    },
    "./unsaved-changes-provider": { UnsavedChangesProvider: ({ children }) => children },
  });
  return {
    html: renderToStaticMarkup(React.createElement(SiteShell, null, React.createElement("p", null, "Greeting content"))),
    mounted,
  };
}

test("daily blessing server markup contains only the accessible padding-free page shell", () => {
  const { html, mounted } = renderShell("/daily-blessing");
  assert.deepEqual(mounted, []);
  assert.match(html, /<main id="main-content" tabindex="-1"/);
  assert.match(html, /Greeting content/);
  assert.doesNotMatch(html, /<header|<nav|<footer|header-height|pb-8/);
});

test("ordinary and similarly named routes retain the full site shell and language guard", () => {
  for (const pathname of ["/", "/about", "/glory-share", "/greet", "/greeting", "/daily-blessing/details"]) {
    const { html, mounted } = renderShell(pathname);
    assert.deepEqual(mounted, ["header", "guard", "nav", "footer"]);
    assert.match(html, /<main id="main-content" tabindex="-1"/);
    assert.match(html, /pt-\(--header-height\)/);
    assert.match(html, /Greeting content/);
  }
});

test("daily blessing is visible immediately without the site fade or blur while keeping its provider", () => {
  const motionProps = [];
  let providerRendered = false;
  const { default: ClientRoot } = loadSourceModule("src/app/client-layout.tsx", {
    "next/navigation": { usePathname: () => "/daily-blessing" },
    "../lib/i18n": {},
    "framer-motion": {
      useReducedMotion: () => false,
      MotionConfig: ({ children }) => children,
      motion: { div: ({ children, ...props }) => {
        motionProps.push(props);
        return React.createElement("div", { className: props.className }, children);
      } },
    },
    "@/providers/shopping-cart-provider": ({ children }) => {
      providerRendered = true;
      return children;
    },
    "@tanstack/react-query": { useQuery() {} },
    "@/models/bible-artworks": {},
    "@/models/song": {},
    "@/hooks/use-translation": () => ({}),
    "@/utils/query-keys": { QueryKey: {} },
  });
  const html = renderToStaticMarkup(React.createElement(ClientRoot, null, "Greeting content"));
  assert.match(html, /Greeting content/);
  assert.equal(providerRendered, true);
  assert.equal(motionProps.length, 1);
  assert.deepEqual(motionProps[0].initial, { opacity: 1 });
  assert.deepEqual(motionProps[0].transition, { duration: 0 });
  assert.doesNotMatch(html, /pointer-events-none/);
});

test("full-bleed hero and gradient banners extend behind the fixed header while offsetting content", () => {
  const motionProxy = new Proxy(
    {},
    {
      get: (_target, tag) =>
        ({ children, className }) =>
          React.createElement(String(tag), { className }, children),
    }
  );
  const framerMock = {
    useReducedMotion: () => true,
    useMotionValue: () => "#13FFAA",
    useMotionTemplate: () => "radial-gradient(#020617, #13FFAA)",
    animate() {},
    motion: motionProxy,
  };

  const { AuroraHero } = loadSourceModule("src/components/aurora-hero.tsx", {
    "@react-three/drei": { Stars: () => null },
    "@react-three/fiber": { Canvas: () => null },
    "framer-motion": framerMock,
    "@/hooks/use-translation": () => ({ t: (key) => key }),
  });
  const { default: ClientHome } = loadSourceModule("src/app/client-home.tsx", {
    "@/hooks/use-translation": () => ({ t: (key) => key }),
    "framer-motion": framerMock,
    "../components/bible-books": () => null,
    "@/components/logo-3d": () => null,
  });
  const homeHtml = renderToStaticMarkup(
    React.createElement(AuroraHero, null, React.createElement(ClientHome))
  );
  assert.match(homeHtml, /-mt-\(--header-height\)/);
  assert.match(homeHtml, /pt-\[calc\(var\(--header-height\)\+3rem\)\]/);

  const { default: BeyondArt } = loadSourceModule("src/app/(services)/beyond-art/client-page.tsx", {
    "@/hooks/use-translation": () => ({
      t: (key, options) => (options?.returnObjects ? [{ title: "Demo" }] : key),
    }),
    "./components/service-types": () => null,
    "framer-motion": framerMock,
  });
  const beyondArtHtml = renderToStaticMarkup(React.createElement(BeyondArt));
  assert.match(beyondArtHtml, /-mt-\(--header-height\)[^"]*bg-primary-gradient-30/);
  assert.match(beyondArtHtml, /pt-\[calc\(var\(--header-height\)\+4rem\)\]/);

  const { default: BeyondMusic } = loadSourceModule("src/app/(works)/beyond-music/client-page.tsx", {
    "@/hooks/use-translation": () => ({ t: (key) => key }),
    "@tanstack/react-query": {
      useQuery: () => ({ data: [{ id: "1", title: "Song", genre: "Worship" }], isLoading: false, error: null, refetch() {} }),
    },
    "@/utils/query-keys": { QueryKey: { songs: "songs" } },
    "@/models/song": {},
    "next/link": ({ children, href }) => React.createElement("a", { href }, children),
    "@/app/loading": () => null,
    "@/components/ui/content-state": { ContentState: () => null },
    "@next/third-parties/google": { sendGAEvent() {} },
    "@/components/intro": () => null,
    "@/components/protected-route": ({ children }) => children,
  });
  const beyondMusicHtml = renderToStaticMarkup(React.createElement(BeyondMusic));
  assert.match(beyondMusicHtml, /-mt-\(--header-height\)[^"]*bg-primary-gradient-30[^"]*pt-\(--header-height\)/);

  const { default: SongPlayerPage } = loadSourceModule("src/app/(works)/beyond-music/[title]/client-page.tsx", {
    "@/models/song": {},
    "@/utils/query-keys": { QueryKey: { songs: "songs" } },
    "@tanstack/react-query": {
      useQuery: () => ({ data: [{ id: "1", title: "Grace" }], isLoading: false, error: null, refetch() {} }),
    },
    "../components/audio-player": () => React.createElement("div", null, "Player"),
    "@/app/loading": () => null,
    "@/components/ui/content-state": { ContentState: () => null },
    "@/hooks/use-translation": () => ({ t: (key) => key }),
  });
  const songPlayerHtml = renderToStaticMarkup(React.createElement(SongPlayerPage, { title: "Grace" }));
  assert.match(songPlayerHtml, /-mt-\(--header-height\)[^"]*from-primary\/20[^"]*pt-\(--header-height\)/);
});
