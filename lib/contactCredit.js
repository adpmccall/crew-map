// Should a crew's hiring contact carry the "per FS IHC directory, Sept 2026"
// credit line? Used by the map popup (components/CrewPopup.js) and the state
// pages (app/crews/[state]/page.js), so the two can't disagree.
//
// WHY contact_source AND NOT source: `source` says where the CREW record came
// from (usfs_official, handcrew_atlas, user_submitted, ...). It doesn't say
// where the CONTACT came from: plenty of handcrew_atlas crews have contacts
// from the Forest Service IHC directory, and others have contacts from the
// Interior (DOI) directory. `contact_source` records the contact's own origin,
// and every Forest Service IHC directory contact starts with the same text:
//   "fs.usda.gov IHC directory (North Ops), 2026-09-19"
// Anything else (DOI directory, a crew submission, blank) gets no credit line.

export const FS_IHC_DIRECTORY_PREFIX = "fs.usda.gov IHC directory";

export function showsFsIhcCredit(crew) {
  const origin = (crew?.contact_source || "").trim();
  return origin.startsWith(FS_IHC_DIRECTORY_PREFIX);
}
