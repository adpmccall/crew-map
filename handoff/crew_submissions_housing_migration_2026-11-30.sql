-- crew_submissions_housing_migration_2026-11-30.sql
-- Lets the "Add a crew" form collect housing. The live `crews` table already has
-- a `housing` column ("YES" / "NO" / NULL = unknown) and the map filters on it;
-- `crew_submissions` did not, so submitted crews always arrived with it blank.
--
-- SAFE TO RE-RUN. Adds one nullable column and one CHECK constraint. Existing
-- rows are untouched (housing stays NULL = unknown). Nothing about who can read
-- or write the table changes: anon still has INSERT only, no SELECT.
--
-- RUN THIS BEFORE the form change is merged and deployed. If the new form
-- ships first, every submission that includes housing will fail to insert.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> paste -> Run.

alter table crew_submissions
  add column if not exists housing text;

alter table crew_submissions
  drop constraint if exists crew_submissions_housing_check;

alter table crew_submissions
  add constraint crew_submissions_housing_check
  check (housing is null or housing in ('YES', 'NO'));

-- CHECK IT WORKED (expect one row: housing | text)
select column_name, data_type
from information_schema.columns
where table_name = 'crew_submissions' and column_name = 'housing';
