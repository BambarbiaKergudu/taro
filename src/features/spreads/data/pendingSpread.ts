import { isCardId, type CardId, type PositionId } from "@/kernel/catalog";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

import { openingSavedSpread } from "../rules/pendingSpread";
import { SCHEMES } from "../rules/schemes";

export type SavedScheme = "yesNo" | "three" | "question";

export type SavedSpread = {
  question: string;
  cards: { cardId: CardId; position: PositionId; shortText?: string; fullText?: string; opened?: boolean }[];
};

type SavedState = {
  byScheme: Partial<Record<SavedScheme, SavedSpread>>;
  returnScheme: SavedScheme | null;
  save: (scheme: SavedScheme, spread: SavedSpread) => void;
  clear: (scheme: SavedScheme) => void;
  markReturn: (scheme: SavedScheme) => void;
  takeReturn: () => SavedScheme | null;
};

export const useSavedSpreads = createPersistedStore<SavedState>(persistKey("spreads", "saved"), (set, get) => ({
  byScheme: {},
  returnScheme: null,
  save: (scheme, spread) => set({ byScheme: { ...get().byScheme, [scheme]: spread } }),
  clear: (scheme) => {
    const byScheme = { ...get().byScheme };
    delete byScheme[scheme];
    set({ byScheme, returnScheme: get().returnScheme === scheme ? null : get().returnScheme });
  },
  markReturn: (scheme) => set({ returnScheme: scheme }),
  takeReturn: () => {
    const scheme = get().returnScheme;
    set({ returnScheme: null });
    return scheme;
  },
}));

export function isSavedScheme(scheme: string): scheme is SavedScheme {
  return scheme === "yesNo" || scheme === "three" || scheme === "question";
}

export function keepSpread(session: {
  scheme: string;
  question?: string;
  stage: string;
  cards: { cardId: CardId; position: PositionId; shortText?: string; fullText?: string; opened?: boolean }[];
} | null): void {
  if (!session || !isSavedScheme(session.scheme) || session.stage === "question" || !session.question || session.cards.length === 0) {
    return;
  }
  useSavedSpreads.getState().save(session.scheme, {
    question: session.question,
    cards: session.cards.map((card) => ({
      cardId: card.cardId,
      position: card.position,
      shortText: card.shortText,
      fullText: card.fullText,
      opened: card.opened,
    })),
  });
}

export function claimSpreadResume(): `/spread/${SavedScheme}` | null {
  const scheme = useSavedSpreads.getState().takeReturn();
  if (!scheme || !useSavedSpreads.getState().byScheme[scheme]) {
    return null;
  }
  return `/spread/${scheme}`;
}

export function whenSavedHydrated(): Promise<void> {
  if (useSavedSpreads.persist.hasHydrated()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const stop = useSavedSpreads.persist.onFinishHydration(() => {
      stop();
      resolve();
    });
  });
}

export function spreadForBegin(scheme: string, session: { scheme: string; question?: string; cards: readonly { cardId: string; position: string }[] } | null): SavedSpread | "keep" | null {
  if (!isSavedScheme(scheme)) {
    return null;
  }
  const saved = useSavedSpreads.getState().byScheme[scheme];
  const valid = Boolean(
    saved &&
      saved.cards.length === SCHEMES[scheme].positions.length &&
      saved.cards.every((card, index) => card.position === SCHEMES[scheme].positions[index] && isCardId(card.cardId)),
  );
  const action = openingSavedSpread({
    hasSaved: valid,
    sameCards: Boolean(
      valid &&
        saved &&
        session?.scheme === scheme &&
        session.question === saved.question &&
        session.cards.length === saved.cards.length &&
        session.cards.every((card, index) => card.cardId === saved.cards[index]?.cardId && card.position === saved.cards[index]?.position),
    ),
  });
  if (action === "keep") {
    return "keep";
  }
  if (action === "restore" && saved) {
    return saved;
  }
  return null;
}
