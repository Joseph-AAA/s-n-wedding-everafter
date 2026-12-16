-- ─────────────────────────────────────────────────────────────────────────────
--  Published theme per wedding: the couple's choice from the dashboard
--  (preset id plus optional custom colours, as JSON). Empty → the default
--  theme in src/theme/site.ts.
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.sites add column if not exists theme jsonb;

notify pgrst, 'reload schema';
