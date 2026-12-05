// Should a crew's hiring contact carry the "per FS IHC directory, Sept 2026"
// credit line? Used by the map popup (components/CrewPopup.js) and the state
// pages (app/crews/[state]/page.js), so the two can't disagree.
//
// The answer is the crews table's `contact_from_fs_ihc` column: true for the
// 108 contacts that came from the Forest Service IHC directory
// (fs.usda.gov), false for everything else (Interior/DOI directory contacts,
// crew submissions, crews with no contact).
//
// WHY A COLUMN OF ITS OWN: it used to be worked out from `contact_source`,
// but that column also holds reviewers' notes ("WEAK: verify whether...")
// and fetching it meant every map visitor downloaded them. A plain yes/no
// says only what the page needs. Not the crew's `source` either: that says
// where the CREW came from, not the contact.
//
// Only an actual `true` counts; null, missing or anything else means no credit.

export function showsFsIhcCredit(crew) {
  return crew?.contact_from_fs_ihc === true;
}
