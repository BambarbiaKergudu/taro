import { getLocales } from "expo-localization";

import { type Locale, locales } from "./dictionary";

export function resolveLocale(languageCode: string | null | undefined): Locale {
  return languageCode === "ru" ? "ru" : "en";
}

export function deviceLocale(): Locale {
  return resolveLocale(getLocales()[0]?.languageCode);
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
