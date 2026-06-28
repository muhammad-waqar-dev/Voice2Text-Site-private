-- ============================================================================
-- Voice2Text — waitingList-service schema (Supabase / Postgres)
-- Run in Supabase Studio → SQL Editor, or via `supabase db push`.
-- ============================================================================

-- ---------- WAITLIST ----------
create table if not exists public.waitlist (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null,
  preferred_solution text,                       -- cheapest | cpu | hybrid | gpu | unsure
  country            text,                        -- e.g. "Japan"
  language           text,                        -- e.g. "Chinese", "Japanese"
  goal               text,                        -- cheapest | fastest | accurate | private | balance
  source             text default 'landing',
  user_agent         text,
  created_at         timestamptz not null default now(),
  confirmed          boolean not null default false,
  unique (email)
);

-- ---------- VOTES (one row per vote; aggregate in a view) ----------
create table if not exists public.votes (
  id          bigint generated always as identity primary key,
  solution    smallint not null check (solution between 0 and 3),  -- 0..3 = the 4 solutions
  voter_hash  text,                                                 -- optional: hashed ip/device for dedupe
  created_at  timestamptz not null default now()
);

-- security_invoker so the view honors the caller's RLS (anon read policy below)
create or replace view public.vote_counts
  with (security_invoker = true) as
  select solution, count(*)::int as likes
  from public.votes group by solution;

-- ---------- COMMENTS / RATINGS ----------
create table if not exists public.comments (
  id          bigint generated always as identity primary key,
  name        text,
  solution    smallint check (solution between 0 and 3),
  rating      smallint check (rating between 1 and 5),
  comment     text not null,
  approved    boolean not null default true,      -- set default false if you want moderation
  created_at  timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security
-- The browser uses the ANON key. We DO NOT let the anon role read/write tables
-- directly — all writes go through Edge Functions using the SERVICE ROLE key.
-- We only expose READ of approved comments + vote_counts to the public.
-- ============================================================================
alter table public.waitlist  enable row level security;
alter table public.votes     enable row level security;
alter table public.comments  enable row level security;

-- Public can READ approved comments (for the slider) ...
drop policy if exists "read approved comments" on public.comments;
create policy "read approved comments" on public.comments
  for select to anon, authenticated using (approved = true);

-- ... and READ raw votes so the vote_counts view (security_invoker) aggregates for anon.
drop policy if exists "read votes" on public.votes;
create policy "read votes" on public.votes
  for select to anon, authenticated using (true);

-- No anon INSERT policies on purpose → inserts happen in Edge Functions (service role bypasses RLS).
-- waitlist has no anon policies at all → not readable/writable by the public.

-- Helpful indexes
create index if not exists idx_comments_created on public.comments (created_at desc);
create index if not exists idx_votes_solution   on public.votes (solution);
