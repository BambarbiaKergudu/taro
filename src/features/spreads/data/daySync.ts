import { create } from "zustand";

import { ApiError, apiRequest } from "@/kernel/api/client";
import { getCard, isCardId, type CardId } from "@/kernel/catalog";
import { eventBus } from "@/kernel/events/bus";
import { type Locale } from "@/kernel/i18n/dictionary";
import { useProfileStore } from "@/kernel/profile/store";

import { blockReadingUntilConsent } from "./consentGate";
import { requestModelReading, waitBeforeReadingError } from "./readingRequest";
import { readDayReading } from "../rules/dayReading";
import { reconcileDay, type DayRecord } from "../rules/daySync";
import { dayProfileReady } from "../rules/personalDay";
import { useDayStore, useSessionStore } from "./store";

type RemoteDay = {
  local_date: string;
  card_id: string;
  opened: boolean;
  short_text: string | null;
  full_text: string | null;
};

type ReadingStatus = "idle" | "loading" | "ready" | "error" | "signedOut" | "consent";

export const useDayReadingStatus = create<{ status: ReadingStatus; setStatus: (status: ReadingStatus) => void }>(
  (set) => ({
    status: "idle",
    setStatus: (status) => set({ status }),
  }),
);

let userId: string | null = null;
let listening = false;
let syncing = false;

function localRecord(): DayRecord | null {
  const stored = useDayStore.getState();
  if (!stored.cardOfDay) {
    return null;
  }
  const reading = stored.reading?.date === stored.cardOfDay.date && stored.reading.cardId === stored.cardOfDay.cardId
    ? stored.reading
    : null;
  return {
    date: stored.cardOfDay.date,
    cardId: stored.cardOfDay.cardId,
    opened: stored.openedOn === stored.cardOfDay.date,
    shortText: reading?.shortText ?? null,
    fullText: reading?.fullText ?? null,
  };
}

function adopt(next: DayRecord): void {
  if (!isCardId(next.cardId)) {
    return;
  }
  useDayStore.getState().rememberDay({ date: next.date, cardId: next.cardId });
  const session = useSessionStore.getState().session;
  if (session?.scheme === "day") {
    useSessionStore.setState({
      session: { ...session, cards: [{ cardId: next.cardId, position: "day" }] },
    });
  }
  if (next.opened) {
    useDayStore.getState().markDayOpened(next.date);
    useDayStore.getState().markDaySeen(next.date);
  }
  if (next.shortText && next.fullText) {
    useDayStore.getState().rememberReading({
      date: next.date,
      cardId: next.cardId,
      shortText: next.shortText,
      fullText: next.fullText,
    });
    useDayReadingStatus.getState().setStatus("ready");
  }
}

async function syncDay(): Promise<void> {
  const profile = useProfileStore.getState();
  const local = localRecord();
  if (syncing || !userId || !local || !useProfileStore.persist.hasHydrated() || !dayProfileReady(profile)) {
    return;
  }
  syncing = true;
  const started = Date.now();
  const hadReading = Boolean(local.shortText && local.fullText);
  if (!hadReading) {
    useDayReadingStatus.getState().setStatus("loading");
  }
  try {
    const remoteRows = await apiRequest<RemoteDay[]>(
      `/rest/v1/cards_of_day?select=local_date,card_id,opened,short_text,full_text&local_date=eq.${local.date}`,
    );
    const remote = remoteRows[0] ? remoteRecord(remoteRows[0]) : null;
    const result = reconcileDay(local, remote);
    if (result.next) {
      adopt(result.next);
    }
    const current = result.next ?? local;
    if ((!current.shortText || !current.fullText) && isCardId(current.cardId)) {
      if (blockReadingUntilConsent((status) => useDayReadingStatus.getState().setStatus(status))) {
        return;
      }
      await requestReading(current.date, current.cardId, profile.locale);
    }
    const saved = localRecord();
    if (saved?.opened && (result.markOpened || !remote)) {
      await apiRequest(`/rest/v1/cards_of_day?local_date=eq.${saved.date}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ opened: true }),
      });
    }
  } catch (error) {
    const signedOut = error instanceof ApiError && error.status === 401;
    if (!localRecord()?.shortText) {
      if (!signedOut) {
        await waitBeforeReadingError(started);
      }
      useDayReadingStatus.getState().setStatus(signedOut ? "signedOut" : "error");
    }
  } finally {
    syncing = false;
  }
}

async function requestReading(localDate: string, cardId: CardId, locale: Locale): Promise<void> {
  const first = await ask(localDate, cardId, locale);
  if (!first || !isCardId(first.cardId)) {
    throw new Error("empty reading");
  }
  if ("mismatch" in first) {
    adopt({ date: localDate, cardId: first.cardId, opened: localRecord()?.opened ?? false, shortText: null, fullText: null });
    const second = await ask(localDate, first.cardId, locale);
    if (!second || "mismatch" in second || !isCardId(second.cardId)) {
      throw new Error("card mismatch");
    }
    adopt({ date: localDate, cardId: second.cardId, opened: localRecord()?.opened ?? false, shortText: second.shortText, fullText: second.fullText });
    return;
  }
  adopt({
    date: localDate,
    cardId: first.cardId,
    opened: localRecord()?.opened ?? false,
    shortText: first.shortText,
    fullText: first.fullText,
  });
}

async function ask(localDate: string, cardId: CardId, locale: Locale) {
  const profile = useProfileStore.getState();
  const card = getCard(cardId);
  const response = await requestModelReading<unknown>(
    "/functions/v1/card-of-day",
    JSON.stringify({
      localDate,
      locale,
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
        id: card.id,
        name: card.name[locale],
        shortMeaning: card.shortMeaning[locale],
        symbolism: card.symbolism[locale],
      },
    }),
  );
  return readDayReading(response);
}

function remoteRecord(row: RemoteDay): DayRecord {
  return {
    date: row.local_date,
    cardId: row.card_id,
    opened: row.opened,
    shortText: row.short_text,
    fullText: row.full_text,
  };
}

export function refreshDayReading(): void {
  void syncDay();
}

export function startDaySync(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("session.ready", (payload) => {
    userId = payload.userId;
    if (!payload.userId) {
      useDayReadingStatus.getState().setStatus("signedOut");
      return;
    }
    if (useDayReadingStatus.getState().status === "signedOut") {
      useDayReadingStatus.getState().setStatus("idle");
    }
    void syncDay();
  });
  eventBus.on("session.ended", () => {
    userId = null;
  });
  useDayStore.subscribe(() => {
    if (userId) {
      void syncDay();
    }
  });
  if (useProfileStore.persist.hasHydrated()) {
    return;
  }
  useProfileStore.persist.onFinishHydration(() => {
    if (userId) {
      void syncDay();
    }
  });
}
