// Tests for lib/stateBounds.js. Run with:  npm test
//
// (Checked separately against live data on 2026-12-05: every crew's
// coordinates fall inside its own state's box, for all 36 states that have
// crews.)

import { test } from "node:test";
import assert from "node:assert/strict";
import { STATE_BOUNDS, getStateBounds } from "./stateBounds.js";
import { US_STATES } from "./submissionOptions.js";
import { stateSlug } from "./stateSlug.js";

test("every state, DC and Puerto Rico has a box", () => {
  for (const name of US_STATES) assert.ok(STATE_BOUNDS[name], name);
  assert.equal(Object.keys(STATE_BOUNDS).length, US_STATES.length);
});

test("every box is a sane piece of US territory", () => {
  for (const [name, [south, west, north, east]] of Object.entries(STATE_BOUNDS)) {
    assert.ok(south < north && west < east, `${name}: south<north, west<east`);
    assert.ok(south >= 17 && north <= 72, `${name}: latitude in US range`);
    // West of Greenwich and never across the 180 line (Alaska's Aleutians
    // are left out on purpose).
    assert.ok(west > -180 && east < -60, `${name}: longitude in US range`);
    // No state is bigger than Alaska's contiguous extent.
    assert.ok(north - south < 18 && east - west < 40, `${name}: plausible size`);
  }
});

test("lookup by slug returns Leaflet [[south, west], [north, east]]", () => {
  assert.deepEqual(getStateBounds("indiana"), [
    [37.77, -88.1],
    [41.76, -84.78],
  ]);
  for (const name of US_STATES) assert.ok(getStateBounds(stateSlug(name)), name);
});

test("unknown or missing slugs give null, so the map keeps its normal view", () => {
  for (const bad of ["atlantis", "", null, undefined, "Indiana", "new mexico"]) {
    assert.equal(getStateBounds(bad), null, String(bad));
  }
});

test("the special cases cover the right areas", () => {
  const [hs, hw, hn, he] = STATE_BOUNDS.HAWAII; // main islands only
  assert.ok(hs < 19 && hn > 22 && hw < -160 && he > -155);
  const [as, aw] = STATE_BOUNDS.ALASKA; // mainland + peninsula, no Aleutians
  assert.ok(as > 51 && aw > -170);
  const [ps, pw, pn, pe] = STATE_BOUNDS["PUERTO RICO"]; // incl. Vieques, Culebra
  assert.ok(ps < 18 && pn > 18.5 && pw < -67.2 && pe > -65.3);
});
