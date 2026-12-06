-- Kagat · shared catch feed
-- Run once in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.
-- Also turn on: Authentication → Sign In / Providers → "Allow anonymous sign-ins".

-- ── Posts ───────────────────────────────────────────────────────────────
create table if not exists public.catches (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  angler      text not null check (char_length(angler) between 1 and 40),
  species     text not null check (char_length(species) between 1 and 60),
  length_cm   numeric check (length_cm > 0 and length_cm < 1000),
  weight_kg   numeric check (weight_kg > 0 and weight_kg < 1000),
  lure        text check (char_length(lure) <= 80),
  note        text check (char_length(note) <= 280),
  -- Exact spot is only stored when the angler chose to share it.
  spot_id     text,
  spot_name   text check (char_length(spot_name) <= 80),
  area        text not null check (char_length(area) <= 60),   -- province, always shown
  photo_path  text not null check (char_length(photo_path) <= 200)
);

create index if not exists catches_created_at_idx on public.catches (created_at desc);

alter table public.catches enable row level security;

-- Everyone (signed in or not) can read the feed.
drop policy if exists "catches are public" on public.catches;
create policy "catches are public" on public.catches
  for select using (true);

-- Signed-in users (including anonymous ones) can post as themselves only.
drop policy if exists "post own catch" on public.catches;
create policy "post own catch" on public.catches
  for insert to authenticated with check (user_id = auth.uid());

-- And delete only their own posts.
drop policy if exists "delete own catch" on public.catches;
create policy "delete own catch" on public.catches
  for delete to authenticated using (user_id = auth.uid());

-- Live updates for the feed.
do $$ begin
  alter publication supabase_realtime add table public.catches;
exception when duplicate_object then null; end $$;

-- ── Photos ──────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catch-photos', 'catch-photos', true, 5242880, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do nothing;

-- Uploads go to a folder named after the user's id: <uid>/<file>.jpg
drop policy if exists "upload own catch photo" on storage.objects;
create policy "upload own catch photo" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'catch-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "delete own catch photo" on storage.objects;
create policy "delete own catch photo" on storage.objects
  for delete to authenticated
  using (bucket_id = 'catch-photos' and (storage.foldername(name))[1] = auth.uid()::text);
