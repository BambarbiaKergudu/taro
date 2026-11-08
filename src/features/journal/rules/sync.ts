import { type JournalEntry } from "./entries";

export type RemoteJournalRow = {
  id: string;
  scheme: JournalEntry["scheme"];
  question: string | null;
  cards: JournalEntry["cards"];
  completed_at: string;
  deleted_at: string | null;
};

function fromRow(row: RemoteJournalRow): JournalEntry {
  return {
    id: row.id,
    scheme: row.scheme,
    question: row.question ?? undefined,
    cards: row.cards,
    completedAt: row.completed_at,
    deletedAt: row.deleted_at ?? undefined,
  };
}

export function mergeJournal(local: readonly JournalEntry[], remote: readonly RemoteJournalRow[]): JournalEntry[] {
  const byId = new Map(local.map((entry) => [entry.id, entry]));
  for (const row of remote) {
    const incoming = fromRow(row);
    const current = byId.get(incoming.id);
    if (!current) {
      byId.set(incoming.id, incoming);
      continue;
    }
    const deletedAt = current.deletedAt ?? incoming.deletedAt;
    byId.set(incoming.id, deletedAt ? { ...incoming, deletedAt } : incoming);
  }
  return [...byId.values()].sort((left, right) => right.completedAt.localeCompare(left.completedAt));
}
