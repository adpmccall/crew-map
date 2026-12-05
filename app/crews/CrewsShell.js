// The frame shared by /crews and /crews/[state]. It is built from the home
// page's own pieces so the pages can't drift apart in look:
//   - Landing.module.css's `.page` (background, font, colors) and `.main`
//     (width and side padding),
//   - the shared nav (components/SiteNav.js) and footer (SiteFooter.js).
// crews.module.css only adds what these pages need beyond that, using the
// color variables `.page` defines (--accent, --ink, --muted, --line).
//
// A server component with no JavaScript of its own, so these pages work with
// scripts switched off.
//
// Not a route: Next.js only turns files named page.js into pages.

import landing from "../../components/Landing.module.css";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";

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
    <div className={landing.page}>
      <SiteNav />
      <main className={landing.main}>{children}</main>
      <SiteFooter />
    </div>
  );
}
