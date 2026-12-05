// "/crews": every state or territory that has crews, each linking to its own
// page at /crews/[state] with a crew count.
//
// WHY THESE PAGES EXIST: the map draws crews in the visitor's browser, so a
// search engine reading the map's HTML never sees a single crew. These pages
// put the same crews in plain HTML text, one page per state, so a search like
// "hotshot crews in Montana" has something to find.
//
// Server-rendered only, no client JavaScript: they work with scripts off.

import Link from "next/link";
import CrewsShell, { JsonLd } from "./CrewsShell";
import styles from "./crews.module.css";
import { getCrewStates } from "../../lib/crewStates";

// Rebuilt at most once a day, like /map's state list (see lib/crewStates.js),
// so newly approved crews show up without a redeploy.
export const revalidate = 86400;

const SITE = "https://usfiremaps.com";
const title = "Wildland Fire Crews by State · US Fire Maps";

// The description needs the live totals, so it's built when the page is.
export async function generateMetadata() {
  const states = (await getCrewStates()) || [];
  const total = states.reduce((sum, s) => sum + s.count, 0);
  const description = states.length
    ? `${total} wildland fire crews in ${states.length} states and territories, listed by state ` +
      "with agency, town, crew type and housing. Free map and list."
    : "Wildland fire crews listed by state, with agency, town, crew type and housing. Free map and list.";
  return {
    title,
    description,
    alternates: { canonical: "/crews" },
    openGraph: { title, description, url: "/crews", siteName: "US Fire Maps", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

// Home > Crews, for search results' breadcrumb trail.
const breadcrumbs = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: "Crews by state", item: SITE + "/crews" },
  ],
};

export default async function CrewsIndexPage() {
  const states = await getCrewStates();
  const total = (states || []).reduce((sum, s) => sum + s.count, 0);

  return (
    <CrewsShell>
      <JsonLd data={breadcrumbs} />
      <h1>Wildland fire crews by state</h1>

      {states && states.length > 0 ? (
        <>
          <p className={styles.lede}>
            {total} crews in {states.length} states and territories, updated daily. Pick a state to see
            its crews as a list.
          </p>
          <ul className={styles.stateList}>
            {states.map((s) => (
              <li key={s.slug}>
                <Link href={`/crews/${s.slug}`}>{s.name}</Link>{" "}
                <span className={styles.count}>({s.count})</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        // The query failed. Rare, and the next daily rebuild retries it.
        <p className={styles.lede}>The state list couldn&apos;t load right now. The map has every crew.</p>
      )}

      <p className={styles.go}>
        <Link href="/map">See every crew on the map →</Link>
      </p>
    </CrewsShell>
  );
}
