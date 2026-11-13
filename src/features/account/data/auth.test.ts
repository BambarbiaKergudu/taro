import { requestAppleSession, requestEmailCode, sessionFromAuth, sessionFromRedirect, verifyEmailCode } from "./auth";

describe("email auth", () => {
  it("asks the server for a code with the anon key", async () => {
    const request = jest.fn().mockResolvedValue({});
    await requestEmailCode(request, "person@example.com");
    expect(request).toHaveBeenCalledWith("/auth/v1/otp?redirect_to=taro%3A%2F%2Fauth", {
      method: "POST",
      headers: {
        apikey: "",
        Authorization: "Bearer ",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: "person@example.com", create_user: true }),
    });
  });

  it("turns a verify response into a session", async () => {
    const request = jest.fn().mockResolvedValue({
      access_token: "access",
      refresh_token: "refresh",
      expires_in: 3600,
      expires_at: 1_800_000_000,
      user: { id: "user-1", email: "person@example.com" },
    });
    await expect(verifyEmailCode(request, "person@example.com", "123456", 0)).resolves.toEqual({
      accessToken: "access",
      refreshToken: "refresh",
      expiresAt: 1_800_000_000,
      userId: "user-1",
      email: "person@example.com",
    });
  });

  it("falls back to expires_in when the server omits expires_at", () => {
    const session = sessionFromAuth(
      {
        access_token: "access",
        refresh_token: "refresh",
        expires_in: 3600,
        user: { id: "user-1" },
      },
      "person@example.com",
      1_700_000_000_000,
    );
    expect(session.expiresAt).toBe(1_700_000_000 + 3600);
    expect(session.email).toBe("person@example.com");
  });

  it("exchanges an Apple identity token for a session", async () => {
    const request = jest.fn().mockResolvedValue({
      access_token: "access",
      refresh_token: "refresh",
      expires_in: 3600,
      expires_at: 1_800_000_000,
      user: { id: "user-1", email: "user@privaterelay.appleid.com" },
    });
    await expect(requestAppleSession(request, "identity-token", "raw-nonce", 0)).resolves.toMatchObject({
      accessToken: "access",
      userId: "user-1",
      email: "user@privaterelay.appleid.com",
    });
    expect(request).toHaveBeenCalledWith("/auth/v1/token?grant_type=id_token", {
      method: "POST",
      headers: {
        apikey: "",
        Authorization: "Bearer ",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ provider: "apple", id_token: "identity-token", nonce: "raw-nonce" }),
    });
  });

  it("reads a session from the link in the email", () => {
    const payload = globalThis.btoa(JSON.stringify({ sub: "user-1", email: "a@b.c" }));
    const url = `taro://auth#access_token=x.${payload}.y&refresh_token=refresh&expires_in=3600`;
    expect(sessionFromRedirect(url, 1_700_000_000_000)).toEqual({
      accessToken: `x.${payload}.y`,
      refreshToken: "refresh",
      expiresAt: 1_700_000_000 + 3600,
      userId: "user-1",
      email: "a@b.c",
    });
    expect(sessionFromRedirect("taro://auth", 0)).toBeNull();
  });
});
