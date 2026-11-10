-- One yes/no question is one stored reading. The answer stays the catalog value.

create table public.yes_no_readings (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  card_id text not null,
  answer text not null,
  short_text text not null,
  full_text text not null,
  locale text not null,
  created_at timestamptz not null default now(),
  constraint yes_no_readings_question_length check (char_length(question) between 1 and 100),
  constraint yes_no_readings_answer_check check (answer in ('yes', 'no', 'caveat')),
  constraint yes_no_readings_locale_check check (locale in ('ru', 'en'))
);

alter table public.yes_no_readings enable row level security;

create policy yes_no_readings_own on public.yes_no_readings
for select to authenticated
using (user_id = auth.uid());

create policy yes_no_readings_insert on public.yes_no_readings
for insert to authenticated
with check (user_id = auth.uid());

revoke all on table public.yes_no_readings from anon;
grant select, insert on table public.yes_no_readings to authenticated;
