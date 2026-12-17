-- One RSVP per phone number per wedding.
--
-- Phone numbers are Malaysian and stored in the local form, digits only,
-- starting with 0 (src/lib/rsvp/validation.ts normalisePhone), so
-- "016-945 6639", "+60 16-945 6639" and "0169456639" are all "0169456639".
-- A guest who has replied can't send a second reply; the couple changes it in
-- the dashboard instead.
--
-- Before running: remove duplicate replies (same number) in the dashboard,
-- or the unique index below fails and nothing is changed.
-- Safe to run again.

begin;

-- 1. Put numbers saved before this change into the same form.
update public.rsvps
set phone_number = case
  when regexp_replace(phone_number, '\D', '', 'g') like '0060%' then '0' || substr(regexp_replace(phone_number, '\D', '', 'g'), 5)
  when regexp_replace(phone_number, '\D', '', 'g') like '60%'   then '0' || substr(regexp_replace(phone_number, '\D', '', 'g'), 3)
  when regexp_replace(phone_number, '\D', '', 'g') like '0%'    then regexp_replace(phone_number, '\D', '', 'g')
  else '0' || regexp_replace(phone_number, '\D', '', 'g')
end
where phone_number !~ '^0[0-9]+$';

-- 2. The rule itself (it also covers two replies sent at the same moment).
drop index if exists public.rsvps_wedding_phone_idx;
create unique index if not exists rsvps_wedding_phone_unique on public.rsvps (wedding_id, phone_number);

commit;
