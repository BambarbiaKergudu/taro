import { type SpreadCompleted } from "@/kernel/events/bus";

export type JournalEntry = SpreadCompleted & {
  id: string;
  deletedAt?: string;
};

export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shouldSave(entries: readonly JournalEntry[], next: SpreadCompleted): boolean {
  if (next.scheme !== "day") {
    return true;
  }
  const day = localDateKey(new Date(next.completedAt));
  return !entries.some(
    (entry) => entry.scheme === "day" && localDateKey(new Date(entry.completedAt)) === day,
  );
}

export type CardAppearance = {
  entryId: string;
  scheme: JournalEntry["scheme"];
  completedAt: string;
  position: string;
  question?: string;
};

export function cardAppearances(entries: readonly JournalEntry[], cardId: string): CardAppearance[] {
  const found: CardAppearance[] = [];
  for (const entry of entries) {
    if (entry.deletedAt) {
      continue;
    }
    for (const card of entry.cards) {
      if (card.cardId !== cardId) {
        continue;
      }
      found.push({
        entryId: entry.id,
        scheme: entry.scheme,
        completedAt: entry.completedAt,
        position: card.position,
        question: entry.question,
      });
    }
  }
  return found;
}

export function repeatingCards(entries: readonly JournalEntry[]): { cardId: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    if (entry.deletedAt) {
      continue;
    }
    for (const cardId of new Set(entry.cards.map((card) => card.cardId))) {
      counts.set(cardId, (counts.get(cardId) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([cardId, count]) => ({ cardId, count }))
    .sort((left, right) => right.count - left.count || left.cardId.localeCompare(right.cardId));
}

export function visibleEntries(entries: readonly JournalEntry[]): JournalEntry[] {
  return entries.filter((entry) => !entry.deletedAt);
}

export function markDeleted(entries: readonly JournalEntry[], id: string, deletedAt: string): JournalEntry[] {
  return entries.map((entry) => (entry.id === id ? { ...entry, deletedAt } : entry));
}
