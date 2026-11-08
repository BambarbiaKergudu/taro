import { reconcileDay } from "./daySync";

describe("card of the day sync", () => {
  it("keeps the server card for that date", () => {
    const result = reconcileDay(
      { date: "2026-11-07", cardId: "local-card", opened: true, shortText: null, fullText: null },
      { date: "2026-11-07", cardId: "server-card", opened: false, shortText: "Коротко", fullText: "Полностью" },
    );
    expect(result.next).toEqual({
      date: "2026-11-07",
      cardId: "server-card",
      opened: true,
      shortText: "Коротко",
      fullText: "Полностью",
    });
    expect(result.upload).toBe(false);
    expect(result.markOpened).toBe(true);
  });

  it("uploads a local card when the server has none", () => {
    const local = { date: "2026-11-07", cardId: "local-card", opened: false, shortText: null, fullText: null };
    expect(reconcileDay(local, null)).toEqual({ next: local, upload: true, markOpened: false });
  });
});
