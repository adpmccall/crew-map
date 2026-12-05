// The states that have crews, with a crew count for each, for the text
// section under the map on /map (see app/map/page.js) and the per-state crew
// pages under /crews (see app/crews/). Also the crews for one state page.
//
// WHY THIS EXISTS: the map loads its crews in the visitor's browser, so the
// HTML the server sends for /map had no crew information in it at all.
// Search engines read that HTML. This gives them a plain list of states.
//
// HOW OFTEN IT RUNS: NOT on every visit. app/map/page.js sets
// `revalidate = 86400`, so Next.js builds the page once, serves that saved
// copy to everyone, and rebuilds it in the background at most once a day.
// That's one small query a day, and the map loads exactly as fast as before.
//
// The /crews pages and sitemap.xml use the same once-a-day setting.
//
// getCrewStates() only reads the `state` column, with the same public
// read-only key the map uses.

import { supabase } from "./supabaseClient";
import { titleCase, crewDisplayName } from "./formatting";
import { agencyOrder } from "./agencies";
import { stateSlug } from "./stateSlug";

// Supabase returns at most 1,000 rows per request, so read in pages of 1,000
// until a short page says we've reached the end. (Today one page is enough;
// this keeps the list right as the table grows past that.)
const PAGE = 1000;

// Returns [{ key: "NEW MEXICO", name: "New Mexico", slug: "new-mexico",
// count: 46 }, ...] sorted by name, or null if the query fails (the page then
// shows the intro without the list, rather than failing to build).
//
// `key` is the value as stored (uppercase), `name` is for display, and `slug`
// is the /crews/[state] address.
export async function getCrewStates() {
  const counts = new Map(); // "CALIFORNIA" -> { key, name, slug, count }
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("crews")
      .select("state")
      // The map's own rule: it draws every crew that has coordinates. Every
      // crew has them today (the columns are NOT NULL), but saying so here
      // keeps these counts equal to what the map shows if that ever changes.
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("getCrewStates: could not load states", error.message);
      return null;
    }
    for (const row of data) {
      const raw = (row.state || "").trim();
      if (!raw) continue; // a crew with no state isn't a state
      // Group by the uppercased name so "COLORADO" and "Colorado" count as one.
      const key = raw.toUpperCase();
      const entry = counts.get(key) || {
        key,
        name: titleCase(key),
        slug: stateSlug(key),
        count: 0,
      };
      entry.count += 1;
      counts.set(key, entry);
    }
    if (data.length < PAGE) break;
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// Only the columns a state page actually shows. `district` and `forest` are
// here solely so crewDisplayName() can name the ~300 older crews that have no
// crew_name, the same way the map popup does, and `contact_source` solely to
// decide whether the contact's "per FS IHC directory" credit applies
// (lib/contactCredit.js). It is read here on the server and never printed,
// so it doesn't reach the page. `photo_url` is shown only when it passes
// the logo rule (lib/crewLogo.js). Never `notes`, never anything from
// crew_submissions.
const STATE_PAGE_COLUMNS =
  "crew_name, district, forest, agency, town, resource, housing, website, " +
  "contact_name, contact_role, contact_phone, contact_email, contact_source, " +
  "instagram_url, facebook_url, photo_url";

// The crews in one state, for /crews/[state], sorted by agency (in the same
// order the map's agency filter uses) and then by name. `stateKey` is the
// stored uppercase name from getCrewStates(). Returns null if the query fails.
export async function getStateCrews(stateKey) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("crews")
      .select(STATE_PAGE_COLUMNS)
      // ilike with no wildcards is a case-insensitive "equals", matching the
      // way getCrewStates() groups "COLORADO" and "Colorado" together.
      .ilike("state", stateKey)
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("getStateCrews: could not load crews", error.message);
      return null;
    }
    rows.push(...data);
    if (data.length < PAGE) break;
  }

  return rows
    .map((crew) => ({ ...crew, display: crewDisplayName(crew) }))
    .sort(
      (a, b) =>
        agencyOrder(a.agency) - agencyOrder(b.agency) ||
        a.display.name.localeCompare(b.display.name, "en", { sensitivity: "base" })
    );
}
