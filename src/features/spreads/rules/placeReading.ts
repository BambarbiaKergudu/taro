export type ReadingText = { position: string; shortText: string; fullText: string };

export function sameSpreadDraw(
  question: string | undefined,
  cards: readonly { cardId: string }[],
  expectedQuestion: string,
  expectedCardIds: string,
): boolean {
  return question === expectedQuestion && cards.map((card) => card.cardId).join(",") === expectedCardIds;
}

export function cardsWithReading<T extends { position: string }>(cards: readonly T[], texts: readonly ReadingText[]): T[] {
  return cards.map((card) => {
    const text = texts.find((item) => item.position === card.position);
    return text ? { ...card, shortText: text.shortText, fullText: text.fullText } : card;
  });
}
