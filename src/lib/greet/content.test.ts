import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { greetingRotations } from "./content.ts";
import { formatGreetingDate, getGreetingLabel } from "./contracts.ts";
import { createGreetingCardDescription, resolveGreetingSelection } from "./policy.ts";

function readBundledFontCodepoints(): Set<number> {
  const bytes = readFileSync(new URL("./assets/greet-font.ttf", import.meta.url));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const numTables = view.getUint16(4, false);
  let cmapOffset = 0;
  for (let index = 0; index < numTables; index += 1) {
    const record = 12 + index * 16;
    const tag = String.fromCharCode(
      view.getUint8(record),
      view.getUint8(record + 1),
      view.getUint8(record + 2),
      view.getUint8(record + 3),
    );
    if (tag === "cmap") {
      cmapOffset = view.getUint32(record + 8, false);
      break;
    }
  }
  assert.ok(cmapOffset > 0, "Bundled greeting font must contain a cmap table");
  const subtables = view.getUint16(cmapOffset + 2, false);
  const codepoints = new Set<number>();
  for (let sub = 0; sub < subtables; sub += 1) {
    const subtable = cmapOffset + view.getUint32(cmapOffset + 4 + sub * 8 + 4, false);
    if (view.getUint16(subtable, false) !== 4) continue;
    const segCount = view.getUint16(subtable + 6, false) / 2;
    const endCodes = subtable + 14;
    const startCodes = endCodes + segCount * 2 + 2;
    const idDeltas = startCodes + segCount * 2;
    const idRangeOffsets = idDeltas + segCount * 2;
    for (let seg = 0; seg < segCount; seg += 1) {
      const end = view.getUint16(endCodes + seg * 2, false);
      const start = view.getUint16(startCodes + seg * 2, false);
      if (start === 0xffff && end === 0xffff) continue;
      const delta = view.getInt16(idDeltas + seg * 2, false);
      const rangeOffset = view.getUint16(idRangeOffsets + seg * 2, false);
      for (let cp = start; cp <= end; cp += 1) {
        let glyphId = 0;
        if (rangeOffset === 0) {
          glyphId = (cp + delta) & 0xffff;
        } else {
          const glyphOffset = idRangeOffsets + seg * 2 + rangeOffset + (cp - start) * 2;
          const rawGlyph = view.getUint16(glyphOffset, false);
          if (rawGlyph !== 0) glyphId = (rawGlyph + delta) & 0xffff;
        }
        if (glyphId !== 0) codepoints.add(cp);
      }
    }
  }
  return codepoints;
}

test("published rotation text, source mappings, effective dates and ordering remain immutable", () => {
  assert.equal(greetingRotations.length, 2);
  assert.equal(
    createHash("sha256").update(JSON.stringify(greetingRotations[0])).digest("hex"),
    "901e7ece9c5d9e6a4ea8044b1e877fa3ea18dd7d9d4d7ac4b03264ed4baba9bf",
    "Keep v1 unchanged and append a future-effective rotation for editorial changes",
  );
  assert.equal(
    createHash("sha256").update(JSON.stringify(greetingRotations[1])).digest("hex"),
    "1711cdaa2292b1ddf23e64b0fff3739401b2dd8ecb5832b9b2e4fd2224abc31a",
    "Keep v2 unchanged and append a future-effective rotation for editorial changes",
  );
});

