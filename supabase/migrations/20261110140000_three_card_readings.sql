-- One three-card question is one stored reading.

create table public.three_card_readings (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  cards jsonb not null,
  locale text not null,
  created_at timestamptz not null default now(),
  constraint three_card_readings_question_length check (char_length(question) between 1 and 100),
  constraint three_card_readings_locale_check check (locale in ('ru', 'en')),
  constraint three_card_readings_cards_array check (jsonb_typeof(cards) = 'array' and jsonb_array_length(cards) = 3)
);

alter table public.three_card_readings enable row level security;

create policy three_card_readings_own on public.three_card_readings
for select to authenticated
using (user_id = auth.uid());

create policy three_card_readings_insert on public.three_card_readings
for insert to authenticated
with check (user_id = auth.uid());

revoke all on table public.three_card_readings from anon;
grant select, insert on table public.three_card_readings to authenticated;
