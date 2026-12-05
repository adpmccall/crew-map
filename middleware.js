// Middleware: a small function Next.js runs BEFORE it looks up a page. It's
// built into Next.js (no extra package or service), and the `config` at the
// bottom limits it to /crews/... addresses, so nothing else on the site goes
// through it.
//
// WHY IT EXISTS: the state pages are saved as files named after the address
// (/crews/arizona -> arizona.html). On a disk that ignores letter case (the
// default on macOS), a request for /crews/ARIZONA found arizona.html, served
// it with a 200, and then saved its own "not found" result over it, which
// broke the real /crews/arizona page. Real state addresses are always
// lowercase letters, digits and hyphens (lib/stateSlug.js), so anything else
// is answered with a 404 here, before the page cache is ever touched.
//
// Lowercase addresses that aren't a state (/crews/atlantis) still reach the
// page, which returns a 404 itself; they can't collide with a real state.

import { NextResponse } from "next/server";

const VALID_SLUG = /^[a-z0-9-]+$/;

export function middleware(request) {
  // "/crews/New-Mexico" -> ["crews", "New-Mexico"]
  const parts = request.nextUrl.pathname.split("/").filter(Boolean);

  // /crews itself, and anything deeper than /crews/<state> (which has no
  // page and 404s on its own), are left alone.
  if (parts.length !== 2) return NextResponse.next();

  let slug;
  try {
    slug = decodeURIComponent(parts[1]);
  } catch {
    slug = ""; // malformed %-encoding: treat as invalid
  }
  if (VALID_SLUG.test(slug)) return NextResponse.next();

  // Show the site's normal "Page not found" page with a real 404 status.
  // Rewriting to an address no route matches makes Next.js render
  // app/not-found.js, without creating a cached state page.
  return NextResponse.rewrite(new URL("/crews-not-found", request.url), { status: 404 });
}

export const config = {
  matcher: "/crews/:path*",
};