test("v2 activates on 2026-11-17 with all 76 unseen artworks before the 11 v1 artworks", () => {
  const [v1, v2] = greetingRotations;
  assert.equal(v2.version, "v2");
  assert.equal(v2.effectiveFrom, "2026-11-17");
  assert.equal(v2.entries.length, 87);

  const v1Artworks = new Set(v1.entries.map((entry) => entry.artworkPageId));
  const unseenPrefix = v2.entries.slice(0, 76);
  const seenSuffix = v2.entries.slice(76);
  assert.equal(unseenPrefix.some((entry) => v1Artworks.has(entry.artworkPageId)), false);
  assert.equal(seenSuffix.every((entry) => v1Artworks.has(entry.artworkPageId)), true);
  assert.equal(new Set(v2.entries.map((entry) => entry.artworkPageId)).size, 87);

  const dayBeforeV2 = resolveGreetingSelection({ date: "2026-11-16", period: "afternoon", locale: "en" }, greetingRotations);
  if (dayBeforeV2.kind !== "selected") assert.fail("November 16 must remain on v1");
  assert.equal(dayBeforeV2.version, "v1");
  assert.equal(dayBeforeV2.entry.id, "genesis-9-13");

  const firstDayOfV2 = resolveGreetingSelection({ date: "2026-11-17", period: "morning", locale: "en" }, greetingRotations);
  if (firstDayOfV2.kind !== "selected") assert.fail("November 17 must select v2");
  assert.equal(firstDayOfV2.version, "v2");
  assert.equal(firstDayOfV2.entry.id, v2.entries[0].id);
  assert.deepEqual(
    resolveGreetingSelection({ date: "2026-11-17", period: "morning", locale: "en" }, greetingRotations, "v1"),
    { kind: "unavailable", reason: "version-not-active" },
  );

  const seenArtworkIds = new Set<string>();
  for (let offset = 0; offset < v2.entries.length; offset += 1) {
    const date = new Date(`${v2.effectiveFrom}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset);
    const selected = resolveGreetingSelection({ date: date.toISOString().slice(0, 10), period: "morning", locale: "en" }, greetingRotations, "v2");
    if (selected.kind !== "selected") assert.fail(`Expected v2 selection on day offset ${offset}`);
    assert.equal(seenArtworkIds.has(selected.entry.artworkPageId), false, `Duplicate artwork before full loop at day ${offset}`);
    seenArtworkIds.add(selected.entry.artworkPageId);
  }
  assert.equal(seenArtworkIds.size, 87);
});

test("the previous launch-local day gets the last v1 entry without changing published dates", () => {
  const request = { date: "2026-11-02", period: "night", locale: "en" } as const;
  const previousDay = resolveGreetingSelection(request, greetingRotations, "v1");
  if (previousDay.kind !== "selected") assert.fail("November 2 viewers must receive a launch greeting");
  assert.equal(previousDay.entry.id, greetingRotations[0].entries.at(-1)?.id);
  assert.equal(previousDay.entry.id, "genesis-12-2");
  const launchDay = resolveGreetingSelection({ ...request, date: "2026-11-03" }, greetingRotations, "v1");
  if (launchDay.kind !== "selected") assert.fail("Published November 3 must stay selectable");
  assert.equal(launchDay.entry.id, "genesis-1-3");
  assert.deepEqual(resolveGreetingSelection({ ...request, date: "2026-11-01" }, greetingRotations), {
    kind: "unavailable", reason: "date-before-launch",
  });
});

test("every curated translation is an exact excerpt of its captured live Notion source context", () => {
  const snapshots = [
    { rotation: greetingRotations[0], file: "./content-source.v1.json", verifiedOn: "2026-11-03" },
    { rotation: greetingRotations[1], file: "./content-source.v2.json", verifiedOn: "2026-11-16" },
  ] as const;
  for (const { rotation, file, verifiedOn } of snapshots) {
    const source = JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
    assert.equal(source.verifiedOn, verifiedOn);
    assert.equal(source.catalogRecordCount, 88);
    assert.equal(source.artworkRecordCount, 87);
    assert.equal(source.entries.length, rotation.entries.length);
    for (const entry of rotation.entries) {
      const snapshot = source.entries.find((candidate: { entryId: string }) => candidate.entryId === entry.id);
      assert.ok(snapshot, `Missing provenance snapshot for ${entry.id} in ${rotation.version}`);
      assert.equal(snapshot.artworkPageId, entry.artworkPageId);
      assert.equal(snapshot.title, entry.artworkTitle.en);
      assert.equal(snapshot.book, entry.provenance.book);
      assert.equal(snapshot.section, entry.provenance.section);
      for (const locale of ["en", "zh-TW"] as const) {
        assert.ok(snapshot[locale].context.includes(entry.verse[locale]), `Excerpt changed from its source for ${entry.id} (${locale})`);
        assert.match(snapshot[locale].sourceSha256, /^[a-f0-9]{64}$/);
      }
    }
  }
});

test("all published entries produce safe descriptions in every supported presentation", () => {
  for (const rotation of greetingRotations) {
    for (let index = 0; index < rotation.entries.length; index += 1) {
      const date = new Date(`${rotation.effectiveFrom}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + index);
      const isoDate = date.toISOString().slice(0, 10);
      const nextRotation = greetingRotations.find((candidate) => candidate.effectiveFrom > rotation.effectiveFrom);
      if (nextRotation && isoDate >= nextRotation.effectiveFrom) break;
      for (const locale of ["en", "zh-TW"] as const) {
        for (const period of ["morning", "afternoon", "evening", "night"] as const) {
          const request = { date: isoDate, period, locale };
          const selection = resolveGreetingSelection(request, greetingRotations, rotation.version);
          if (selection.kind !== "selected") assert.fail(`Published content must be selectable (${rotation.version} ${isoDate})`);
          const description = createGreetingCardDescription(request, selection);
          assert.equal(description.entryId, rotation.entries[index].id);
          assert.equal(description.verse, rotation.entries[index].verse[locale]);
          assert.equal(JSON.stringify(description).includes(rotation.entries[index].artworkPageId), false);
        }
      }
    }
  }
});

test("bundled subsetted font covers every character rendered across all published rotations", () => {
  const glyphs = readBundledFontCodepoints();
  const renderedSamples = [
    "BEYOND MEDIA",
    "DAILY BLESSING",
    "每日祝福",
    "beyond-media.art/daily-blessing",
  ];
  for (const locale of ["en", "zh-TW"] as const) {
    for (const period of ["morning", "afternoon", "evening", "night"] as const) {
      renderedSamples.push(getGreetingLabel(locale, period));
    }
    for (let month = 1; month <= 12; month += 1) {
      renderedSamples.push(formatGreetingDate(`2027-${String(month).padStart(2, "0")}-19`, locale));
    }
    for (const rotation of greetingRotations) {
      for (const entry of rotation.entries) {
        renderedSamples.push(entry.verse[locale], entry.reference[locale], entry.artworkTitle[locale]);
      }
    }
  }
  for (const sample of renderedSamples) {
    for (const char of sample) {
      if (char === "\n") continue;
      const cp = char.codePointAt(0);
      assert.ok(cp !== undefined && glyphs.has(cp), `Bundled greeting font is missing glyph U+${cp?.toString(16).toUpperCase()} (${JSON.stringify(char)})`);
    }
  }
});
