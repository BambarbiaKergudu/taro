import type { Locale } from "@/kernel/i18n/dictionary";

export const SUITS = ["wands", "cups", "swords", "pentacles"] as const;

export type Suit = (typeof SUITS)[number];

export const MINOR_RANKS = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
  "13",
  "14",
] as const;

export type MinorRank = (typeof MINOR_RANKS)[number];

export const MAJOR_IDS = [
  "major-00-fool",
  "major-01-magician",
  "major-02-high-priestess",
  "major-03-empress",
  "major-04-emperor",
  "major-05-hierophant",
  "major-06-lovers",
  "major-07-chariot",
  "major-08-strength",
  "major-09-hermit",
  "major-10-wheel-of-fortune",
  "major-11-justice",
  "major-12-hanged-man",
  "major-13-death",
  "major-14-temperance",
  "major-15-devil",
  "major-16-tower",
  "major-17-star",
  "major-18-moon",
  "major-19-sun",
  "major-20-judgement",
  "major-21-world",
] as const;

export type MajorId = (typeof MAJOR_IDS)[number];

export type MinorId = `${Suit}-${MinorRank}`;

export type CardId = MajorId | MinorId;

export const POSITION_IDS = [
  "day",
  "yesNo",
  "past",
  "present",
  "future",
  "situation",
  "obstacle",
  "advice",
] as const;

export type PositionId = (typeof POSITION_IDS)[number];

export type YesNo = "yes" | "no" | "caveat";

export type Localized = Record<Locale, string>;

export type CardIdentity =
  | { id: MajorId; arcana: "major" }
  | { id: MinorId; arcana: "minor"; suit: Suit };

export type Card = CardIdentity & {
  yesNo: YesNo;
  name: Localized;
  shortMeaning: Localized;
  symbolism: Localized;
  readings: Record<PositionId, Localized>;
};
