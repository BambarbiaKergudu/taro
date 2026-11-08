import { cards } from "@/kernel/catalog";
import cardIds from "../../../../supabase/functions/card-of-day/card-ids.json";
import { dayProfileSeed as serverSeed, personalCardId as serverCardId } from "../../../../supabase/functions/card-of-day/personalDay";

import { dayProfileReady, dayProfileSeed, personalCardId, type DayProfile } from "./personalDay";

const profile: DayProfile = {
  name: "Аня",
  gender: "female",
  birthYear: 1992,
  birthMonth: 3,
  birthDay: 14,
  birthHour: 8,
  birthMinute: 30,
  latitude: 55.7558,
  longitude: 37.6173,
};

const ids = cards.map((card) => card.id);

describe("personal card of the day", () => {
  it("needs a name, a gender, and a birth date", () => {
    expect(dayProfileReady(profile)).toBe(true);
    expect(dayProfileReady({ ...profile, name: "  " })).toBe(false);
    expect(dayProfileReady({ ...profile, gender: null })).toBe(false);
    expect(dayProfileReady({ ...profile, birthDay: null })).toBe(false);
  });

  it("keeps the same card for the same profile and date", () => {
    const card = personalCardId(ids, profile, "2026-11-08");
    expect(personalCardId(ids, { ...profile, name: "  аня " }, "2026-11-08")).toBe(card);
    expect(ids).toContain(card);
  });

  it("changes the card when the profile or the date changes", () => {
    const card = personalCardId(ids, profile, "2026-11-08");
    const moved = Array.from({ length: 40 }, (_, index) =>
      personalCardId(ids, { ...profile, name: `Аня ${index}` }, "2026-11-08"),
    );
    expect(moved.some((item) => item !== card)).toBe(true);
    expect(dayProfileSeed(profile, "2026-11-08")).not.toBe(dayProfileSeed(profile, "2026-11-09"));
  });

  it("uses the same rule and the same card order on the server", () => {
    expect(serverSeed(profile, "2026-11-08")).toBe(dayProfileSeed(profile, "2026-11-08"));
    expect(serverCardId(ids, profile, "2026-11-08")).toBe(personalCardId(ids, profile, "2026-11-08"));
    expect(cardIds).toEqual(ids);
  });
});
