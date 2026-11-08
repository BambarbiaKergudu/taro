-- Personal card of the day: the card stays, and the model texts stay with it.

alter table public.cards_of_day
  add column short_text text,
  add column full_text text,
  add column locale text,
  add constraint cards_of_day_locale_check check (locale is null or locale in ('ru', 'en')),
  add constraint cards_of_day_texts_together check (
    (short_text is null and full_text is null) or (short_text is not null and full_text is not null)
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
  if old.short_text is not null then
    new.short_text := old.short_text;
    new.full_text := old.full_text;
    new.locale := old.locale;
  end if;
  return new;
end;
$$;

revoke all on function public.keep_card_of_day() from public, anon, authenticated;
