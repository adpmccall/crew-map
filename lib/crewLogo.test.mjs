// Tests for lib/crewLogo.js (which crew images are shown as logos).
// Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { isUsableSize, isOwnStorageUrl, crewLogo } from "./crewLogo.js";

const SUPA = "https://example.supabase.co";
const OWN = SUPA + "/storage/v1/object/public/crew-photos/444.webp";

test("any real image size is usable, square or wide", () => {
  assert.equal(isUsableSize(900, 900), true);
  assert.equal(isUsableSize(172, 172), true);
  assert.equal(isUsableSize(900, 212), true); // 4.24:1, the widest we have
  assert.equal(isUsableSize(500, 900), true); // tall
});

test("broken sizes are not usable", () => {
  assert.equal(isUsableSize(0, 100), false);
  assert.equal(isUsableSize(100, -1), false);
  assert.equal(isUsableSize(undefined, 100), false);
  assert.equal(isUsableSize(NaN, NaN), false);
  assert.equal(isUsableSize("900", "900"), false);
});

test("only our own crew-photos bucket counts", () => {
  assert.equal(isOwnStorageUrl(OWN, SUPA), true);
  assert.equal(isOwnStorageUrl(OWN, SUPA + "/"), true);
  assert.equal(isOwnStorageUrl("https://lh3.googleusercontent.com/x.png", SUPA), false);
  assert.equal(isOwnStorageUrl(SUPA + "/storage/v1/object/public/other-bucket/1.webp", SUPA), false);
  assert.equal(isOwnStorageUrl(SUPA + "/storage/v1/object/public/crew-photos/", SUPA), false);
  assert.equal(isOwnStorageUrl(SUPA + "/storage/v1/object/public/crew-photos/../x", SUPA), false);
  assert.equal(isOwnStorageUrl(OWN, ""), false);
  assert.equal(isOwnStorageUrl(null, SUPA), false);
});

test("crewLogo shows square and wide images from our bucket when the size is known", () => {
  assert.deepEqual(crewLogo({ photo_url: OWN }, { [OWN]: [900, 900] }, SUPA), { src: OWN, width: 900, height: 900 });
  assert.deepEqual(crewLogo({ photo_url: OWN }, { [OWN]: [900, 212] }, SUPA), { src: OWN, width: 900, height: 212 });
});

test("crewLogo shows nothing without our host, a known size, or a photo_url", () => {
  const sizes = { [OWN]: [900, 900] };
  assert.equal(crewLogo({ photo_url: OWN }, {}, SUPA), null); // size unknown
  assert.equal(crewLogo({ photo_url: "https://lh3.googleusercontent.com/x.png" }, sizes, SUPA), null);
  assert.equal(crewLogo({ photo_url: null }, sizes, SUPA), null);
  assert.equal(crewLogo({}, sizes, SUPA), null);
});
