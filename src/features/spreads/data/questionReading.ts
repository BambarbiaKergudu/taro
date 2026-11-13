import { create } from "zustand";

import { ApiError } from "@/kernel/api/client";
import { getCard } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
import { placeReading } from "./placeReading";
import { cancelReadingAttempt, readingAttemptIsCurrent, requestModelReading, startReadingAttempt, waitBeforeReadingError } from "./readingRequest";
import { readQuestionReading } from "../rules/questionReading";
import { useSessionStore } from "./store";

type ReadingStatus = "idle" | "loading" | "ready" | "error" | "signedOut" | "consent";

export const useQuestionReadingStatus = create<{ status: ReadingStatus; setStatus: (status: ReadingStatus) => void }>(
  (set) => ({
    status: "idle",
    setStatus: (status) => set({ status }),
  }),
);

let userId: string | null = null;
let loading = false;
let listening = false;

export function startQuestionReading(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("session.ready", (payload) => {
    userId = payload.userId;
    useQuestionReadingStatus.getState().setStatus(payload.userId ? "idle" : "signedOut");
  });
  eventBus.on("session.ended", () => {
    userId = null;
    useQuestionReadingStatus.getState().setStatus("signedOut");
  });
}

export function cancelQuestionReading(): void {
  cancelReadingAttempt("question");
  loading = false;
  if (useQuestionReadingStatus.getState().status === "loading") {
    useQuestionReadingStatus.getState().setStatus("idle");
  }
}

export async function loadQuestionReading(): Promise<void> {
  const session = useSessionStore.getState().session;
  if (!session || session.scheme !== "question" || !session.question || session.cards.length !== 3) {
    return;
  }
  if (session.cards.every((card) => card.shortText && card.fullText)) {
    return;
  }
  if (!userId) {
    useQuestionReadingStatus.getState().setStatus("signedOut");
    return;
  }
  if (blockReadingUntilConsent((status) => useQuestionReadingStatus.getState().setStatus(status))) {
    return;
  }
  if (loading) {
    return;
  }
  loading = true;
  useQuestionReadingStatus.getState().setStatus("loading");
  const started = Date.now();
  const attempt = startReadingAttempt("question");
  const question = session.question;
  const cardIds = session.cards.map((card) => card.cardId).join(",");
  try {
    const profile = useProfileStore.getState();
    const response = await requestModelReading<unknown>(
      "/functions/v1/your-question",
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
    if (!readingAttemptIsCurrent("question", attempt.id)) {
      return;
    }
    const reading = readQuestionReading(response);
    if (!reading) {
      throw new Error("empty reading");
    }
    if (!readingAttemptIsCurrent("question", attempt.id)) {
      return;
    }
    const placed = placeReading(
      "question",
      question,
      cardIds,
      reading.map((item) => ({ position: item.position, shortText: item.shortText, fullText: item.fullText })),
    );
    useQuestionReadingStatus.getState().setStatus(placed ? "ready" : "idle");
  } catch (error) {
    if (!readingAttemptIsCurrent("question", attempt.id) || attempt.signal.aborted) {
      return;
    }
    const signedOut = error instanceof ApiError && error.status === 401;
    if (!signedOut) {
      await waitBeforeReadingError(started, attempt.signal);
    }
    if (!readingAttemptIsCurrent("question", attempt.id) || attempt.signal.aborted) {
      return;
    }
    useQuestionReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
  } finally {
    if (readingAttemptIsCurrent("question", attempt.id)) {
      loading = false;
    }
  }
}
