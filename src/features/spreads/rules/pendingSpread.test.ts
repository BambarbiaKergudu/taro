import { openingSavedSpread } from "./pendingSpread";

describe("saved spread", () => {
  it("restores a saved spread on the next visit", () => {
    expect(openingSavedSpread({ hasSaved: true, sameCards: false })).toBe("restore");
  });

  it("keeps the spread already on screen", () => {
    expect(openingSavedSpread({ hasSaved: true, sameCards: true })).toBe("keep");
  });

  it("starts with a question when nothing is saved", () => {
    expect(openingSavedSpread({ hasSaved: false, sameCards: false })).toBe("fresh");
  });
});
