-- ─────────────────────────────────────────────────────────────────────────────
--  Lets the website's server (the secret / service_role key) use the tables.
--  New Supabase projects don't grant this automatically for tables created
--  in SQL. Only service_role is granted: the public (anon) key and signed-in
--  users still can't touch these tables directly.
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ─────────────────────────────────────────────────────────────────────────────

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.sites,
  public.site_members,
  public.rsvps,
  public.photos
to service_role;
