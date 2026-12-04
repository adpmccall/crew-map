# SEO round 1: titles, descriptions, robots, crawlable map text

Work on a new branch `seo-round-1` from `main`. Test, commit, show me the diff, push the branch (not main). I review the preview before merging.

## 0. Look first, report before editing
- Does `app/robots.js` (or robots.txt) exist? usfiremaps.com/robots.txt currently returns an error. Show me what is there.
- Show the current `metadata` for `/`, `/map`, `/hikes`, `/submit`, `/faq`, `/pay`.

## 1. robots
Add `app/robots.js` (or edit the existing one) so all crawlers are allowed, including AI search crawlers (do not add any Disallow for GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended), and with `sitemap: "https://usfiremaps.com/sitemap.xml"`. Disallow only `/api/` if that route exists.

## 2. Titles and descriptions (use this exact text)
- /pay  title: `Wildland Firefighter Pay Calculator 2026 · Crew Map`
  description: `Free wildland firefighter pay calculator. Estimate a season's pay from the 2026 GW table: grade, step, locality, overtime, hazard pay and incident days.`
- /faq  title: `How to Get a Wildland Fire Job: Plain-English FAQ · Crew Map`
  description: `Plain answers on getting a wildland fire job: what the work is, pay, the pack test, who qualifies, when to apply, and how hiring works.`
- /map  title: `Wildland Fire Crew Map: Find US Crews and Open Jobs · Crew Map`
  description: `Find US wildland fire crews on a map: hotshot, engine, helitack and more, with agency, location and contact details, plus open federal fire jobs.`
- Keep each page's `canonical`, and update the Open Graph and Twitter title and description to match.
- Change the /faq `<h1>` to "How to get a wildland fire job". Leave the home page card names ("Fire Season Pay Calculator", "Fire Job FAQ") as they are.

## 3. /map is invisible to crawlers
The server HTML of /map is just "Loading map…". It has no H1 and no canonical. Fix without changing how the map works:
- Add a canonical (`/map`) and an `<h1>` "Wildland fire crew map".
- Add a short server-rendered intro (2 to 3 sentences on what the map shows and how to use it) and a plain list of links or text to the states that have crews, rendered on the server and placed below or beside the map. Reuse data the page already loads; do not add new queries that slow the page. If this needs a design decision, stop and ask me.

## 4. Structured data
Add a small JSON-LD block to the home page: `WebSite` with name "Crew Map" and url `https://usfiremaps.com`. Add `WebApplication` JSON-LD to /pay (name, description, applicationCategory "FinanceApplication", offers price 0). Escape `<` as in the FAQ page.

## 5. Check and report
`npm test`, `npm run build`. Show: the final `<title>` and meta description for each of the six pages, the robots output, and confirm /map's server HTML now contains the H1 and intro text. Do not push to main.
