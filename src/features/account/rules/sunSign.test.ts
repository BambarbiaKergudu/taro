import { sunSign } from "./sunSign";

describe("sun sign", () => {
  it("changes on the cusp dates", () => {
    expect(sunSign(3, 20)).toBe("pisces");
    expect(sunSign(3, 21)).toBe("aries");
    expect(sunSign(12, 21)).toBe("sagittarius");
    expect(sunSign(12, 22)).toBe("capricorn");
    expect(sunSign(1, 19)).toBe("capricorn");
    expect(sunSign(1, 20)).toBe("aquarius");
  });

  it("rejects a day that month does not have", () => {
    expect(sunSign(2, 30)).toBeNull();
    expect(sunSign(4, 31)).toBeNull();
    expect(sunSign(0, 1)).toBeNull();
  });
});
