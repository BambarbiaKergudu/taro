import { readQuestionReading } from "./questionReading";

describe("your question reading", () => {
  it("keeps situation, obstacle and advice in that order", () => {
    expect(
      readQuestionReading({
        cards: [
          { position: "advice", shortText: " Совет ", fullText: "Куда идти" },
          { position: "situation", shortText: "Сейчас", fullText: "Что видно" },
          { position: "obstacle", shortText: "Мешает", fullText: "Что стоит на пути" },
        ],
      }),
    ).toEqual([
      { position: "situation", shortText: "Сейчас", fullText: "Что видно" },
      { position: "obstacle", shortText: "Мешает", fullText: "Что стоит на пути" },
      { position: "advice", shortText: "Совет", fullText: "Куда идти" },
    ]);
  });

  it("rejects a reading that misses a position", () => {
    expect(
      readQuestionReading({
        cards: [
          { position: "situation", shortText: "Сейчас", fullText: "Что видно" },
          { position: "advice", shortText: "Совет", fullText: "Куда идти" },
        ],
      }),
    ).toBeNull();
  });
});
