// Which crew images are shown as LOGOS on the /crews/[state] pages (a 120px
// box on the right of the crew's card, 88px on phones). ONE place for the
// rule, so it's easy to change.
//
// WHAT WE HAVE (audit, December 2026): 114 crews have a `photo_url`, all from
// the Handcrew Atlas, re-hosted to our own Supabase Storage bucket
// `crew-photos` by photo_rehost.py. Every one is a crew patch or logo.
//
// THE RULE: every crew image in our own `crew-photos` bucket is shown,
// whatever its shape. The box is big enough that a wide logo (a banner-style
// patch) still reads clearly when scaled to fit with object-fit: contain.
// (Until December 2026 the box was 48px and only roughly square images were
// used; the 14 wide ones were left out.)
//
// WHY SIZES ARE STILL NEEDED: the <img> gets its real width and height so the
// browser can reserve the right shape before the file loads. The database
// doesn't store sizes, so they live in lib/crewLogoSizes.json, made by
// crew_logo_sizes.py. A crew whose image isn't in that file shows no logo.
// Re-run the script after importing new images.

// Only images in our own Storage bucket are ever used, never a third-party
// host (hotlinking is fragile and some hosts block it outright).
export const LOGO_BUCKET_PATH = "/storage/v1/object/public/crew-photos/";

// Is this a real image size (positive width and height, in pixels)?
export function isUsableSize(width, height) {
  return Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;
}

// Is this URL a file in our own `crew-photos` bucket? `supabaseUrl` is the
// project address (NEXT_PUBLIC_SUPABASE_URL), passed in so tests can use any.
export function isOwnStorageUrl(url, supabaseUrl) {
  if (typeof url !== "string" || typeof supabaseUrl !== "string" || !supabaseUrl) return false;
  const prefix = supabaseUrl.replace(/\/+$/, "") + LOGO_BUCKET_PATH;
  return url.startsWith(prefix) && url.length > prefix.length && !url.includes("..");
}

// The logo to show for a crew, or null. `sizes` maps photo_url -> [w, h].
export function crewLogo(crew, sizes, supabaseUrl) {
  const url = (crew?.photo_url || "").trim();
  if (!isOwnStorageUrl(url, supabaseUrl)) return null;
  const size = sizes?.[url];
  if (!size || !isUsableSize(size[0], size[1])) return null;
  return { src: url, width: size[0], height: size[1] };
}
