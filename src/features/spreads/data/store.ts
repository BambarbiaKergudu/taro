import { create } from "zustand";

import { cards, getCard, type CardId, type PositionId } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { useProfileStore } from "@/kernel/profile/store";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

import { localDateKey, resolveCardOfDay } from "../rules/day";
import { drawDistinct } from "../rules/draw";
import { isSavedScheme, keepSpread, spreadForBegin, useSavedSpreads } from "./pendingSpread";
import { dayProfileReady, personalCardId } from "../rules/personalDay";
import { isSchemeId, SCHEMES, type SchemeId } from "../rules/schemes";

export type DrawnCard = {
  cardId: CardId;
  position: PositionId;
  shortText?: string;
  fullText?: string;
  opened?: boolean;
};

type Session = {
  scheme: SchemeId;
  question?: string;
  cards: DrawnCard[];
  stage: "question" | "layout" | "result";
  emitted: boolean;
};

export type DayReading = { date: string; cardId: CardId; shortText: string; fullText: string };

type DayState = {
  cardOfDay: { date: string; cardId: CardId } | null;
  reading: DayReading | null;
  reportedDay: string | null;
  openedOn: string | null;
  seenOn: string | null;
  rememberDay: (value: { date: string; cardId: CardId }) => void;
  rememberReading: (value: DayReading) => void;
  markDayReported: (date: string) => void;
  markDayOpened: (date: string) => void;
  markDaySeen: (date: string) => void;
};

type SessionState = {
  session: Session | null;
  begin: (scheme: string) => void;
  ask: (question: string) => void;
  askAnother: () => void;
  reveal: (position: PositionId) => void;
  openReading: () => void;
};

const cardIds = cards.map((card) => card.id);

export const useDayStore = createPersistedStore<DayState>(persistKey("spreads", "day"), (set) => ({
  cardOfDay: null,
  reading: null,
  reportedDay: null,
  openedOn: null,
  seenOn: null,
  rememberDay: (cardOfDay) => set({ cardOfDay }),
  rememberReading: (reading) => set({ reading }),
  markDayReported: (reportedDay) => set({ reportedDay }),
  markDayOpened: (openedOn) => set({ openedOn }),
  markDaySeen: (seenOn) => set({ seenOn }),
}));

export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,
  begin: (value) => {
    if (!isSchemeId(value)) {
      set({ session: null });
      return;
    }
    if (value === "day") {
      const today = localDateKey(new Date());
      const profile = useProfileStore.getState();
      if (!dayProfileReady(profile)) {
        set({ session: null });
        return;
      }
      const resolved = resolveCardOfDay({
        ids: cardIds,
        today,
        stored: useDayStore.getState().cardOfDay,
        pick: (ids) => personalCardId(ids, profile, today),
      });
      if (!resolved.reused) {
        useDayStore.getState().rememberDay({ date: resolved.date, cardId: resolved.cardId });
      }
      set({
        session: {
          scheme: "day",
          cards: [{ cardId: resolved.cardId, position: "day" }],
          stage: "layout",
          emitted: false,
        },
      });
      return;
    }
    const saved = spreadForBegin(value, get().session);
    if (saved === "keep") {
      return;
    }
    if (saved) {
      const ready = saved.cards.every((card) => card.shortText && card.fullText);
      set({
        session: {
          scheme: value,
          question: saved.question,
          cards: saved.cards,
          stage: ready ? "result" : "layout",
          emitted: ready,
        },
      });
      return;
    }
    set({
      session: { scheme: value, cards: [], stage: "question", emitted: false },
    });
  },
  ask: (question) => {
    const session = get().session;
    const trimmed = question.trim();
    if (!session || !SCHEMES[session.scheme].asksQuestion || trimmed.length === 0) {
      return;
    }
    const positions = SCHEMES[session.scheme].positions;
    const drawn = drawDistinct(cardIds, positions.length, Math.random);
    set({
      session: {
        ...session,
        question: trimmed,
        cards: positions.map((position, index) => {
          const cardId = drawn[index];
          if (!cardId) {
            throw new Error("The draw is shorter than the scheme");
          }
          return { cardId, position };
        }),
        stage: "layout",
      },
    });
  },
  askAnother: () => {
    const session = get().session;
    if (!session || !isSavedScheme(session.scheme)) {
      return;
    }
    useSavedSpreads.getState().clear(session.scheme);
    set({ session: { scheme: session.scheme, cards: [], stage: "question", emitted: false } });
  },
  reveal: (position) => {
    const session = get().session;
    if (!session || session.cards.every((card) => card.position !== position || card.opened)) {
      return;
    }
    set({
      session: {
        ...session,
        cards: session.cards.map((card) => (card.position === position ? { ...card, opened: true } : card)),
      },
    });
  },
  openReading: () => {
    const session = get().session;
    if (!session || session.cards.length === 0 || session.emitted) {
      return;
    }
    const today = localDateKey(new Date());
    const reading = useDayStore.getState().reading;
    const dayReading = session.scheme === "day" && reading?.date === today ? reading : null;
    if (session.scheme === "day" && !dayReading) {
      return;
    }
    if (
      (session.scheme === "yesNo" || session.scheme === "three" || session.scheme === "question") &&
      session.cards.some((card) => !card.shortText || !card.fullText)
    ) {
      return;
    }
    const alreadyReported = session.scheme === "day" && useDayStore.getState().reportedDay === today;
    if (!alreadyReported) {
      eventBus.emit("spread.completed", {
        scheme: session.scheme,
        question: session.question,
        cards: session.cards.map((card) =>
          dayReading && card.cardId === dayReading.cardId
            ? { ...card, shortText: dayReading.shortText, fullText: dayReading.fullText }
            : card,
        ),
        completedAt: new Date().toISOString(),
      });
      if (session.scheme === "day") {
        useDayStore.getState().markDayReported(today);
      }
    }
    set({ session: { ...session, stage: "result", emitted: true } });
  },
}));

export function cardFor(id: CardId) {
  return getCard(id);
}

useSessionStore.subscribe((state) => {
  keepSpread(state.session);
});
