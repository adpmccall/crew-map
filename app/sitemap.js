// The sitemap, served at https://usfiremaps.com/sitemap.xml.
//
// A sitemap is a plain list of the site's pages for search engines. Next.js
// turns this file into the XML automatically. Submit the URL once in Google
// Search Console (and Bing Webmaster Tools) so they find every page.
//
// The main public pages, plus /crews and one /crews/[state] page per state
// that has crews. Not /submit-hike, which you reach from a hike on the map,
// and not individual crews (they're pins, not pages).
// Add a line here when a new top-level page goes live.

import { getCrewStates } from "../lib/crewStates";

// The state list comes from the same once-a-day query as /map and /crews, so
// a state's page joins the sitemap within a day of its first crew.
export const revalidate = 86400;

const SITE = "https://usfiremaps.com";

const PATHS = ["/", "/map", "/hikes", "/submit", "/faq", "/pay", "/crews"];

export default async function sitemap() {
  // If the query fails, still publish the main pages rather than nothing.
  const states = (await getCrewStates()) || [];
  return [
    ...PATHS.map((path) => ({ url: SITE + path })),
    ...states.map((s) => ({ url: `${SITE}/crews/${s.slug}` })),
  ];
}
