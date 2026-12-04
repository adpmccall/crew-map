// The Hotshot Crew Hikes map, now at "/hikes" — its own page, separate from
// the main crew map at "/map". See components/HikesMap.js for why.

import dynamic from "next/dynamic";
import Link from "next/link";

// Same reason as app/map/page.js: Leaflet needs the browser's `window`,
// which doesn't exist while Next.js renders on the server.
const HikesMap = dynamic(() => import("../../components/HikesMap"), {
  ssr: false,
  loading: () => <p style={{ padding: 16 }}>Loading hikes…</p>,
});

export const metadata = {
  title: "Hotshot Crew Hikes · US Fire Maps",
  description:
    "Physical training hikes used by hotshot crews, on a map with GPS tracks, distance and elevation gain where available.",
  alternates: { canonical: "/hikes" },
};

export default function HikesPage() {
  return (
    // The title bar is rendered HERE, on the server, rather than inside
    // HikesMap: the map only renders in the browser, so a heading inside it
    // was missing from the page's HTML and search engines saw no heading at
    // all. It's placed after the map so it sits on top of it, in the same
    // top-left corner as before (see .hikes-topbar in globals.css).
    <div className="hikes-page">
      <HikesMap />
      <div className="hikes-topbar">
        <Link href="/" className="hikes-back-link">
          ← US Fire Maps
        </Link>
        <h1 className="hikes-title">Hotshot crew PT hikes</h1>
      </div>
    </div>
  );
}
