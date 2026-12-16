-- ─────────────────────────────────────────────────────────────────────────────
--  Photo position: which part of a photo stays visible when it is cropped to
--  fit a frame (CSS object-position, in percent; 50/50 = centre).
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.photos
  add column if not exists focus_x real not null default 50 check (focus_x between 0 and 100),
  add column if not exists focus_y real not null default 50 check (focus_y between 0 and 100);
