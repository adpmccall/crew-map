// The site's top nav (logo dot, name, links), shared by the home page
// (components/Landing.js) and the /crews pages (app/crews/CrewsShell.js).
//
// ONE component so the two can't drift apart. It uses the home page's own
// stylesheet (Landing.module.css), so it must sit inside an element with that
// stylesheet's `.page` class, which defines the colors it uses.
//
// "Crews" (/crews) is NOT in this nav: with five links the site name wrapped
// onto two lines at phone width (390 px). It's in SiteFooter.js instead.
//
// No "use client" and no hooks: it renders the same on the server and in the
// browser, so the server-rendered /crews pages can use it too.

import Link from "next/link";
import styles from "./Landing.module.css";

// `aboutHref`: on the home page the About section is on the same page
// ("#about"); everywhere else it's "/#about".
export default function SiteNav({ aboutHref = "/#about" }) {
  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.brand}>
        <span className={styles.brandDot} aria-hidden="true" />
        US Fire Maps
      </Link>
      <div className={styles.navLinks}>
        <Link href="/map">Map</Link>
        <Link href="/map?hiring=1">Jobs</Link>
        <Link href="/hikes">Hikes</Link>
        <a href={aboutHref}>About</a>
      </div>
    </nav>
  );
}
