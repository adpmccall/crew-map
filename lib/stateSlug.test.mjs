// Tests for lib/stateSlug.js. Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { stateSlug, findStateBySlug } from "./stateSlug.js";
import { US_STATES } from "./submissionOptions.js";

test("multi-word states get hyphens", () => {
  assert.equal(stateSlug("NEW MEXICO"), "new-mexico");
  assert.equal(stateSlug("NORTH DAKOTA"), "north-dakota");
  assert.equal(stateSlug("PUERTO RICO"), "puerto-rico");
  assert.equal(stateSlug("DISTRICT OF COLUMBIA"), "district-of-columbia");
  assert.equal(stateSlug("  Montana "), "montana");
});

test("every state name round-trips through its slug", () => {
  for (const name of US_STATES) {
    const slug = stateSlug(name);
    assert.match(slug, /^[a-z]+(-[a-z]+)*$/, name);
    assert.equal(findStateBySlug(slug, US_STATES), name);
  }
});

test("no two states share a slug", () => {
  const slugs = US_STATES.map(stateSlug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("unknown or malformed slugs find nothing", () => {
  for (const bad of ["atlantis", "", "New-Mexico", "new mexico", "new_mexico", "../etc", null, undefined]) {
    assert.equal(findStateBySlug(bad, US_STATES), undefined, String(bad));
  }
});

test("works with object entries via getName", () => {
  const states = [{ key: "NEW MEXICO", count: 3 }];
  assert.deepEqual(findStateBySlug("new-mexico", states, (s) => s.key), states[0]);
});
