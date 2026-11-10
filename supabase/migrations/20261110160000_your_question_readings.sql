-- One "your question" spread is one stored reading.

create table public.your_question_readings (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  cards jsonb not null,
  locale text not null,
  created_at timestamptz not null default now(),
  constraint your_question_readings_question_length check (char_length(question) between 1 and 100),
  constraint your_question_readings_locale_check check (locale in ('ru', 'en')),
  constraint your_question_readings_cards_array check (jsonb_typeof(cards) = 'array' and jsonb_array_length(cards) = 3)
);

alter table public.your_question_readings enable row level security;

create policy your_question_readings_own on public.your_question_readings
for select to authenticated
using (user_id = auth.uid());

create policy your_question_readings_insert on public.your_question_readings
for insert to authenticated
with check (user_id = auth.uid());

revoke all on table public.your_question_readings from anon;
grant select, insert on table public.your_question_readings to authenticated;
