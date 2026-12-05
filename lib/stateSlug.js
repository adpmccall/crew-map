// State names <-> URL slugs, for the per-state crew pages at /crews/[state].
//
// The `crews` table stores states as UPPERCASE full names ("NEW MEXICO").
// A URL wants something lowercase with no spaces, so:
//   "NEW MEXICO"            -> "new-mexico"
//   "DISTRICT OF COLUMBIA"  -> "district-of-columbia"
//
// Kept in its own tiny file with no imports so the test (stateSlug.test.mjs)
// can load it without Supabase or Next.js.

// "NEW MEXICO" (or "New Mexico") -> "new-mexico".
export function stateSlug(stateName) {
  return (stateName || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // spaces and anything odd become one hyphen
    .replace(/^-+|-+$/g, ""); // no hyphen at either end
}

// Find which state a slug belongs to, out of the states we actually have.
// Returns the matching entry from `states` (whatever shape the caller uses),
// or undefined for a slug that isn't one of them, which the page turns into
// a 404. Going through the real list, rather than "un-slugging" the text,
// means a made-up slug like "atlantis" can never become a page.
export function findStateBySlug(slug, states, getName = (s) => s) {
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) return undefined;
  return (states || []).find((s) => stateSlug(getName(s)) === slug);
}
