import { createEventBus } from "./bus";

describe("event bus", () => {
  it("delivers a payload to subscribers", () => {
    const bus = createEventBus();
    const received: string[] = [];
    bus.on("spread.completed", (payload) => {
      received.push(payload.scheme);
    });
    bus.emit("spread.completed", {
      scheme: "day",
      cards: [{ cardId: "major-00-fool", position: "day" }],
      completedAt: "2026-11-03",
    });
    expect(received).toEqual(["day"]);
  });

  it("does not notify after unsubscribe", () => {
    const bus = createEventBus();
    const handler = jest.fn();
    const off = bus.on("spread.completed", handler);
    off();
    bus.emit("spread.completed", {
      scheme: "yesNo",
      cards: [{ cardId: "cups-01", position: "yesNo" }],
      completedAt: "2026-11-03",
    });
    expect(handler).not.toHaveBeenCalled();
  });
});
