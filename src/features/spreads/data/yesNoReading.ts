import { create } from "zustand";

import { ApiError, apiRequest } from "@/kernel/api/client";
import { getCard } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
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
  const question = session.question;
  try {
    const profile = useProfileStore.getState();
    const catalog = getCard(card.cardId);
    const response = await apiRequest<unknown>("/functions/v1/yes-no", {
      method: "POST",
      body: JSON.stringify({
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
    });
    const reading = readDayReading(response);
    const current = useSessionStore.getState().session;
    if (!reading || "mismatch" in reading || !current || current.scheme !== "yesNo" || current.question !== question) {
      throw new Error("empty reading");
    }
    useSessionStore.setState({
      session: {
        ...current,
        cards: current.cards.map((drawn) =>
          drawn.cardId === reading.cardId
            ? { ...drawn, shortText: reading.shortText, fullText: reading.fullText }
            : drawn,
        ),
      },
    });
    useYesNoReadingStatus.getState().setStatus("ready");
  } catch (error) {
    const signedOut = error instanceof ApiError && error.status === 401;
    useYesNoReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
  } finally {
    loading = false;
  }
}
