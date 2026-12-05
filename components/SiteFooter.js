// A plain footer with links to the site's main pages, shared by the home page
// and the /crews pages. It exists mainly so "Crews by state" (/crews) has a
// place: it didn't fit in the top nav at phone width (see SiteNav.js).
//
// Like SiteNav, it uses Landing.module.css and must sit inside that
// stylesheet's `.page` element. No hooks, so it works in server components.

import Link from "next/link";
import styles from "./Landing.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <nav className={styles.footerLinks} aria-label="Site pages">
        <Link href="/map">Map</Link>
        <Link href="/crews">Crews by state</Link>
        <Link href="/map?hiring=1">Jobs</Link>
        <Link href="/hikes">Hikes</Link>
        <Link href="/pay">Pay calculator</Link>
        <Link href="/faq">FAQ</Link>
      </nav>
    </footer>
  );
}
