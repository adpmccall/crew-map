// The map's ?state= link parameter, e.g. /map?state=new-mexico.
//
// The "See them on the map" button on each /crews/[state] page links here so
// the map opens zoomed to that state's crews. The value is the same slug the
// state pages use (lib/stateSlug.js).
//
// No imports beyond stateSlug, so the test (mapStateParam.test.mjs) can load it
// without Leaflet or React.

import { stateSlug } from "./stateSlug.js";

// Turn a query string ("?state=new-mexico&hiring=1") into a state slug, or
// null when there's no usable value. Accepts "New Mexico" or "NEW-MEXICO" too,
// and normalizes them, since a hand-typed link shouldn't silently do nothing.
export function parseStateParam(search) {
  let raw;
  try {
    raw = new URLSearchParams(search || "").get("state");
  } catch {
    return null;
  }
  if (!raw) return null;
  const slug = stateSlug(raw);
  // Long garbage can't be a state name; the longest real one is 20 letters.
  if (!slug || slug.length > 40) return null;
  return slug;
}

// The [lat, lng] points of the crews in that state. Empty when none match
// (an unknown or misspelled state), and the map then just opens normally.
export function crewPointsForState(crews, slug) {
  if (!slug) return [];
  return (crews || [])
    .filter((c) => c.latitude != null && c.longitude != null && stateSlug(c.state) === slug)
    .map((c) => [Number(c.latitude), Number(c.longitude)]);
}
