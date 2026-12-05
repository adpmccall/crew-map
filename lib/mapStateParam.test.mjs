// Tests for lib/mapStateParam.js. Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStateParam } from "./mapStateParam.js";

test("reads the state slug from the query string", () => {
  assert.equal(parseStateParam("?state=new-mexico"), "new-mexico");
  assert.equal(parseStateParam("?hiring=1&state=indiana"), "indiana");
  assert.equal(parseStateParam("state=alaska"), "alaska");
});

test("normalizes hand-typed variants", () => {
  assert.equal(parseStateParam("?state=New%20Mexico"), "new-mexico");
  assert.equal(parseStateParam("?state=PUERTO-RICO"), "puerto-rico");
  assert.equal(parseStateParam("?state=north+dakota"), "north-dakota");
});

test("no parameter, or nothing usable, means no state", () => {
  for (const s of ["", "?", "?hiring=1", "?state=", "?state=%20%20", "?state=---", null, undefined]) {
    assert.equal(parseStateParam(s), null, String(s));
  }
  assert.equal(parseStateParam("?state=" + "x".repeat(60)), null);
});
