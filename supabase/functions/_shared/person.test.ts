import { sunSign as profileSunSign } from "@/features/account/rules/sunSign";

import { modelPerson, sunSign } from "./person";

describe("model person sent to the reading service", () => {
  it("uses the same sun sign as the profile", () => {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= 31; day += 1) {
        expect(sunSign(month, day)).toBe(profileSunSign(month, day));
      }
    }
  });

  it("sends gender and sun sign only", () => {
    expect(modelPerson({ gender: "female", birthMonth: 3, birthDay: 21 })).toEqual({
      gender: "female",
      sunSign: "aries",
    });
    expect(Object.keys(modelPerson({ gender: null, birthMonth: null, birthDay: null })).sort()).toEqual([
      "gender",
      "sunSign",
    ]);
  });
});
