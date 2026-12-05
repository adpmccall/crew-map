// Tests for lib/contactCredit.js. Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { showsFsIhcCredit } from "./contactCredit.js";

test("contacts flagged as from the FS IHC directory get the credit, whatever the crew's source", () => {
  for (const source of ["usfs_official", "handcrew_atlas"]) {
    assert.equal(showsFsIhcCredit({ source, contact_name: "A Person", contact_from_fs_ihc: true }), true, source);
  }
});

test("every other contact gets no credit", () => {
  for (const crew of [
    { source: "doi_directory", contact_from_fs_ihc: false },
    { source: "handcrew_atlas", contact_from_fs_ihc: false }, // a DOI-directory contact
    { source: "user_submitted", contact_from_fs_ihc: false },
    // Only a real `true` counts: a missing, null or truthy-but-not-true value
    // must never show the credit.
    { source: "usfs_official", contact_from_fs_ihc: null },
    { source: "usfs_official" },
    { source: "usfs_official", contact_from_fs_ihc: "true" },
    { source: "usfs_official", contact_from_fs_ihc: 1 },
    // The old text column alone no longer decides anything.
    { source: "usfs_official", contact_source: "fs.usda.gov IHC directory (North Ops), 2026-09-19" },
  ]) {
    assert.equal(showsFsIhcCredit(crew), false, JSON.stringify(crew));
  }
  assert.equal(showsFsIhcCredit(null), false);
  assert.equal(showsFsIhcCredit(undefined), false);
});
