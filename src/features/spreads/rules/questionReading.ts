const positions = ["situation", "obstacle", "advice"] as const;

export type QuestionReading = { position: (typeof positions)[number]; shortText: string; fullText: string };

export function readQuestionReading(value: unknown): QuestionReading[] | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const cards = (value as { cards?: unknown }).cards;
  if (!Array.isArray(cards) || cards.length !== positions.length) {
    return null;
  }
  const byPosition = new Map<string, QuestionReading>();
  for (const item of cards) {
    if (!item || typeof item !== "object") {
      return null;
    }
    const row = item as { position?: unknown; shortText?: unknown; fullText?: unknown };
    if (typeof row.position !== "string" || typeof row.shortText !== "string" || typeof row.fullText !== "string") {
      return null;
    }
    const shortText = row.shortText.trim();
    const fullText = row.fullText.trim();
    if (!positions.includes(row.position as QuestionReading["position"]) || !shortText || !fullText) {
      return null;
    }
    byPosition.set(row.position, {
      position: row.position as QuestionReading["position"],
      shortText,
      fullText,
    });
  }
  const ordered = positions.map((position) => byPosition.get(position));
  if (ordered.some((item) => !item)) {
    return null;
  }
  return ordered as QuestionReading[];
}
