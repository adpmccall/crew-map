// The sentences on the /crews/[state] pages, built ONLY from the crews listed
// on that page. Nothing here is written by hand per state, so nothing can
// claim a crew type or agency the state doesn't actually have.

import { agencyLabel, agencyOrder } from "./agencies";
import { SUBMIT_CREW_TYPES } from "./submissionOptions";

// Search snippets get cut off around 155 characters.
const MAX_DESCRIPTION = 155;

// "1 crew", "46 crews".
export function crewCount(n) {
  return `${n} wildland fire ${n === 1 ? "crew" : "crews"}`;
}

// "A", "A and B", "A, B and C".
function joinList(items) {
  if (items.length <= 2) return items.join(" and ");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

// The crew types present in this list, most common first. Uses the same
// curated labels as the map's crew-type filter (SUBMIT_CREW_TYPES holds the
// same 14), matched the same loose way: case-insensitive "contains" against
// the messy `resource` text.
export function typesPresent(crews) {
  return SUBMIT_CREW_TYPES.map((label, i) => {
    const needle = label.toLowerCase();
    const count = crews.filter((c) => (c.resource || "").toLowerCase().includes(needle)).length;
    return { label, count, i };
  })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count || a.i - b.i)
    .map((t) => t.label);
}

// The agencies present, in the map filter's order, as the map labels them.
// "Unknown" is left out of the sentence: it's a gap in our data, not an
// agency. Those crews still appear in the list under "Unknown".
export function agenciesPresent(crews) {
  const values = [...new Set(crews.map((c) => c.agency).filter((a) => a && a !== "unknown"))];
  return values.sort((a, b) => agencyOrder(a) - agencyOrder(b)).map(agencyLabel);
}

// "46 wildland fire crews in New Mexico. Agencies: Forest Service (USFS),
// BLM, State. Crew types include Engine, Hotshot Crew and Helitack."
export function stateIntro(stateName, crews) {
  const agencies = agenciesPresent(crews);
  const types = typesPresent(crews);
  let text = `${crewCount(crews.length)} in ${stateName}.`;
  if (agencies.length) text += ` Agencies: ${agencies.join(", ")}.`;
  if (types.length) text += ` Crew types include ${joinList(types)}.`;
  return text;
}

// The search-result description, kept under MAX_DESCRIPTION. Crew types are
// added most common first for as long as they fit; if none fit (or none are
// known), the types part is dropped rather than cut mid-word.
export function stateDescription(stateName, crews) {
  const start = `${crewCount(crews.length)} in ${stateName}`;
  const end = ", with agency, town, housing and website where known. Free map and list.";
  const types = typesPresent(crews);
  let best = start + end;
  for (let n = 1; n <= types.length; n++) {
    const candidate = `${start}: ${types.slice(0, n).join(", ")}${end}`;
    if (candidate.length > MAX_DESCRIPTION) break;
    best = candidate;
  }
  return best;
}
