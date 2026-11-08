export type StoredDayReading = {
  cardId: string;
  shortText: string;
  fullText: string;
};

export function readDayReading(value: unknown): StoredDayReading | { cardId: string; mismatch: true } | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const body = value as { cardId?: unknown; shortText?: unknown; fullText?: unknown; mismatch?: unknown };
  if (typeof body.cardId !== "string" || body.cardId.trim().length === 0) {
    return null;
  }
  if (body.mismatch === true) {
    return { cardId: body.cardId, mismatch: true };
  }
  if (typeof body.shortText !== "string" || typeof body.fullText !== "string") {
    return null;
  }
  const shortText = body.shortText.trim();
  const fullText = body.fullText.trim();
  if (!shortText || !fullText) {
    return null;
  }
  return { cardId: body.cardId, shortText, fullText };
}
