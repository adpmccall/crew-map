// Each state's geographic bounding box, for /map?state=<slug>: the map fits
// the WHOLE state into view, not just the area around its crews.
//
// Format: [south, west, north, east] in degrees (latitude, longitude). Values
// are the state's outer extent rounded to about 0.01 degree, which is far
// finer than the map can show at a whole-state zoom.
//
// Covers all 50 states, DC and Puerto Rico (a superset of the states that
// have crews today), so a state that gets its first crew later already works.
//
// Special cases:
//   ALASKA       the contiguous extent: the mainland, the Alaska Peninsula and
//                the southeast panhandle. The Aleutian chain is left out: it
//                runs past 180 degrees, and including it would shrink the
//                state to a sliver across the whole Pacific.
//   HAWAII       the eight main islands (Niihau to the Big Island), not the
//                tiny Northwestern Hawaiian Islands.
//   PUERTO RICO  the main island plus Vieques and Culebra.
//   MICHIGAN, WISCONSIN, ILLINOIS etc. include their Great Lakes waters, so
//                both peninsulas of Michigan fit.

import { stateSlug } from "./stateSlug.js";

export const STATE_BOUNDS = {
  ALABAMA: [30.14, -88.47, 35.01, -84.89],
  ALASKA: [54.4, -168.2, 71.45, -129.95],
  ARIZONA: [31.33, -114.82, 37.0, -109.04],
  ARKANSAS: [33.0, -94.62, 36.5, -89.64],
  CALIFORNIA: [32.53, -124.41, 42.01, -114.13],
  COLORADO: [36.99, -109.06, 41.0, -102.04],
  CONNECTICUT: [40.98, -73.73, 42.05, -71.79],
  DELAWARE: [38.45, -75.79, 39.84, -75.05],
  "DISTRICT OF COLUMBIA": [38.79, -77.12, 39.0, -76.91],
  FLORIDA: [24.4, -87.63, 31.0, -79.97],
  GEORGIA: [30.36, -85.61, 35.0, -80.84],
  HAWAII: [18.9, -160.3, 22.25, -154.8],
  IDAHO: [41.99, -117.24, 49.0, -111.04],
  ILLINOIS: [36.97, -91.51, 42.51, -87.02],
  INDIANA: [37.77, -88.1, 41.76, -84.78],
  IOWA: [40.38, -96.64, 43.5, -90.14],
  KANSAS: [36.99, -102.05, 40.0, -94.59],
  KENTUCKY: [36.5, -89.57, 39.15, -81.96],
  LOUISIANA: [28.93, -94.04, 33.02, -88.82],
  MAINE: [42.98, -71.08, 47.46, -66.95],
  MARYLAND: [37.91, -79.49, 39.72, -75.05],
  MASSACHUSETTS: [41.24, -73.51, 42.89, -69.93],
  MICHIGAN: [41.7, -90.42, 48.31, -82.41],
  MINNESOTA: [43.5, -97.24, 49.38, -89.49],
  MISSISSIPPI: [30.17, -91.66, 35.0, -88.1],
  MISSOURI: [35.99, -95.77, 40.61, -89.1],
  MONTANA: [44.36, -116.05, 49.0, -104.04],
  NEBRASKA: [40.0, -104.05, 43.0, -95.31],
  NEVADA: [35.0, -120.01, 42.0, -114.04],
  "NEW HAMPSHIRE": [42.7, -72.56, 45.31, -70.61],
  "NEW JERSEY": [38.93, -75.56, 41.36, -73.89],
  "NEW MEXICO": [31.33, -109.05, 37.0, -103.0],
  "NEW YORK": [40.5, -79.76, 45.02, -71.86],
  "NORTH CAROLINA": [33.84, -84.32, 36.59, -75.46],
  "NORTH DAKOTA": [45.94, -104.05, 49.0, -96.55],
  OHIO: [38.4, -84.82, 41.98, -80.52],
  OKLAHOMA: [33.62, -103.0, 37.0, -94.43],
  OREGON: [41.99, -124.57, 46.29, -116.46],
  PENNSYLVANIA: [39.72, -80.52, 42.27, -74.69],
  "PUERTO RICO": [17.88, -67.3, 18.53, -65.2],
  "RHODE ISLAND": [41.15, -71.86, 42.02, -71.12],
  "SOUTH CAROLINA": [32.03, -83.35, 35.22, -78.54],
  "SOUTH DAKOTA": [42.48, -104.06, 45.95, -96.44],
  TENNESSEE: [34.98, -90.31, 36.68, -81.65],
  TEXAS: [25.84, -106.65, 36.5, -93.51],
  UTAH: [37.0, -114.05, 42.0, -109.04],
  VERMONT: [42.73, -73.44, 45.02, -71.46],
  VIRGINIA: [36.54, -83.68, 39.47, -75.24],
  WASHINGTON: [45.54, -124.85, 49.0, -116.92],
  "WEST VIRGINIA": [37.2, -82.64, 40.64, -77.72],
  WISCONSIN: [42.49, -92.89, 47.31, -86.25],
  WYOMING: [40.99, -111.06, 45.01, -104.05],
};

// Slug ("new-mexico") -> Leaflet-style [[south, west], [north, east]], or null
// for an unknown slug, in which case the map keeps its normal view.
const BY_SLUG = Object.fromEntries(
  Object.entries(STATE_BOUNDS).map(([name, box]) => [stateSlug(name), box])
);

export function getStateBounds(slug) {
  const box = slug ? BY_SLUG[slug] : undefined;
  if (!box) return null;
  const [south, west, north, east] = box;
  return [
    [south, west],
    [north, east],
  ];
}
