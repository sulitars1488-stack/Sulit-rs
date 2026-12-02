-- SULITÁRS starter schema.
-- Run only after the responsible adult has reviewed the privacy/legal setup.
-- This schema deliberately stores no full name, birth date, exact address or direct messages.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24),
  discoverable boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.school_choices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  school_name text not null check (char_length(school_name) between 2 and 180),
  intent text not null check (intent in ('jelentkezem', 'érdekel')),
  created_at timestamptz not null default now(),
  unique(user_id, school_name)
);

alter table public.profiles enable row level security;
alter table public.school_choices enable row level security;

-- A user can see and edit their own profile.
create policy "profile owner can read"
on public.profiles for select to authenticated
using (auth.uid() = id);

create policy "discoverable profiles can be seen"
on public.profiles for select to authenticated
using (discoverable = true);

create policy "profile owner can insert"
on public.profiles for insert to authenticated
with check (auth.uid() = id);

create policy "profile owner can update"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- School choices are visible only to their owner in this initial safe schema.
-- Matching should be exposed through a reviewed server-side function/RPC that
-- returns nicknames only and checks that both profiles opted into discovery.
create policy "choice owner can read"
on public.school_choices for select to authenticated
using (auth.uid() = user_id);

create policy "choice owner can add"
on public.school_choices for insert to authenticated
with check (auth.uid() = user_id);

create policy "choice owner can delete"
on public.school_choices for delete to authenticated
using (auth.uid() = user_id);

create index if not exists school_choices_school_name_idx
on public.school_choices (school_name);

-- IMPORTANT:
-- Do not loosen school_choices read policies to expose all students' choices.
-- Before public launch, add a reviewed matching RPC with rate limits, abuse
-- reporting, account deletion, guardian consent workflow and moderation process.


-- Safe match lookup: returns nicknames only, never email addresses or user IDs.
-- A student can search only a school they have added to their own list.
create or replace function public.find_school_matches(target_school text)
returns table (nickname text)
language sql
security definer
set search_path = public
stable
as $$
  select p.nickname
  from public.school_choices mine
  join public.school_choices theirs
    on theirs.school_name = mine.school_name
   and theirs.user_id <> auth.uid()
  join public.profiles p
    on p.id = theirs.user_id
   and p.discoverable = true
  where mine.user_id = auth.uid()
    and mine.school_name = target_school
  order by p.nickname
  limit 50;
$$;

revoke all on function public.find_school_matches(text) from public;
grant execute on function public.find_school_matches(text) to authenticated;
