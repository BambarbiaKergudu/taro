import { readDayReading } from "./dayReading";

describe("day reading response", () => {
  it("reads a stored short and full text", () => {
    expect(readDayReading({ cardId: "major-00-fool", shortText: " Коротко ", fullText: "Полностью" })).toEqual({
      cardId: "major-00-fool",
      shortText: "Коротко",
      fullText: "Полностью",
    });
  });

  it("asks for another card when the server chose a different one", () => {
    expect(readDayReading({ cardId: "cups-01", mismatch: true })).toEqual({ cardId: "cups-01", mismatch: true });
  });

  it("rejects an empty reading", () => {
    expect(readDayReading({ cardId: "cups-01", shortText: " ", fullText: "Текст" })).toBeNull();
    expect(readDayReading(null)).toBeNull();
  });
});