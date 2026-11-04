import type { ImageSource } from "expo-image";

import { deckBack, deckFaces } from "./pcs-1909";

export const DEFAULT_DECK_ID = "pcs-1909";

export function getCardImage(deckId: string, cardId: string): ImageSource {
  if (deckId !== DEFAULT_DECK_ID) {
    return deckBack;
  }
  return deckFaces[cardId] ?? deckBack;
}

export function getCardBack(_deckId: string): ImageSource {
  return deckBack;
}
