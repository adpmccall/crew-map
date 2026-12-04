# Corrections round 2: FAQ and pay calculator

Work on branch `faq-and-pay`. Test, commit, do not push or merge.

## 1. Replace lib/faq.js
`handoff/faq-corrected.js` is the full corrected lib/faq.js. Copy it over `lib/faq.js`
(keep the header comment, and add one line saying wording was corrected on 2026-11-21).
Changes: Q1 last sentence removed; Q2 expanded per crew type; Q3 three mandatory days off
(2019 source link dropped from Q3, kept on Q4); Q8 rewritten for a first-timer, GW
instead of GS, grade/step/locality explained; Q9 overtime "generally 1.5 times", no
"cap" claim, premium pay limit waived through 2027; Q10 concrete example numbers;
Q11 prescribed fire hazard pay date; Q13 FFT1/S-290 removed; Q14 says arduous is the level
firefighting requires; Q22 link text "Find a crew and the crew contact"; Q24 and Q32
contractor claims reduced to what the Forest Service FAQ states; Q28 boot stipend added.
Question order and count (33) are unchanged, so #q anchors do not shift.

## 2. app/faq/page.js
Add a "← Back to home" link (Next `<Link href="/">`) at the very top of `<main>`,
above the `<h1>`. Style it to match the back link in PayCalculator
(same size, color, spacing); add a small class in faq.module.css.

## 3. components/PayCalculator.js
- Change `<Link href="/map">← Back to the map</Link>` to `<Link href="/">← Back to home</Link>`.
- Hint text (about line 153): replace with
  "Older articles and some postings say GS. Since 2025 wildland firefighters are paid from the GW table, and this calculator uses it."
- Overtime note (about line 275): replace with
  "Overtime is 1.5 times the basic hourly rate. For higher-paid employees, OPM's table limits the hourly overtime rate to 1.5 times the grade 10 step 1 rate in that locality. Entry-level grades in the Rest of U.S. area do not reach that limit. Other pay rules can apply to some positions, so confirm with your unit's payroll."
- Overtime presets (lines 43-45): replace with `{ v: 300, label: "Light: 300" }`, `{ v: 500, label: "Moderate: 500" }`, `{ v: 700, label: "Heavy: 700" }`. Leave the slider default at 700 (so the default total stays $57,466 and tests are unaffected); the Heavy button will show as selected on load.
- Do NOT change lib/pay.js or lib/payData.js. Run `npm test`; the expected values must still pass.

## 4. Check
`npm run build`, then confirm /faq and /pay render, #q2 and #q28 open, and the only "GS" left in lib/faq.js is the explanatory mention in Q8.

## 5. Report back
When finished, run a diff of `lib/faq.js` against `handoff/faq-corrected.js` and show me the output. They should match exactly apart from the one-line header comment; if anything else differs, say what and why. Then list the exact lines you changed in `components/PayCalculator.js` and `app/faq/page.js`: the two back links, the three overtime preset buttons, the overtime note, and the hint text. Commit to `faq-and-pay`; do not push or merge.
