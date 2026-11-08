import { ApiError, createApiClient } from "./client";

describe("api client", () => {
  it("throws when the base URL is missing", async () => {
    const request = createApiClient({ baseUrl: "" });
    await expect(request("/cards")).rejects.toBeInstanceOf(ApiError);
  });

  it("retries a server error and then succeeds", async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true }),
      });
    const request = createApiClient({
      baseUrl: "https://example.test",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      retries: 1,
    });
    await expect(request("/health")).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("keeps an authorization header that the caller already set", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    const request = createApiClient({
      baseUrl: "https://example.test",
      apiKey: "anon",
      getToken: async () => "user-token",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      retries: 0,
    });
    await request("/auth/v1/otp", {
      method: "POST",
      headers: { Authorization: "Bearer anon" },
    });
    const headers = new Headers(fetchImpl.mock.calls[0][1].headers as HeadersInit);
    expect(headers.get("Authorization")).toBe("Bearer anon");
    expect(headers.get("apikey")).toBe("anon");
  });
});
