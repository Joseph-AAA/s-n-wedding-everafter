-- ─────────────────────────────────────────────────────────────────────────────
--  Language settings per wedding, chosen by the couple in the dashboard
--  (Language tab), as JSON: { "defaultLocale": "my", "followBrowser": true }.
--  Empty → the defaults in src/i18n/config.ts (siteLanguages).
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.sites add column if not exists languages jsonb;

notify pgrst, 'reload schema';
