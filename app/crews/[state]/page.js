// "/crews/[state]", e.g. /crews/new-mexico: every crew in one state as plain
// text. See app/crews/page.js for why these pages exist.
//
// [state] in the folder name makes this ONE file serve every state. Next.js
// builds a static page per state at deploy time (generateStaticParams below)
// and rebuilds each at most once a day, so newly approved crews appear without
// a redeploy. A state that gets its first crew after a deploy is built the
// first time someone visits it.

import Link from "next/link";
import { notFound } from "next/navigation";
import CrewsShell, { JsonLd } from "../CrewsShell";
import styles from "../crews.module.css";
import landing from "../../../components/Landing.module.css";
import { getCrewStates, getStateCrews } from "../../../lib/crewStates";
import { findStateBySlug } from "../../../lib/stateSlug";
import { stateIntro, stateDescription } from "../../../lib/statePageText";
import { agencyLabel } from "../../../lib/agencies";
import { titleCase, withProtocol } from "../../../lib/formatting";
import { showsFsIhcCredit } from "../../../lib/contactCredit";
import { crewLogo } from "../../../lib/crewLogo";
// Pixel sizes of the crew images, made by crew_logo_sizes.py. Read here on
// the server at build time; it never ships to the browser.
import logoSizes from "../../../lib/crewLogoSizes.json";

export const revalidate = 86400;

const SITE = "https://usfiremaps.com";

// One page per state that has crews, built at deploy time.
export async function generateStaticParams() {
  const states = (await getCrewStates()) || [];
  return states.map((s) => ({ state: s.slug }));
}

// Look the slug up in the real state list. Anything else ("atlantis", a typo,
// a state with no crews) is a 404.
async function loadState(slug) {
  const states = await getCrewStates();
  const state = findStateBySlug(slug, states || [], (s) => s.key);
  if (!state) return null;
  const crews = await getStateCrews(state.key);
  if (!crews || crews.length === 0) return null;
  return { state, crews };
}

export async function generateMetadata({ params }) {
  const found = await loadState(params.state);
  if (!found) return {};
  const { state, crews } = found;
  const title = `Wildland Fire Crews in ${state.name} · US Fire Maps`;
  const description = stateDescription(state.name, crews);
  const url = `/crews/${state.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "US Fire Maps", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

// Same rule as the map popup (CrewPopup.js): housing shows only when it's a
// definite yes or no. Blank means unknown, and here that shows nothing.
function housingText(housing) {
  const h = (housing || "").trim().toUpperCase();
  if (h === "YES") return "Yes";
  if (h === "NO") return "No";
  return "";
}

// Same as CrewPopup.js: a tel: link keeps only digits (and a leading +).
function telHref(phone) {
  const raw = (phone || "").trim();
  const plus = raw.startsWith("+") ? "+" : "";
  return `tel:${plus}${raw.replace(/[^0-9]/g, "")}`;
}

function CrewItem({ crew }) {
  const { name, known } = crew.display;
  const town = titleCase(crew.town);
  const types = (crew.resource || "").trim();
  const housing = housingText(crew.housing);
  const website = (crew.website || "").trim();
  // Same handling as the popup: trimmed, shown only when set, linked through
  // withProtocol() so a value without "https://" still opens the right site.
  const instagram = (crew.instagram_url || "").trim();
  const facebook = (crew.facebook_url || "").trim();
  const phone = (crew.contact_phone || "").trim();
  const email = (crew.contact_email || "").trim();
  // The crew's image from our own Storage, shown as a logo on the right of
  // the card. The rule is in lib/crewLogo.js. No image: no logo column.
  const logo = crewLogo(crew, logoSizes, process.env.NEXT_PUBLIC_SUPABASE_URL);

  return (
    // With a logo the card becomes two columns: all the text on the left,
    // the logo on the right. Without one it stays a single full-width
    // column, exactly as before (the text wrapper adds no styling of its own).
    <li className={logo ? `${styles.crew} ${styles.withLogo}` : styles.crew}>
      <div className={styles.crewText}>
        <h3>{name}</h3>
        {/* The popup's note for crews named after their base, minus its dash. */}
        {!known && <p className={styles.noname}>Crew name not on file, showing the base</p>}

        <dl className={styles.facts}>
          <dt>Agency</dt>
          <dd>{agencyLabel(crew.agency)}</dd>

          {town && (
            <>
              <dt>Town</dt>
              <dd>{town}</dd>
            </>
          )}

          {types && (
            <>
              <dt>Crew type</dt>
              <dd>{types}</dd>
            </>
          )}

          {housing && (
            <>
              <dt>Housing</dt>
              <dd>{housing}</dd>
            </>
          )}

          {/* Hiring contact: mirrors CrewPopup.js exactly. Shown only when the
              crew has a contact_name; phone and email each only when set. The
              directory credit shows only for contacts that came from the
              Forest Service IHC directory (lib/contactCredit.js). */}
          {crew.contact_name && (
            <>
              <dt>Contact</dt>
              <dd>
                {[crew.contact_name, crew.contact_role]
                  .map((v) => (v || "").trim())
                  .filter(Boolean)
                  .join(", ")}
                {showsFsIhcCredit(crew) && (
                  <span className={styles.source}>per FS IHC directory, Sept 2026</span>
                )}
              </dd>

              {phone && (
                <>
                  <dt>Phone</dt>
                  <dd>
                    <a href={telHref(phone)}>{phone}</a>
                  </dd>
                </>
              )}

              {email && (
                <>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${email}`}>{email}</a>
                  </dd>
                </>
              )}
            </>
          )}

          {website && (
            <>
              <dt>Website</dt>
              <dd>
                <a href={withProtocol(website)} target="_blank" rel="noopener noreferrer">
                  {website}
                </a>
              </dd>
            </>
          )}

          {instagram && (
            <>
              <dt>Instagram</dt>
              <dd>
                <a href={withProtocol(instagram)} target="_blank" rel="noopener noreferrer">
                  {instagram}
                </a>
              </dd>
            </>
          )}

          {facebook && (
            <>
              <dt>Facebook</dt>
              <dd>
                <a href={withProtocol(facebook)} target="_blank" rel="noopener noreferrer">
                  {facebook}
                </a>
              </dd>
            </>
          )}
        </dl>
      </div>

      {logo && (
        // logoCol centers the logo against the card, but caps how far down
        // it can sit, so on a very tall card it stays near the top.
        <span className={styles.logoCol}>
          <span className={styles.logoBox}>
            <img
              src={logo.src}
              width={logo.width}
              height={logo.height}
              alt={`${name} logo`}
              loading="lazy"
              decoding="async"
            />
          </span>
        </span>
      )}
    </li>
  );
}

