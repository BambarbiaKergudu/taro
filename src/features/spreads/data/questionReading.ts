import { create } from "zustand";

import { ApiError, apiRequest } from "@/kernel/api/client";
import { getCard } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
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
  const question = session.question;
  const cardIds = session.cards.map((card) => card.cardId).join(",");
  try {
    const profile = useProfileStore.getState();
    const response = await apiRequest<unknown>("/functions/v1/your-question", {
      method: "POST",
      body: JSON.stringify({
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
    });
    const reading = readQuestionReading(response);
    const current = useSessionStore.getState().session;
    const sameDraw = current?.cards.map((card) => card.cardId).join(",") === cardIds;
    if (!reading || !current || current.scheme !== "question" || current.question !== question || !sameDraw) {
      throw new Error("empty reading");
    }
    useSessionStore.setState({
      session: {
        ...current,
        cards: current.cards.map((drawn) => {
          const text = reading.find((item) => item.position === drawn.position);
          return text ? { ...drawn, shortText: text.shortText, fullText: text.fullText } : drawn;
        }),
      },
    });
    useQuestionReadingStatus.getState().setStatus("ready");
  } catch (error) {
    const signedOut = error instanceof ApiError && error.status === 401;
    useQuestionReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
  } finally {
    loading = false;
  }
}
