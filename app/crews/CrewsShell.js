// The frame shared by /crews and /crews/[state]: the same fonts and warm
// palette as /faq and /pay, plus the site header (name + the home page's nav
// links). A server component with no JavaScript of its own, so these pages
// work with scripts switched off.
//
// Not a route: Next.js only turns files named page.js into pages.

import Link from "next/link";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import styles from "./crews.module.css";

// Same fonts as app/faq/page.js. next/font downloads them at build time and
// serves them from our own domain.
const headFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head" });
const bodyFont = Figtree({ subsets: ["latin"], variable: "--font-body" });

// Escaping "<" stops any text from closing the <script> tag early
// (same as the other pages' JSON-LD).
export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default function CrewsShell({ children }) {
  return (
    <div className={`${styles.page} ${headFont.variable} ${bodyFont.variable}`}>
      <header className={styles.siteHeader}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandDot} aria-hidden="true" />
          US Fire Maps
        </Link>
        {/* The same four links as the home page's nav (components/Landing.js). */}
        <nav className={styles.siteNav} aria-label="Site">
          <Link href="/map">Map</Link>
          <Link href="/map?hiring=1">Jobs</Link>
          <Link href="/hikes">Hikes</Link>
          <Link href="/#about">About</Link>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
