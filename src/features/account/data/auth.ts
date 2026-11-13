import { supabaseAnonKey } from "@/kernel/api/client";

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  email: string;
};

type AuthPayload = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at?: number;
  user: { id: string; email?: string };
};

type RequestJson = <T>(path: string, init?: RequestInit) => Promise<T>;

function anonHeaders(): HeadersInit {
  const key = supabaseAnonKey();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

export function sessionFromAuth(payload: AuthPayload, email: string, nowMs: number): Session {
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresAt: payload.expires_at ?? Math.floor(nowMs / 1000) + payload.expires_in,
    userId: payload.user.id,
    email: payload.user.email ?? email,
  };
}

export const emailRedirectTo = "taro://auth";

export function requestEmailCode(request: RequestJson, email: string): Promise<unknown> {
  const redirectTo = encodeURIComponent(emailRedirectTo);
  return request(`/auth/v1/otp?redirect_to=${redirectTo}`, {
    method: "POST",
    headers: anonHeaders(),
    body: JSON.stringify({ email, create_user: true }),
  });
}

export function sessionFromRedirect(url: string, nowMs: number): Session | null {
  const fragment = url.split("#")[1] ?? "";
  const query = (url.split("?")[1] ?? "").split("#")[0];
  const params = new URLSearchParams(fragment || query);
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken || !refreshToken) {
    return null;
  }
  const claims = decodeJwt(accessToken);
  const expiresIn = Number(params.get("expires_in") ?? "3600");
  const expiresAtParam = params.get("expires_at");
  return {
    accessToken,
    refreshToken,
    expiresAt: expiresAtParam ? Number(expiresAtParam) : Math.floor(nowMs / 1000) + expiresIn,
    userId: claims.sub ?? "",
    email: claims.email ?? "",
  };
}

function decodeJwt(token: string): { sub?: string; email?: string } {
  try {
    const payload = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!payload || typeof globalThis.atob !== "function") {
      return {};
    }
    const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    return JSON.parse(globalThis.atob(padded)) as { sub?: string; email?: string };
  } catch {
    return {};
  }
}

export function requestAppleSession(request: RequestJson, identityToken: string, nonce: string, nowMs: number): Promise<Session> {
  return request<AuthPayload>("/auth/v1/token?grant_type=id_token", {
    method: "POST",
    headers: anonHeaders(),
    body: JSON.stringify({ provider: "apple", id_token: identityToken, nonce }),
  }).then((payload) => sessionFromAuth(payload, payload.user.email ?? "", nowMs));
}

export function verifyEmailCode(request: RequestJson, email: string, code: string, nowMs: number): Promise<Session> {
  return request<AuthPayload>("/auth/v1/verify", {
    method: "POST",
    headers: anonHeaders(),
    body: JSON.stringify({ email, token: code, type: "email" }),
  }).then((payload) => sessionFromAuth(payload, email, nowMs));
}

export function refreshEmailSession(request: RequestJson, refreshToken: string, email: string, nowMs: number): Promise<Session> {
  return request<AuthPayload>("/auth/v1/token?grant_type=refresh_token", {
    method: "POST",
    headers: anonHeaders(),
    body: JSON.stringify({ refresh_token: refreshToken }),
  }).then((payload) => sessionFromAuth(payload, email, nowMs));
}

export function revokeSession(request: RequestJson, accessToken: string): Promise<unknown> {
  return request("/auth/v1/logout", {
    method: "POST",
    headers: {
      ...anonHeaders(),
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
