-- ─────────────────────────────────────────────────────────────────────────────
--  EverAfter Studio — RSVPs, gallery photos and dashboard access.
--  Run once in Supabase → SQL Editor → New query → paste → Run.
--
--  Security model: Row Level Security is ON for every table with NO policies,
--  so the public (anon) key can read or write nothing. All reads and writes go
--  through the website's server code, which uses the secret (service role)
--  key and checks the logged-in user's access first.
-- ─────────────────────────────────────────────────────────────────────────────

-- One row per wedding website. Ready for more couples later.
create table if not exists public.sites (
  id          text primary key,                 -- e.g. 'sn-wedding'
  name        text not null,
  created_at  timestamptz not null default now()
);

insert into public.sites (id, name)
values ('sn-wedding', 'Saw Nyi Nyi Htoo & Naw Kelister')
on conflict (id) do nothing;

-- Who may sign in to a wedding's dashboard (matched by login email).
create table if not exists public.site_members (
  site_id     text not null references public.sites (id) on delete cascade,
  email       text not null check (email = lower(email)),
  role        text not null default 'couple' check (role in ('couple', 'admin')),
  created_at  timestamptz not null default now(),
  primary key (site_id, email)
);

-- One household response per row.
create table if not exists public.rsvps (
  id                    uuid primary key default gen_random_uuid(),
  wedding_id            text not null references public.sites (id) on delete cascade,
  guest_name            text not null check (char_length(guest_name) between 2 and 100),
  phone_number          text not null check (phone_number ~ '^\+?[0-9]{8,15}$'),
  attendance_status     text not null check (attendance_status in ('attending', 'declined')),
  attendee_count        int  not null check (attendee_count between 0 and 20),
  accompanying_guests   text[] not null default '{}',
  additional_message    text check (additional_message is null or char_length(additional_message) <= 1000),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index if not exists rsvps_wedding_created_idx on public.rsvps (wedding_id, created_at desc);
create index if not exists rsvps_wedding_phone_idx on public.rsvps (wedding_id, phone_number);

-- Gallery photos (the files live in the 'wedding-photos' storage bucket).
create table if not exists public.photos (
  id             uuid primary key default gen_random_uuid(),
  site_id        text not null references public.sites (id) on delete cascade,
  storage_path   text not null unique,
  category       text not null check (category in ('pre-wedding', 'journey', 'engagement', 'moments')),
  alt            text not null default '',
  display_order  int  not null default 0,
  published      boolean not null default true,
  width          int,
  height         int,
  created_at     timestamptz not null default now()
);
create index if not exists photos_site_order_idx on public.photos (site_id, display_order);

alter table public.sites        enable row level security;
alter table public.site_members enable row level security;
alter table public.rsvps        enable row level security;
alter table public.photos       enable row level security;

-- Public bucket: guests can view photos by URL. Uploads only happen through
-- one-time upload links the server creates for signed-in couples.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-photos', 'wedding-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ─────────────────────────────────────────────────────────────────────────────
--  Give dashboard access: first create the login in Supabase → Authentication
--  → Users → Add user (tick "Auto Confirm User"), then add the email here
--  (lower-case). Repeat for each person.
--
--  insert into public.site_members (site_id, email, role)
--  values ('sn-wedding', 'couple@example.com', 'couple');
-- ─────────────────────────────────────────────────────────────────────────────
