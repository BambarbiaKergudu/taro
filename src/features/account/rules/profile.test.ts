import {
  canEditPreciseBirth,
  coordinateDraft,
  daysInMonth,
  parseDay,
  parseHour,
  parseLatitude,
  parseLongitude,
  parseMinute,
  parseMonth,
  parseYear,
  profileErrors,
} from "./profile";

describe("profile fields", () => {
  it("keeps hour, minute and place closed until sign-in", () => {
    expect(canEditPreciseBirth(false)).toBe(false);
    expect(canEditPreciseBirth(true)).toBe(true);
  });

  it("accepts a full birth date and rejects 29 February in a common year", () => {
    expect(parseYear("1994", 2026)).toBe(1994);
    expect(parseYear("1899", 2026)).toBeNull();
    expect(parseMonth("2")).toBe(2);
    expect(parseDay("29", 2, 2000)).toBe(29);
    expect(parseDay("29", 2, 1900)).toBeNull();
    expect(daysInMonth(2, 1900)).toBe(28);
    expect([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => daysInMonth(month, 2026)),
    );
    expect(daysInMonth(2, 2024)).toBe(29);
  });

  it("accepts an hour, a minute and coordinates", () => {
    expect(parseHour("0")).toBe(0);
    expect(parseHour("24")).toBeNull();
    expect(parseMinute("59")).toBe(59);
    expect(parseMinute("60")).toBeNull();
    expect(coordinateDraft("-53,9a")).toBe("-53.9");
    expect(parseLatitude("-90")).toBe(-90);
    expect(parseLatitude("90.1")).toBeNull();
    expect(parseLongitude("180")).toBe(180);
    expect(parseLongitude("-181")).toBeNull();
  });

  it("asks for name, gender and a real date, and checks email only when it is filled", () => {
    const draft = {
      name: "  ",
      gender: null,
      year: "1994",
      month: "2",
      day: "29",
      email: "not-mail",
      hour: "",
      minute: "",
      latitude: "",
      longitude: "",
      precise: false,
      nowYear: 2026,
    };
    expect(profileErrors(draft)).toEqual(["name", "gender", "day", "email"]);
    expect(profileErrors({ ...draft, name: "Аня", gender: "female", day: "", email: "" })).toEqual(["day"]);
    expect(profileErrors({ ...draft, name: "Аня", gender: "female", year: "", day: "28", email: "" })).toEqual(["year"]);
    expect(profileErrors({ ...draft, name: "Аня", gender: "female", month: "", day: "28", email: "" })).toEqual([
      "month",
    ]);
    expect(profileErrors({ ...draft, name: "Аня", gender: "female", day: "28", email: "" })).toEqual([]);
    expect(profileErrors({ ...draft, name: "Аня", gender: "female", day: "28", email: "anya@example.com" })).toEqual(
      [],
    );
    const saved = { ...draft, name: "Аня", gender: "female" as const, day: "28", email: "" };
    expect(profileErrors(saved, true)).toEqual(["email"]);
    expect(profileErrors({ ...saved, email: "not-mail" }, true)).toEqual(["email"]);
    expect(profileErrors({ ...saved, email: "anya@example.com" }, true)).toEqual([]);
  });

  it("checks hour and place only after sign-in, and only when they are filled", () => {
    const draft = {
      name: "Аня",
      gender: "female" as const,
      year: "1994",
      month: "2",
      day: "28",
      email: "anya@example.com",
      hour: "25",
      minute: "",
      latitude: "10.",
      longitude: "",
      precise: true,
      nowYear: 2026,
    };
    expect(profileErrors({ ...draft, precise: false })).toEqual([]);
    expect(profileErrors(draft)).toEqual(["hour", "minute", "latitude", "longitude"]);
    expect(profileErrors({ ...draft, hour: "3", minute: "", latitude: "55.75", longitude: "" })).toEqual([
      "minute",
      "longitude",
    ]);
  });
});
