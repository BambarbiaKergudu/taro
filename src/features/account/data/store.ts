import * as Linking from "expo-linking";

import { ApiError, apiRequest, setApiAccessToken } from "@/kernel/api/client";
import { eventBus } from "@/kernel/events/bus";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

import { canSendCode, canVerifyCode, normalizeEmail, tokenStillValid } from "../rules/credentials";
import { refreshEmailSession, requestEmailCode, revokeSession, requestAppleSession, sessionFromRedirect, verifyEmailCode, type Session } from "./auth";

type AccountState = {
  session: Session | null;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  signInWithApple: (identityToken: string, nonce: string) => Promise<void>;
  signOut: () => Promise<void>;
  accessToken: () => Promise<string | null>;
};

let refreshing: Promise<string | null> | null = null;

export const useAccountStore = createPersistedStore<AccountState>(persistKey("account", "session"), (set, get) => ({
  session: null,
  sendCode: async (email) => {
    const normalized = normalizeEmail(email);
    if (!canSendCode(normalized)) {
      throw new Error("invalid email");
    }
    await requestEmailCode(apiRequest, normalized);
  },
  verifyCode: async (email, code) => {
    const normalized = normalizeEmail(email);
    const token = code.trim();
    if (!canVerifyCode(token)) {
      throw new Error("invalid code");
    }
    const session = await verifyEmailCode(apiRequest, normalized, token, Date.now());
    set({ session });
    publishSession(session);
  },
  signInWithApple: async (identityToken, nonce) => {
    const session = await requestAppleSession(apiRequest, identityToken, nonce, Date.now());
    if (!session.userId) {
      throw new Error("missing user");
    }
    set({ session });
    publishSession(session);
  },
  signOut: async () => {
    const current = get().session;
    set({ session: null });
    if (!current) {
      return;
    }
    eventBus.emit("session.ended", { userId: current.userId });
    eventBus.emit("session.ready", { userId: null });
    try {
      await revokeSession(apiRequest, current.accessToken);
    } catch {
      // The phone has already forgotten the session.
    }
  },
  accessToken: () => {
    const current = get().session;
    if (!current) {
      return Promise.resolve(null);
    }
    if (tokenStillValid(current.expiresAt, Date.now())) {
      return Promise.resolve(current.accessToken);
    }
    refreshing ??= refresh(current).finally(() => {
      refreshing = null;
    });
    return refreshing;
  },
}));

async function refresh(current: Session): Promise<string | null> {
  try {
    const session = await refreshEmailSession(apiRequest, current.refreshToken, current.email, Date.now());
    useAccountStore.setState({ session });
    return session.accessToken;
  } catch (error) {
    const rejected = error instanceof ApiError && (error.status === 400 || error.status === 401);
    if (rejected) {
      useAccountStore.setState({ session: null });
      eventBus.emit("session.ended", { userId: current.userId });
      eventBus.emit("session.ready", { userId: null });
    }
    return null;
  }
}

export function startAccount(): void {
  setApiAccessToken(() => useAccountStore.getState().accessToken());
  const resume = () => {
    const url = pendingAuthUrl;
    pendingAuthUrl = null;
    if (url && adoptAuthUrl(url)) {
      return;
    }
    publishSession(useAccountStore.getState().session);
  };
  if (useAccountStore.persist.hasHydrated()) {
    resume();
  } else {
    useAccountStore.persist.onFinishHydration(resume);
  }
  void Linking.getInitialURL().then(acceptAuthUrl);
  Linking.addEventListener("url", (event) => {
    acceptAuthUrl(event.url);
  });
}

let lastAuthUrl = "";
let pendingAuthUrl: string | null = null;

export function acceptAuthUrl(url: string | null): void {
  if (!url) {
    return;
  }
  if (!useAccountStore.persist.hasHydrated()) {
    pendingAuthUrl = url;
    return;
  }
  adoptAuthUrl(url);
}

function adoptAuthUrl(url: string): boolean {
  if (url === lastAuthUrl) {
    return useAccountStore.getState().session !== null;
  }
  const session = sessionFromRedirect(url, Date.now());
  if (!session?.userId) {
    return false;
  }
  lastAuthUrl = url;
  useAccountStore.setState({ session });
  publishSession(session);
  return true;
}

function publishSession(session: Session | null): void {
  eventBus.emit("session.ready", { userId: session?.userId ?? null });
  if (session) {
    eventBus.emit("session.started", { userId: session.userId });
  }
}
