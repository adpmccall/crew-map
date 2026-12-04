# Add optional fields to the "Add a crew" form (replaces housing-form-prompt.md)

Work on a new branch `submit-form-fields` from `main`. Test, commit, show me the diff, push the branch (not main). Do NOT merge. The database change (`handoff/crew_submissions_extra_fields_2026-12-04.sql`) must be run in Supabase first; I will tell you when it is done. If this form ships first, every submission fails.

Every new field is OPTIONAL. Nothing new may block submitting. Do not change which existing fields are required.

## components/SubmitForm.js (new-crew form only; leave correction mode alone)

Add to the `EMPTY` object: `housing:""`, `contact_name:""`, `contact_role:""`, `contact_phone:""`, `contact_email:""`, `instagram_url:""`, `facebook_url:""`.

Layout, after the "Crew type" fieldset and before the existing Website field. Reuse the existing fieldset/label/input classes and show each as optional the same way the website field does.

1. **Housing** fieldset. Question: "Does the crew provide housing?" Three radios in one row: "Yes" (value "YES"), "No" (value "NO"), "Not sure" (value ""), default "Not sure". Hint: "Bunkhouse, barracks, or a rental the unit provides. Fees are fine. Put details like cost in the box below."
2. **Hiring contact** section, heading "Who to contact about hiring". Hint: "Only add contact details that are already public, like a crew web page or job posting. Please don't add personal cell numbers."
   - "Name" (max 100), "Title or role" (max 100, placeholder "Superintendent, Captain, Recruiter"), "Phone" (max 40, type tel), "Email" (max 200, type email).
3. **Social links**: "Instagram" and "Facebook" (max 300 each), placeholders "instagram.com/yourcrew" and "facebook.com/yourcrew".
   - Handle them exactly like the existing Website field: trim, and prepend https:// if missing. Blank stays null.
4. Notes placeholder becomes: "What housing costs, how to apply, anything useful to someone thinking about this crew."

Insert payload (new-crew insert in `handleSubmit`): add
`housing: form.housing || null`, `contact_name`, `contact_role`, `contact_phone`, `contact_email`, `instagram_url`, `facebook_url`, each `trimmed || null`. Keep the contact email separate from the existing required `submitter_email` and label it clearly so people don't confuse the two. The submitter's own email stays private.

## Check and report
`npm test`, `npm run build`. Do not edit any SQL files. Show the diff, the preview URL and the commit hash. Also check lib/ and app/ for any place the old payload shape is assumed.
