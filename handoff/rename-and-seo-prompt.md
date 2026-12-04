# Rename to "US Fire Maps", then tune /pay and /hikes (two stacked branches)

Do NOT merge anything to main. Do NOT touch SQL files, TODO_NOW.md or handoff/. Do not rename the GitHub repo, the Vercel project, the local folder, or the domain.

## Part A. Branch `rename-us-fire-maps` from main

Goal: wherever "Crew Map" is the NAME OF THE SITE, it becomes "US Fire Maps".

1. Search the whole repo (app/, components/, lib/, public/, README, ARCHITECTURE.md, manifest and metadata files) for "Crew Map" in any capitalization or spacing ("Crew Map", "CrewMap", "crew map", "crew-map").
2. Change only places where it is the site's brand: page titles and the "· Crew Map" suffix, Open Graph site name and og:title text, the WebSite and WebApplication JSON-LD name, header/footer/logo text and alt text, the About text, FAQ answers that name the site, share and tweet text, manifest name, and any "Crew Map" in sitemap or robots comments that users can see.
3. Leave alone: the generic noun when it means the feature ("the crew map" describing the map itself, "Crew PT hikes"), code identifiers, file names, import paths, CSS classes, package.json name, URLs, and the repo/project names.
4. Titles: keep the existing pattern, with the suffix becoming "· US Fire Maps". The home title stays "US Fire Maps: Wildland Fire Crews, Jobs and Pay".
5. Before committing, print a table of EVERY changed string: file, old text, new text. I review all public copy before it goes live. Also list every place you found "Crew Map" and deliberately left unchanged, with the reason.
6. Not fixable from the repo, so just list them: any email templates or Supabase functions that say "Crew Map" (the submitter thank-you email is sent from the database), and any external profiles.

`npm test`, `npm run build`, commit, push the branch, give me the preview link and commit hash.

## Part B. Branch `pay-hikes-seo` created FROM the tip of `rename-us-fire-maps`

Search Console shows /pay has the most impressions (275) but only a 1.45% click rate, and people search for things like "gw pay scale wildland fire", "gw 4 step 4", "how much do they make". /hikes gets impressions at position 15.7 with no heading.

1. /pay: show me the current title and description first. Propose a new title and description based on the drafts below. Check each claim against what the calculator actually does (only mention taxes or take-home if the page really calculates it). Keep titles under about 60 characters before the suffix and descriptions under about 155.
   - Draft title: "Wildland Firefighter Pay Calculator: GW Pay Scale"
   - Draft description: "Estimate wildland firefighter pay by GW grade and step, including overtime and hazard pay. Free and ad-free, built on the current federal pay tables."
2. /hikes: add one visible H1 and a new description, checking claims against the page. Drafts:
   - H1: "Wildland fire crew PT hikes"
   - Description: "Physical training hikes used by hotshot, helitack and other wildland fire crews, with maps and tracks where available."
3. Do not change anything else. Show me the old and new text for every changed string, then `npm test`, `npm run build`, commit, push, and give me the preview link and commit hash.

I will review both previews and merge A first, then B.
