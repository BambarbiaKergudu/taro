import { readThreeReading } from "./threeReading";

describe("three card reading", () => {
  it("keeps past, present and future in that order", () => {
    expect(
      readThreeReading({
        cards: [
          { position: "future", shortText: " Дальше ", fullText: "Будущее" },
          { position: "past", shortText: "Раньше", fullText: "Прошлое" },
          { position: "present", shortText: "Сейчас", fullText: "Настоящее" },
        ],
      }),
    ).toEqual([
      { position: "past", shortText: "Раньше", fullText: "Прошлое" },
      { position: "present", shortText: "Сейчас", fullText: "Настоящее" },
      { position: "future", shortText: "Дальше", fullText: "Будущее" },
    ]);
  });

  it("rejects a reading that misses a position", () => {
    expect(
      readThreeReading({
        cards: [
          { position: "past", shortText: "Раньше", fullText: "Прошлое" },
          { position: "present", shortText: "Сейчас", fullText: "Настоящее" },
        ],
      }),
    ).toBeNull();
  });
});
