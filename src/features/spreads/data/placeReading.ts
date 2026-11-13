import { cardsWithReading, sameSpreadDraw, type ReadingText } from "../rules/placeReading";
import { useSavedSpreads, type SavedScheme } from "./pendingSpread";
import { useSessionStore } from "./store";

export function placeReading(scheme: SavedScheme, question: string, cardIds: string, texts: readonly ReadingText[]): boolean {
  const saved = useSavedSpreads.getState().byScheme[scheme];
  const savedMatches = Boolean(saved && sameSpreadDraw(saved.question, saved.cards, question, cardIds));
  if (saved && savedMatches) {
    useSavedSpreads.getState().save(scheme, { ...saved, cards: cardsWithReading(saved.cards, texts) });
  }

  const current = useSessionStore.getState().session;
  const sessionMatches = Boolean(
    current && current.scheme === scheme && sameSpreadDraw(current.question, current.cards, question, cardIds),
  );
  if (current && sessionMatches) {
    useSessionStore.setState({
      session: { ...current, cards: cardsWithReading(current.cards, texts) },
    });
  }
  return savedMatches || sessionMatches;
}
