import { deckFaces } from "@/kernel/images/pcs-1909";
import { locales } from "@/kernel/i18n/dictionary";

import { cards, POSITION_IDS, publish, roster } from "./index";
import { type Card, type Localized, type PositionId } from "./types";

function text(value: string): Localized {
  return { ru: value, en: value };
}

function readings(value: string): Record<PositionId, Localized> {
  return Object.fromEntries(POSITION_IDS.map((position) => [position, text(value)])) as Record<
    PositionId,
    Localized
  >;
}

function fool(reading: string): Card {
  return {
    id: "major-00-fool",
    arcana: "major",
    yesNo: "caveat",
    name: text("Шут"),
    shortMeaning: text("Начало пути"),
    symbolism: text("Обрыв"),
    readings: readings(reading),
  };
}

describe("catalog roster", () => {
  it("lists the same 78 cards as the deck images", () => {
    expect(roster).toHaveLength(78);
    expect(roster.map((card) => card.id).sort()).toEqual(Object.keys(deckFaces).sort());
  });

  it("keeps majors without a suit and minors in four suits of 14", () => {
    const majors = roster.filter((card) => card.arcana === "major");
    expect(majors).toHaveLength(22);
    for (const suit of ["wands", "cups", "swords", "pentacles"]) {
      expect(roster.filter((card) => card.arcana === "minor" && card.suit === suit)).toHaveLength(14);
    }
  });

  it("publishes all 78 cards with both languages filled", () => {
    expect(cards.map((card) => card.id)).toEqual(roster.map((card) => card.id));
    for (const card of cards) {
      expect(() => publish(card)).not.toThrow();
    }
    const blank = fool(" ");
    blank.readings.day = { ru: "", en: "A step into the open." };
    expect(() => publish(blank)).toThrow("major-00-fool: readings.day.ru");
  });

  it("checks all eight positions", () => {
    expect(POSITION_IDS).toEqual([
      "day",
      "yesNo",
      "past",
      "present",
      "future",
      "situation",
      "obstacle",
      "advice",
    ]);
    expect(locales).toEqual(["ru", "en"]);
    expect(() => publish(fool("Текст"))).not.toThrow();
  });
});
