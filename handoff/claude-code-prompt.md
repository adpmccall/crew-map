# Prompt for Claude Code: add /pay, /faq, and two home page cards

Before pasting: download the three HTML files from the chat and put them in a new folder in the repo called `handoff/` (faq.html, pay-estimator.html, home-final.html). Then paste everything below the line.

---

I want to add two new pages and two new cards on the home page of usfiremaps.com (Next.js on Vercel, free tiers only). Work on a new git branch called `faq-and-pay`. Do not merge, push to main, or deploy. I'll review and do that myself.

Read these first, in `handoff/`:
- `pay-estimator.html`: prototype of the Fire Season Pay Calculator. The `RATES` table, the `LOCALITIES` list, and the `estimate()` function between the `ESTIMATE-START` and `ESTIMATE-END` comments are the source of truth for the math. Keep that logic exactly.
- `faq.html`: prototype of the Fire Job FAQ. The `S` array holds all 33 questions, answers, source links, and "go" links. Keep the wording as is.
- `home-final.html`: mock of the two new cards on the home page.

What to build:

1. `/pay` page: the Fire Season Pay Calculator. Keep the prototype's layout and design (Space Grotesk headings, Inter body, ember and forest colors, light and dark themes). Page title and H1: "Fire Season Pay Calculator". Put the math in its own module (for example `lib/pay.ts`) with the data separate from the UI, and add a small test file that checks these values: Rest of U.S. grade 4 step 1 total of $57,466.40 for 26 weeks, 700 overtime hours, 60% hazard, 28 assignment days; Denver (30.52%) grade 4 step 1 basic rate $25.87 and grade 9 step 1 $38.91; Denver grade 9 step 4 overtime rate $62.64; Rest of U.S. grade 12 step 8 overtime rate $57.66. Keep the "last reviewed" date and the notes and sources section.
2. `/faq` page: the Fire Job FAQ. Same content and behavior as the prototype: sticky section chips, expandable answers, "Official" and "Common advice" tags, source links, and the quiet link buttons. No voting. Add one anchor per question that opens that question when the URL has `#q12` and so on. Add FAQPage structured data (JSON-LD). Google stopped showing FAQ rich results in May 2026 (for all sites, including government and health), so this will not change how the page looks in search. It is harmless and some other tools may read it, so keep it, but don't spend time on it. Links that point to usfiremaps.com should become internal links.
3. Home page: after the four existing tiles, add one row with two cards: the "Fire Season Pay Calculator" card (links to `/pay`) and the "Fire Job FAQ" card (links to `/faq`), matching `home-final.html`. Reuse the site's existing fonts and colors, and stack them on phones.
4. Add `/pay` and `/faq` to the sitemap if the site has one. Do not change the nav unless I ask.

Decisions already made:
- Keep the FAQ prototype's own look (Bricolage Grotesque, Figtree, warm cream palette). Load fonts with `next/font/google`.
- FAQ browser tab title: "Fire Job FAQ · Crew Map". Keep the H1 "Getting a wildland fire job".
- Wording fixes to the FAQ and pay notes: Q31 ends "Fire experience, physical fitness, and leadership training carry over well." (drop the security clearance part). Q26's last two sentences read "Keep applying in the meantime. If another offer comes in while you wait, tell the first office and ask how soon they can decide." On the pay page notes, replace "GS-10 step 1" and "GW-10 step 10" with wording like "grade 10 (GW table)" so it matches the rest of the page.
- Use plain JavaScript (`lib/pay.js`, `lib/payData.js`), `node --test` for the tests, `components/PayCalculator.js`, and the site's red and system font on the home cards, as you proposed.
- Try fetching OPM's Denver GW table and report what you find, but don't switch anything.
- Do not commit the `handoff/` folder, or my uncommitted TODO_NOW.md and sql files.

SEO basics (small, low risk; skip anything that conflicts with how the site is set up):
- Give `/pay` and `/faq` a unique title and meta description each (the FAQ title is above). Add canonical URLs and Open Graph and Twitter card tags so links look good when shared.
- Use one H1 per page and real headings for the FAQ sections so the text structure is clear. Keep the FAQ text rendered on the server so it's in the HTML.
- Link to `/pay` and `/faq` from the home page cards (already planned) and make sure each page links back to the map and the jobs view.
- Add `app/sitemap.js` listing the main pages: `/`, `/map`, `/hikes`, `/submit`, `/faq`, `/pay`. Do NOT add or change `robots.js`; the owner still has to sign off on that separately.
- Tell me at the end what I should do outside the code (for example, adding the site to Google Search Console and submitting the sitemap).

Notes on the pay data, so you don't "fix" it:
- Wildland firefighters are paid from the GW table (special base rates). Job postings may still say GS-4, and the OPM GW tables use the same grade numbers.
- `RATES` is the 2026 Rest of U.S. GW table (locality 17.06%). Other localities are scaled from it, so they can be a few cents off OPM's per-area tables. If you can fetch OPM's per-area GW tables reliably, tell me and I'll decide whether to switch.
- The locality percentages came from a third-party list, with only Rest of U.S. and Denver checked against OPM. Keep them as is and don't guess changes.
- The $9,000 incident premium annual cap is last year's figure and scaling the premium rate ceiling by locality is an assumption. Both are already flagged on the page, so leave those notes.
- Pay tables and locality percentages change every January, so keep the data in one place that's easy to update.

Rules:
- Match the site's existing code style and conventions. Don't add new dependencies unless there's no reasonable alternative, and tell me before adding one.
- Don't touch secrets, env files, the database, or Supabase. This work needs none of them.
- Dry run first: show me your plan and the list of files you'll create or change before you write code.
- When done, run the build, lint, and the tests, and tell me the results. List what changed and anything you weren't sure about.
- Don't invent facts. If something in the prototype looks wrong or outdated, flag it instead of changing it.

When finished, give me the branch name and a short list of what to check in the Vercel preview before I merge.
