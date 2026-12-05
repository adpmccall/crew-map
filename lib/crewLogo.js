// Which crew images count as LOGOS, shown small beside the crew's name on the
// /crews/[state] pages. ONE place for the rule, so it's easy to change.
//
// WHAT WE HAVE (audit, December 2026): 114 crews have a `photo_url`, all from
// the Handcrew Atlas, re-hosted to our own Supabase Storage bucket
// `crew-photos` by photo_rehost.py. Almost all are crew patches and logos.
//
// THE RULE: roughly square (width / height between LOGO_MIN_ASPECT and
// LOGO_MAX_ASPECT) and no bigger than LOGO_MAX_LONG_EDGE pixels on its long
// side. A wide image (a banner-style logo, or a photo) would shrink to a thin
// strip in a 48px square, so it isn't used.
//
// Pixel size barely matters today: photo_rehost.py shrank every image to at
// most 900px, so all 114 pass the size check and the aspect ratio does the
// work. The size limit is here so a large photo added later isn't mistaken
// for a logo just because it happens to be square.
//
// WHERE THE SIZES COME FROM: the database doesn't store image sizes, so they
// live in lib/crewLogoSizes.json, made by crew_logo_sizes.py. A crew whose
// image isn't in that file simply shows no logo. Re-run the script after
// importing new images.

export const LOGO_MIN_ASPECT = 0.8;
export const LOGO_MAX_ASPECT = 1.25;
export const LOGO_MAX_LONG_EDGE = 900;

// Only images in our own Storage bucket are ever used, never a third-party
// host (hotlinking is fragile and some hosts block it outright).
export const LOGO_BUCKET_PATH = "/storage/v1/object/public/crew-photos/";

// Is an image of this size a logo? Sizes in pixels.
export function isLogoSize(width, height) {
  if (!(width > 0) || !(height > 0)) return false;
  const aspect = width / height;
  return (
    aspect >= LOGO_MIN_ASPECT &&
    aspect <= LOGO_MAX_ASPECT &&
    Math.max(width, height) <= LOGO_MAX_LONG_EDGE
  );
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
  if (!size || !isLogoSize(size[0], size[1])) return null;
  return { src: url, width: size[0], height: size[1] };
}
