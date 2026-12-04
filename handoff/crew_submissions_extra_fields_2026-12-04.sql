-- crew_submissions_extra_fields_2026-12-04.sql
-- Lets the "Add a crew" form collect optional contact + social fields, and makes
-- approving a submission copy them onto the map. Builds on the housing migration
-- already run on 2026-11-30 (housing column + CHECK are NOT repeated here).
--
-- SAFE TO RE-RUN. Adds nullable columns, drops/re-adds named CHECKs, replaces the
-- approve function and the review view. Existing rows are untouched.
--
-- RUN THIS BEFORE the form change is merged and deployed, otherwise every
-- submission that includes these fields fails to insert.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> paste all -> Run.

alter table crew_submissions
  add column if not exists contact_name   text,
  add column if not exists contact_role   text,
  add column if not exists contact_phone  text,
  add column if not exists contact_email  text,
  add column if not exists instagram_url  text,
  add column if not exists facebook_url   text;

alter table crew_submissions drop constraint if exists crew_submissions_contact_name_len;
alter table crew_submissions drop constraint if exists crew_submissions_contact_role_len;
alter table crew_submissions drop constraint if exists crew_submissions_contact_phone_len;
alter table crew_submissions drop constraint if exists crew_submissions_contact_email_len;
alter table crew_submissions drop constraint if exists crew_submissions_instagram_len;
alter table crew_submissions drop constraint if exists crew_submissions_facebook_len;

alter table crew_submissions
  add constraint crew_submissions_contact_name_len
    check (contact_name  is null or char_length(contact_name)  <= 100),
  add constraint crew_submissions_contact_role_len
    check (contact_role  is null or char_length(contact_role)  <= 100),
  add constraint crew_submissions_contact_phone_len
    check (contact_phone is null or char_length(contact_phone) <= 40),
  add constraint crew_submissions_contact_email_len
    check (contact_email is null or char_length(contact_email) <= 200),
  add constraint crew_submissions_instagram_len
    check (instagram_url is null or char_length(instagram_url) <= 300),
  add constraint crew_submissions_facebook_len
    check (facebook_url  is null or char_length(facebook_url)  <= 300);

-- approve_submission: same as the live version (correction guard kept), now also
-- copies housing, contact fields and social links. Region/forest still NOT set.
create or replace function public.approve_submission(submission_id bigint, note text default null::text)
 returns bigint
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  s crew_submissions%rowtype;
  new_id bigint;
begin
  select * into s from crew_submissions where id = submission_id;
  if not found then
    raise exception 'No submission with id %', submission_id;
  end if;
  if s.status = 'approved' then
    raise exception 'Submission % is already approved (crew id %)',
      submission_id, s.approved_crew_id;
  end if;
  if s.submission_kind = 'correction' then
    raise exception
      'Submission % is a CORRECTION to crew %, not a new crew. Approving it '
      'here would create a duplicate. Fix the crew by hand, then run: '
      'select resolve_correction(%);',
      submission_id, s.crew_id, submission_id;
  end if;

  insert into crews (crew_name, agency, state, town, latitude, longitude,
                     resource, website, notes, housing,
                     contact_name, contact_role, contact_phone, contact_email,
                     instagram_url, facebook_url, source)
  values (s.crew_name, s.agency, s.state, s.town, s.latitude, s.longitude,
          s.resource, s.website, s.notes, s.housing,
          s.contact_name, s.contact_role, s.contact_phone, s.contact_email,
          s.instagram_url, s.facebook_url, 'user_submitted')
  returning id into new_id;

  update crew_submissions
     set status = 'approved',
         reviewed_at = now(),
         review_note = coalesce(note, review_note),
         approved_crew_id = new_id
   where id = submission_id;

  return new_id;
end;
$function$;

-- Review view: new columns go at the END (Postgres only allows appending).
create or replace view pending_submissions as
select
  id,
  crew_name,
  agency,
  town || ', ' || state as location,
  resource as crew_type,
  website,
  notes,
  submitter_email,
  submitted_at,
  case
    when latitude is null then 'NO COORDS — will not appear on the map until fixed'
    else round(latitude::numeric, 4) || ', ' || round(longitude::numeric, 4)
  end as coordinates,
  coalesce(housing, 'not stated') as housing,
  contact_name, contact_role, contact_phone, contact_email,
  instagram_url, facebook_url
from crew_submissions
where status = 'pending' and submission_kind = 'new_crew'
order by submitted_at desc;

alter view pending_submissions set (security_invoker = off);
revoke all on pending_submissions from public, anon, authenticated;
grant select on pending_submissions to service_role;

-- CHECK IT WORKED: expect 6 rows
select column_name from information_schema.columns
where table_name = 'crew_submissions'
  and column_name in ('contact_name','contact_role','contact_phone','contact_email','instagram_url','facebook_url');
