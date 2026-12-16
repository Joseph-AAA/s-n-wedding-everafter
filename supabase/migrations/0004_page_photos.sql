-- ─────────────────────────────────────────────────────────────────────────────
--  Page photos: single photos for fixed spots on the website (the main couple
--  photo, the families photo, the groom's and bride's portraits, and one photo
--  per Our Story milestone). Gallery photos stay in public.photos.
--  Run once in Supabase → SQL Editor → New query → paste → Run.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.page_photos (
  site_id       text not null references public.sites (id) on delete cascade,
  slot          text not null check (slot in (
                  'couple', 'families', 'groom-portrait', 'bride-portrait',
                  'story-met', 'story-closer', 'story-proposal', 'story-next')),
  storage_path  text not null unique,
  focus_x       real not null default 50 check (focus_x between 0 and 100),
  focus_y       real not null default 50 check (focus_y between 0 and 100),
  width         int,
  height        int,
  updated_at    timestamptz not null default now(),
  primary key (site_id, slot)
);

alter table public.page_photos enable row level security;

grant select, insert, update, delete on table public.page_photos to service_role;
