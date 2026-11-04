import { resolveLocale } from "./locale";

describe("resolveLocale", () => {
  it("uses Russian when the device language is ru", () => {
    expect(resolveLocale("ru")).toBe("ru");
  });

  it("falls back to English for any other language", () => {
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("de")).toBe("en");
    expect(resolveLocale(null)).toBe("en");
  });
});
