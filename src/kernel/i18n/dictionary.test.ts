import { dictionary, locales } from "./dictionary";

describe("dictionary", () => {
  it("has a non-empty value for every key in every locale", () => {
    for (const [key, entry] of Object.entries(dictionary)) {
      for (const locale of locales) {
        expect(`${key}:${locale}:${entry[locale].trim().length > 0}`).toBe(`${key}:${locale}:true`);
      }
    }
  });
});
