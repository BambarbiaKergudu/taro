-- Profile, journal and card of the day.
-- The anon key may ship in the app. These policies are what keep a row private.

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  gender text,
  birth_date date,
  birth_hour smallint,
  birth_minute smallint,
  latitude double precision,
  longitude double precision,
  updated_at timestamptz not null default now(),
  constraint profiles_birth_hour_range check (birth_hour is null or birth_hour between 0 and 23),
  constraint profiles_birth_minute_range check (birth_minute is null or birth_minute between 0 and 59),
  constraint profiles_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint profiles_longitude_range check (longitude is null or longitude between -180 and 180)
);

create table public.journal_entries (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  scheme text not null,
  question text,
  cards jsonb not null,
  completed_at timestamptz not null,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint journal_entries_scheme_check check (scheme in ('day', 'yesNo', 'three', 'question')),
  constraint journal_entries_cards_array check (jsonb_typeof(cards) = 'array')
);

create table public.cards_of_day (
  user_id uuid not null references auth.users (id) on delete cascade,
  local_date date not null,
  card_id text not null,
  opened boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

create or replace function public.keep_card_of_day()
returns trigger
language plpgsql
as $$
begin
  new.user_id := old.user_id;
  new.local_date := old.local_date;
  new.card_id := old.card_id;
  new.opened := old.opened or new.opened;
  return new;
end;
$$;

create trigger cards_of_day_keep
before update on public.cards_of_day
for each row
execute function public.keep_card_of_day();

create trigger profiles_touch
before update on public.profiles
for each row
execute function public.touch_updated_at();

create trigger journal_entries_touch
before update on public.journal_entries
for each row
execute function public.touch_updated_at();

create trigger cards_of_day_touch
before update on public.cards_of_day
for each row
execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.journal_entries enable row level security;
alter table public.cards_of_day enable row level security;

create policy profiles_own on public.profiles
for all to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy journal_entries_own on public.journal_entries
for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy cards_of_day_own on public.cards_of_day
for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

revoke all on table public.profiles from anon;
revoke all on table public.journal_entries from anon;
revoke all on table public.cards_of_day from anon;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;
grant select, insert, update, delete on table public.cards_of_day to authenticated;

revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.keep_card_of_day() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
