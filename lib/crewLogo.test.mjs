// Tests for lib/crewLogo.js (the logo-vs-photo rule). Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { isLogoSize, isOwnStorageUrl, crewLogo } from "./crewLogo.js";

const SUPA = "https://example.supabase.co";
const OWN = SUPA + "/storage/v1/object/public/crew-photos/444.webp";

test("square-ish images up to 900px are logos", () => {
  assert.equal(isLogoSize(900, 900), true);
  assert.equal(isLogoSize(172, 172), true);
  assert.equal(isLogoSize(796, 900), true); // 0.884, the narrowest we have
  assert.equal(isLogoSize(900, 720), true); // exactly 1.25
  assert.equal(isLogoSize(720, 900), true); // exactly 0.8
});

test("wide, tall, oversized or broken sizes are not logos", () => {
  assert.equal(isLogoSize(900, 212), false); // 4.24, the Selway banner
  assert.equal(isLogoSize(900, 640), false); // 1.41
  assert.equal(isLogoSize(500, 900), false); // 0.56, tall
  assert.equal(isLogoSize(1200, 1200), false); // square but too big
  assert.equal(isLogoSize(0, 100), false);
  assert.equal(isLogoSize(undefined, 100), false);
  assert.equal(isLogoSize(NaN, NaN), false);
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

test("crewLogo needs our host, a known size, and the logo rule", () => {
  const sizes = { [OWN]: [900, 900] };
  assert.deepEqual(crewLogo({ photo_url: OWN }, sizes, SUPA), { src: OWN, width: 900, height: 900 });
  assert.equal(crewLogo({ photo_url: OWN }, { [OWN]: [900, 212] }, SUPA), null); // wide
  assert.equal(crewLogo({ photo_url: OWN }, {}, SUPA), null); // size unknown
  assert.equal(crewLogo({ photo_url: null }, sizes, SUPA), null);
  assert.equal(crewLogo({}, sizes, SUPA), null);
});
