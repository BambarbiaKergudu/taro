import { locales } from "@/kernel/i18n/dictionary";

import { POSITION_IDS, type Card } from "./types";

export function catalogErrors(card: Card): string[] {
  const errors: string[] = [];
  for (const locale of locales) {
    if (card.name[locale].trim().length === 0) {
      errors.push(`name.${locale}`);
    }
    if (card.shortMeaning[locale].trim().length === 0) {
      errors.push(`shortMeaning.${locale}`);
    }
    if (card.symbolism[locale].trim().length === 0) {
      errors.push(`symbolism.${locale}`);
    }
    for (const position of POSITION_IDS) {
      if (card.readings[position][locale].trim().length === 0) {
        errors.push(`readings.${position}.${locale}`);
      }
    }
  }
  return errors;
}

export function publish(card: Card): Card {
  const errors = catalogErrors(card);
  if (errors.length > 0) {
    throw new Error(`${card.id}: ${errors.join(", ")}`);
  }
  return card;
}
