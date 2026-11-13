import { cardsWithReading, sameSpreadDraw } from "./placeReading";

describe("placing a reading on its own spread", () => {
  it("accepts only the same question and the same cards", () => {
    expect(sameSpreadDraw("Вопрос", [{ cardId: "a" }, { cardId: "b" }], "Вопрос", "a,b")).toBe(true);
    expect(sameSpreadDraw("Вопрос", [{ cardId: "a" }], "Другой", "a")).toBe(false);
    expect(sameSpreadDraw("Вопрос", [{ cardId: "a" }], "Вопрос", "b")).toBe(false);
  });

  it("writes each text onto its own position", () => {
    expect(
      cardsWithReading(
        [
          { position: "past", cardId: "a" },
          { position: "present", cardId: "b" },
        ],
        [{ position: "present", shortText: "Сейчас", fullText: "Полностью" }],
      ),
    ).toEqual([
      { position: "past", cardId: "a" },
      { position: "present", cardId: "b", shortText: "Сейчас", fullText: "Полностью" },
    ]);
  });
});
