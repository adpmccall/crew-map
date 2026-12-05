// Tests for lib/contactCredit.js. Run with:  npm test
//
// The contact_source strings below are real values from the crews table
// (December 2026).

import { test } from "node:test";
import assert from "node:assert/strict";
import { showsFsIhcCredit } from "./contactCredit.js";

test("Forest Service IHC directory contacts get the credit, whatever the crew's source", () => {
  for (const [source, contact_source] of [
    ["usfs_official", "fs.usda.gov IHC directory (North Ops), 2026-09-19"],
    ["handcrew_atlas", "fs.usda.gov IHC directory (Southern), 2026-09-19"],
    ["handcrew_atlas", "fs.usda.gov IHC directory (Alaska), 2026-09-19"],
    ["usfs_official", "  fs.usda.gov IHC directory (Rocky Mountain), 2026-09-19  "],
  ]) {
    assert.equal(showsFsIhcCredit({ source, contact_source }), true, contact_source);
  }
});

test("every other contact origin gets no credit", () => {
  for (const [source, contact_source] of [
    ["doi_directory", "firejobs.doi.gov"],
    ["doi_directory", "firejobs.doi.gov / BLM job posting"],
    ["handcrew_atlas", "per DOI firejobs.gov directory, Sept 2026"],
    ["user_submitted", "per crew submission, Nov 2026"],
    ["user_submitted", "per DOI firejobs.gov directory, Sept 2026"],
    // A user-submitted crew can never borrow the credit through its source.
    ["user_submitted", null],
    ["usfs_official", null],
    ["usfs_official", ""],
    ["handcrew_atlas", undefined],
  ]) {
    assert.equal(showsFsIhcCredit({ source, contact_source }), false, `${source} / ${contact_source}`);
  }
  assert.equal(showsFsIhcCredit(null), false);
  assert.equal(showsFsIhcCredit(undefined), false);
});
