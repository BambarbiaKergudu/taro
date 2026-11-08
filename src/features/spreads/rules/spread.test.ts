import { drawDistinct } from "./draw";
import { localDateKey, resolveCardOfDay } from "./day";
import { SCHEMES } from "./schemes";

describe("spread rules", () => {
  it("draws distinct cards and uses the provided random source", () => {
    const values = [0.1, 0.9, 0];
    const drawn = drawDistinct(["a", "b", "c", "d"], 3, () => values.shift() ?? 0);
    expect(drawn).toEqual(["a", "d", "b"]);
    expect(new Set(drawn).size).toBe(3);
  });

  it("keeps the card of the day for the same local date", () => {
    const pick = jest.fn(() => "major-01-magician" as const);
    const stored = { date: "2026-11-04", cardId: "major-00-fool" as const };
    const resolved = resolveCardOfDay({
      ids: ["major-00-fool", "major-01-magician"],
      today: "2026-11-04",
      stored,
      pick,
    });
    expect(resolved).toEqual({ date: "2026-11-04", cardId: "major-00-fool", reused: true });
    expect(pick).not.toHaveBeenCalled();
  });

  it("uses the personal card on the next local date", () => {
    const resolved = resolveCardOfDay({
      ids: ["major-00-fool", "major-01-magician"],
      today: "2026-11-05",
      stored: { date: "2026-11-04", cardId: "major-00-fool" },
      pick: () => "major-01-magician",
    });
    expect(resolved).toEqual({ date: "2026-11-05", cardId: "major-01-magician", reused: false });
  });

  it("formats the local calendar date", () => {
    expect(localDateKey(new Date(2026, 0, 4))).toBe("2026-01-04");
  });

  it("gives each scheme its positions", () => {
    expect(SCHEMES.day.positions).toEqual(["day"]);
    expect(SCHEMES.yesNo.positions).toEqual(["yesNo"]);
    expect(SCHEMES.three.positions).toEqual(["past", "present", "future"]);
    expect(SCHEMES.question.positions).toEqual(["situation", "obstacle", "advice"]);
    expect(SCHEMES.day.asksQuestion).toBe(false);
  });
});
