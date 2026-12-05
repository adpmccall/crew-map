"""crew_logo_sizes.py: record the pixel size of every crew image, for logos.

WHY THIS EXISTS
---------------
The state pages show each crew's image as a logo on its card (the rule is in
lib/crewLogo.js). The page gives every <img> its real width and height so
the browser can reserve the right shape before the file loads, and the
database doesn't store those sizes. This script measures every crew image
once and writes the sizes to lib/crewLogoSizes.json, which the site reads
when it builds the pages.

Re-run it whenever crews get new images (for example after an Atlas re-import
or photo_rehost.py), then commit the updated JSON. A crew whose image isn't in
the file just shows no logo, so forgetting to re-run never breaks anything.

WHAT IT DOES
------------
  1. Reads id + photo_url for every crew that has one, with the PUBLIC
     (anon) key, the same read-only access the map uses. Nothing is written
     to the database.
  2. Skips any URL that isn't in our own Storage bucket `crew-photos`.
  3. Downloads each image and reads its width and height with Pillow.
  4. Writes {photo_url: [width, height]} to lib/crewLogoSizes.json.

NEEDS
-----
Python 3 with `requests` and Pillow (`pip install requests Pillow`), the
same as the other scripts here, plus the two public values from
.env.local in the environment:

    export NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
    export NEXT_PUBLIC_SUPABASE_ANON_KEY="the-public-anon-key"
    python3 crew_logo_sizes.py
"""

import io
import json
import os
import sys

# requests, like atlas_import.py and photo_rehost.py: it brings its own
# HTTPS certificates, which the python.org installer on a Mac may not have.
import requests
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib", "crewLogoSizes.json")
BUCKET_PATH = "/storage/v1/object/public/crew-photos/"  # same as lib/crewLogo.js


def get(url, headers=None):
    resp = requests.get(url, headers=headers or {}, timeout=30)
    resp.raise_for_status()
    return resp.content


def main():
    base = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    if not base or not key:
        sys.exit("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY first (see the top of this file).")

    rows = json.loads(get(
        f"{base}/rest/v1/crews?select=id,photo_url&photo_url=not.is.null&order=id",
        {"apikey": key, "Authorization": f"Bearer {key}"},
    ))
    prefix = base + BUCKET_PATH

    sizes, skipped = {}, []
    for row in rows:
        url = (row["photo_url"] or "").strip()
        if not url.startswith(prefix):
            skipped.append((row["id"], "not in our crew-photos bucket"))
            continue
        try:
            width, height = Image.open(io.BytesIO(get(url))).size
        except Exception as exc:  # a broken or missing file: leave it out
            skipped.append((row["id"], f"could not read: {exc}"))
            continue
        sizes[url] = [width, height]

    # One image per line, sorted, so the file's diff stays small and readable
    # between runs. Still ordinary JSON.
    lines = [f"  {json.dumps(url)}: [{w}, {h}]" for url, (w, h) in sorted(sizes.items())]
    with open(OUT, "w") as f:
        f.write("{\n" + ",\n".join(lines) + "\n}\n")

    print(f"{len(sizes)} image sizes written to {OUT}")
    for crew_id, why in skipped:
        print(f"  skipped crew {crew_id}: {why}")


if __name__ == "__main__":
    main()
