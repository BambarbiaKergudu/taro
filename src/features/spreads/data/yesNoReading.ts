import { create } from "zustand";

import { ApiError } from "@/kernel/api/client";
import { getCard } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
import { placeReading } from "./placeReading";
import { cancelReadingAttempt, readingAttemptIsCurrent, requestModelReading, startReadingAttempt, waitBeforeReadingError } from "./readingRequest";
import { readDayReading } from "../rules/dayReading";
import { useSessionStore } from "./store";

type ReadingStatus = "idle" | "loading" | "ready" | "error" | "signedOut" | "consent";

export const useYesNoReadingStatus = create<{ status: ReadingStatus; setStatus: (status: ReadingStatus) => void }>(
  (set) => ({
    status: "idle",
    setStatus: (status) => set({ status }),
  }),
);

let userId: string | null = null;
let loading = false;
let listening = false;

export function startYesNoReading(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("session.ready", (payload) => {
    userId = payload.userId;
    useYesNoReadingStatus.getState().setStatus(payload.userId ? "idle" : "signedOut");
  });
  eventBus.on("session.ended", () => {
    userId = null;
    useYesNoReadingStatus.getState().setStatus("signedOut");
  });
}

export function cancelYesNoReading(): void {
  cancelReadingAttempt("yesNo");
  loading = false;
  if (useYesNoReadingStatus.getState().status === "loading") {
    useYesNoReadingStatus.getState().setStatus("idle");
  }
}

export async function loadYesNoReading(): Promise<void> {
  const session = useSessionStore.getState().session;
  const card = session?.scheme === "yesNo" ? session.cards[0] : undefined;
  if (!session || session.scheme !== "yesNo" || !session.question || !card || card.shortText) {
    return;
  }
  if (!userId) {
    useYesNoReadingStatus.getState().setStatus("signedOut");
    return;
  }
  if (blockReadingUntilConsent((status) => useYesNoReadingStatus.getState().setStatus(status))) {
    return;
  }
  if (loading) {
    return;
  }
  loading = true;
  useYesNoReadingStatus.getState().setStatus("loading");
  const started = Date.now();
  const attempt = startReadingAttempt("yesNo");
  const question = session.question;
  try {
    const profile = useProfileStore.getState();
    const catalog = getCard(card.cardId);
    const response = await requestModelReading<unknown>(
      "/functions/v1/yes-no",
      JSON.stringify({
        locale: profile.locale,
        question,
        answer: catalog.yesNo,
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
        card: {
          id: catalog.id,
          name: catalog.name[profile.locale],
          shortMeaning: catalog.shortMeaning[profile.locale],
          symbolism: catalog.symbolism[profile.locale],
        },
      }),
      attempt.signal,
    );
    if (!readingAttemptIsCurrent("yesNo", attempt.id)) {
      return;
    }
    const reading = readDayReading(response);
    if (!reading || "mismatch" in reading || reading.cardId !== card.cardId) {
      throw new Error("empty reading");
    }
    if (!readingAttemptIsCurrent("yesNo", attempt.id)) {
      return;
    }
    const placed = placeReading("yesNo", question, card.cardId, [
      { position: "yesNo", shortText: reading.shortText, fullText: reading.fullText },
    ]);
    useYesNoReadingStatus.getState().setStatus(placed ? "ready" : "idle");
  } catch (error) {
    if (!readingAttemptIsCurrent("yesNo", attempt.id) || attempt.signal.aborted) {
      return;
    }
    const signedOut = error instanceof ApiError && error.status === 401;
    if (!signedOut) {
      await waitBeforeReadingError(started, attempt.signal);
    }
    if (!readingAttemptIsCurrent("yesNo", attempt.id) || attempt.signal.aborted) {
      return;
    }
    useYesNoReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
  } finally {
    if (readingAttemptIsCurrent("yesNo", attempt.id)) {
      loading = false;
    }
  }
}
