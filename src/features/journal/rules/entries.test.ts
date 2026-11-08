import { cardAppearances, markDeleted, repeatingCards, shouldSave, type JournalEntry } from "./entries";

const day = (hour: number, id: string): JournalEntry => ({
  id,
  scheme: "day",
  cards: [{ cardId: "major-00-fool", position: "day" }],
  completedAt: new Date(2026, 10, 4, hour).toISOString(),
});

describe("journal rules", () => {
  it("saves a card of the day only once per local date", () => {
    const entries = [day(9, "morning")];
    expect(shouldSave(entries, day(21, "evening"))).toBe(false);
    expect(
      shouldSave(entries, {
        ...day(9, "next"),
        completedAt: new Date(2026, 10, 5, 9).toISOString(),
      }),
    ).toBe(true);
  });

  it("saves every other completed spread", () => {
    expect(
      shouldSave([day(9, "morning")], {
        scheme: "three",
        question: "Что дальше?",
        cards: [{ cardId: "cups-01", position: "past" }],
        completedAt: new Date(2026, 10, 4, 12).toISOString(),
      }),
    ).toBe(true);
  });

  it("counts a card once per entry and keeps only repeats", () => {
    const entries: JournalEntry[] = [
      {
        id: "one",
        scheme: "three",
        cards: [
          { cardId: "major-00-fool", position: "past" },
          { cardId: "major-00-fool", position: "present" },
        ],
        completedAt: "2026-11-04T00:00:00.000Z",
      },
      {
        id: "two",
        scheme: "yesNo",
        cards: [{ cardId: "major-00-fool", position: "yesNo" }],
        completedAt: "2026-11-05T00:00:00.000Z",
      },
      {
        id: "three",
        scheme: "question",
        cards: [{ cardId: "cups-01", position: "situation" }],
        completedAt: "2026-11-06T00:00:00.000Z",
      },
    ];
    expect(repeatingCards(entries)).toEqual([{ cardId: "major-00-fool", count: 2 }]);
    expect(cardAppearances(entries, "major-00-fool").map((item) => item.position)).toEqual([
      "past",
      "present",
      "yesNo",
    ]);
  });

  it("marks one entry deleted", () => {
    const marked = markDeleted([day(9, "keep"), day(10, "drop")], "drop", "2026-11-05T00:00:00.000Z");
    expect(marked.find((entry) => entry.id === "drop")?.deletedAt).toBe("2026-11-05T00:00:00.000Z");
    expect(marked.find((entry) => entry.id === "keep")?.deletedAt).toBeUndefined();
  });
});
