-- One RSVP per phone number per wedding.
--
-- Phone numbers are stored in one form, "+" country code + number
-- (src/lib/rsvp/validation.ts normalisePhone), so "017-312 1310",
-- "0173121310" and "+60 17 312 1310" are all "+60173121310".
-- A guest who has replied can't send a second reply; the couple changes it in
-- the dashboard instead.
--
-- Before running: remove duplicate replies (same number) in the dashboard,
-- or the unique index below fails and nothing is changed.

begin;

-- 1. Put numbers saved before this change into the same form (60 = Malaysia,
--    wedding.rsvp.phoneCountryCode).
update public.rsvps
set phone_number = case
  when phone_number like '+%'  then phone_number
  when phone_number like '00%' then '+' || substr(phone_number, 3)
  when phone_number like '0%'  then '+60' || substr(phone_number, 2)
  when phone_number like '60%' then '+' || phone_number
  else '+60' || phone_number
end
where phone_number not like '+%';

-- 2. The rule itself (it also covers two replies sent at the same moment).
drop index if exists public.rsvps_wedding_phone_idx;
create unique index if not exists rsvps_wedding_phone_unique on public.rsvps (wedding_id, phone_number);

commit;
