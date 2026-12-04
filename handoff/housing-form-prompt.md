# Add housing to the "Add a crew" form

Work on a new branch `submit-housing` from `main`. Test, commit, show me the diff, push the branch (not main).

IMPORTANT: do NOT merge to main. The database change (`handoff/crew_submissions_housing_migration_2026-11-30.sql`) must be run in Supabase first, and I will tell you when it is done. If this form ships before the column exists, every submission fails.

## What to change: components/SubmitForm.js (new-crew form only)
1. Add `housing: ""` to the `EMPTY` form object.
2. After the "Crew type" fieldset and before "Website", add a fieldset styled like the crew type one (reuse the same classes):
   - Legend: "Housing" with the small optional tag "optional"
   - Question text: "Does the crew provide housing?"
   - Three radio buttons in one row: "Yes" (value "YES"), "No" (value "NO"), "Not sure" (value ""), default "Not sure".
   - Hint under it, small text: "Bunkhouse, barracks, or a rental the unit provides. Fees are fine. Put details like cost in the box below."
   - Real `<input type="radio">` with labels, keyboard reachable, same look as the checkboxes.
3. In the new-crew insert (`handleSubmit`), add `housing: form.housing || null` to the object sent to `crew_submissions`.
4. Change the notes placeholder to: "Who to talk to about hiring, what housing costs, anything useful to someone thinking about this crew."
5. Leave the correction mode form alone.

## Check and report
`npm test`, `npm run build`. Show me the diff. Do not edit any SQL files or crew_submissions_schema.sql. Tell me the preview URL and commit hash once pushed.
