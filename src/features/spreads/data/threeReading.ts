import { create } from "zustand";

import { ApiError } from "@/kernel/api/client";
import { getCard } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
import { placeReading } from "./placeReading";
import { cancelReadingAttempt, readingAttemptIsCurrent, requestModelReading, startReadingAttempt, waitBeforeReadingError } from "./readingRequest";
import { readThreeReading } from "../rules/threeReading";
import { useSessionStore } from "./store";

type ReadingStatus = "idle" | "loading" | "ready" | "error" | "signedOut" | "consent";

export const useThreeReadingStatus = create<{ status: ReadingStatus; setStatus: (status: ReadingStatus) => void }>(
  (set) => ({
    status: "idle",
    setStatus: (status) => set({ status }),
  }),
);

let userId: string | null = null;
let loading = false;
let listening = false;

export function startThreeReading(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("session.ready", (payload) => {
    userId = payload.userId;
    useThreeReadingStatus.getState().setStatus(payload.userId ? "idle" : "signedOut");
  });
  eventBus.on("session.ended", () => {
    userId = null;
    useThreeReadingStatus.getState().setStatus("signedOut");
  });
}

export function cancelThreeReading(): void {
  cancelReadingAttempt("three");
  loading = false;
  if (useThreeReadingStatus.getState().status === "loading") {
    useThreeReadingStatus.getState().setStatus("idle");
  }
}

export async function loadThreeReading(): Promise<void> {
  const session = useSessionStore.getState().session;
  if (!session || session.scheme !== "three" || !session.question || session.cards.length !== 3) {
    return;
  }
  if (session.cards.every((card) => card.shortText && card.fullText)) {
    return;
  }
  if (!userId) {
    useThreeReadingStatus.getState().setStatus("signedOut");
    return;
  }
  if (blockReadingUntilConsent((status) => useThreeReadingStatus.getState().setStatus(status))) {
    return;
  }
  if (loading) {
    return;
  }
  loading = true;
  useThreeReadingStatus.getState().setStatus("loading");
  const started = Date.now();
  const attempt = startReadingAttempt("three");
  const question = session.question;
  const cardIds = session.cards.map((card) => card.cardId).join(",");
  try {
    const profile = useProfileStore.getState();
    const response = await requestModelReading<unknown>(
      "/functions/v1/three-cards",
      JSON.stringify({
        locale: profile.locale,
        question,
        profile: {
          name: profile.name,
          gender: profile.gender,
          birthYear: profile.birthYear,
          birthMonth: profile.birthMonth,
          birthDay: profile.birthDay,
          birthHour: profile.birthHour,
          birthMinute: profile.birthMinute,
          latitude: profile.latitude,
          longitude: profile.longitude,
        },
        cards: session.cards.map((drawn) => {
          const catalog = getCard(drawn.cardId);
          return {
            id: catalog.id,
            position: drawn.position,
            name: catalog.name[profile.locale],
            shortMeaning: catalog.shortMeaning[profile.locale],
            symbolism: catalog.symbolism[profile.locale],
          };
        }),
      }),
      attempt.signal,
    );
    if (!readingAttemptIsCurrent("three", attempt.id)) {
      return;
    }
    const reading = readThreeReading(response);
    if (!reading) {
      throw new Error("empty reading");
    }
    if (!readingAttemptIsCurrent("three", attempt.id)) {
      return;
    }
    const placed = placeReading(
      "three",
      question,
      cardIds,
      reading.map((item) => ({ position: item.position, shortText: item.shortText, fullText: item.fullText })),
    );
    useThreeReadingStatus.getState().setStatus(placed ? "ready" : "idle");
  } catch (error) {
    if (!readingAttemptIsCurrent("three", attempt.id) || attempt.signal.aborted) {
      return;
    }
    const signedOut = error instanceof ApiError && error.status === 401;
    if (!signedOut) {
      await waitBeforeReadingError(started, attempt.signal);
    }
    if (!readingAttemptIsCurrent("three", attempt.id) || attempt.signal.aborted) {
      return;
    }
    useThreeReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
  } finally {
    if (readingAttemptIsCurrent("three", attempt.id)) {
      loading = false;
    }
  }
}
