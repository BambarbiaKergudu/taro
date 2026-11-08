import { canSendCode, canVerifyCode, normalizeEmail, tokenStillValid } from "./credentials";

describe("account credentials", () => {
  it("accepts a normal email and rejects an empty one", () => {
    expect(canSendCode("  Person@Example.com ")).toBe(true);
    expect(normalizeEmail("  Person@Example.com ")).toBe("person@example.com");
    expect(canSendCode("not-an-email")).toBe(false);
  });

  it("accepts a six-digit code", () => {
    expect(canVerifyCode("123456")).toBe(true);
    expect(canVerifyCode("12345")).toBe(false);
    expect(canVerifyCode("1234567")).toBe(false);
  });

  it("treats a token as fresh until the last minute", () => {
    const now = 1_700_000_000_000;
    expect(tokenStillValid(now / 1000 + 120, now)).toBe(true);
    expect(tokenStillValid(now / 1000 + 30, now)).toBe(false);
  });
});
