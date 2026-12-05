// Tests for lib/mapStateParam.js. Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStateParam, crewPointsForState } from "./mapStateParam.js";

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

test("picks out only that state's crews with coordinates", () => {
  const crews = [
    { state: "INDIANA", latitude: 38.9, longitude: -86.5 },
    { state: "INDIANA", latitude: "39.1", longitude: "-86.4" },
    { state: "INDIANA", latitude: null, longitude: -86 },
    { state: "NEW MEXICO", latitude: 35, longitude: -106 },
    { state: null, latitude: 48, longitude: -119 },
  ];
  assert.deepEqual(crewPointsForState(crews, "indiana"), [
    [38.9, -86.5],
    [39.1, -86.4],
  ]);
  assert.deepEqual(crewPointsForState(crews, "new-mexico"), [[35, -106]]);
  assert.deepEqual(crewPointsForState(crews, "atlantis"), []);
  assert.deepEqual(crewPointsForState(crews, null), []);
});