export default async function StateCrewsPage({ params }) {
  const found = await loadState(params.state);
  if (!found) notFound();
  const { state, crews } = found;

  // Group the (already agency-then-name sorted) crews under one heading per
  // agency, keeping that order.
  const groups = [];
  for (const crew of crews) {
    const label = agencyLabel(crew.agency);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.crews.push(crew);
    else groups.push({ label, crews: [crew] });
  }

  // Home > Crews > State, for search results' breadcrumb trail.
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Crews by state", item: SITE + "/crews" },
      { "@type": "ListItem", position: 3, name: state.name, item: `${SITE}/crews/${state.slug}` },
    ],
  };

  // Same switch as every other way into the submission form (see Landing.js).
  const submissionsOn = process.env.NEXT_PUBLIC_SUBMISSIONS_ENABLED === "true";
  // A state with a single agency has nothing to choose between, so its one
  // row starts open.
  const openByDefault = groups.length === 1;

  return (
    <CrewsShell>
      <JsonLd data={breadcrumbs} />

      <div className={styles.intro}>
        <p className={styles.back}>
          <Link href="/crews">← Back to all states</Link>
        </p>
        <h1 className={landing.title}>Wildland fire crews in {state.name}</h1>
        <p className={landing.lede}>{stateIntro(state.name, crews)}</p>
        {/* ?state= makes the map open zoomed to this state's crews
            (see lib/mapStateParam.js and CrewMap.js). */}
        <Link className={landing.cta} href={`/map?state=${state.slug}`}>
          See them on the map →
        </Link>
      </div>

      {/* One collapsible row per agency. Native <details>/<summary>: it opens
          and closes without any JavaScript, works from the keyboard, and the
          crews inside are in the page's HTML even while it's closed, which
          is what search engines read. */}
      <div className={landing.rows}>
        {groups.map((g) => (
          <details key={g.label} className={styles.agency} open={openByDefault}>
            <summary>
              <h2 className={`${landing.rowTitle} ${styles.agencyName}`}>{g.label}</h2>
              <span className={styles.count}>
                {g.crews.length} {g.crews.length === 1 ? "crew" : "crews"}
              </span>
              <span className={styles.chevron} aria-hidden="true" />
            </summary>
            <ul className={styles.crews}>
              {g.crews.map((crew, i) => (
                <CrewItem key={`${crew.display.name}-${i}`} crew={crew} />
              ))}
            </ul>
          </details>
        ))}
      </div>

      {submissionsOn && (
        <div className={`${styles.actions} ${styles.after}`}>
          {/* ?state= pre-selects this state in the form (SubmitForm.js). */}
          <Link className={styles.secondary} href={`/submit?state=${state.slug}`}>
            Know a crew we missed in {state.name}? Add it
          </Link>
        </div>
      )}
    </CrewsShell>
  );
}
