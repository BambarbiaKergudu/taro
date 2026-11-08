import { apiRequest } from "@/kernel/api/client";
import { eventBus } from "@/kernel/events/bus";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

import { markDeleted, shouldSave, type JournalEntry } from "../rules/entries";
import { mergeJournal, type RemoteJournalRow } from "../rules/sync";

type JournalState = {
  entries: JournalEntry[];
  save: (payload: Parameters<typeof shouldSave>[1]) => void;
  remove: (id: string) => void;
};

let userId: string | null = null;

export const useJournalStore = createPersistedStore<JournalState>(persistKey("journal", "entries"), (set) => ({
  entries: [],
  save: (payload) => {
    set((state) => {
      if (!shouldSave(state.entries, payload)) {
        return state;
      }
      const entry: JournalEntry = {
        ...payload,
        id: `${payload.completedAt}:${payload.scheme}:${state.entries.length}`,
      };
      return { entries: [entry, ...state.entries] };
    });
    void pushJournal();
  },
  remove: (id) => {
    set((state) => ({ entries: markDeleted(state.entries, id, new Date().toISOString()) }));
    void pushJournal();
  },
}));

async function pushJournal(): Promise<void> {
  if (!userId) {
    return;
  }
  const rows = useJournalStore.getState().entries.map((entry) => ({
    user_id: userId,
    id: entry.id,
    scheme: entry.scheme,
    question: entry.question ?? null,
    cards: entry.cards,
    completed_at: entry.completedAt,
    deleted_at: entry.deletedAt ?? null,
  }));
  if (rows.length === 0) {
    return;
  }
  try {
    await apiRequest("/rest/v1/journal_entries?on_conflict=user_id,id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(rows),
    });
  } catch {
    // The phone keeps its copy and tries again on the next sign-in.
  }
}

async function syncJournal(): Promise<void> {
  if (!userId) {
    return;
  }
  try {
    const remote = await apiRequest<RemoteJournalRow[]>(
      "/rest/v1/journal_entries?select=id,scheme,question,cards,completed_at,deleted_at",
    );
    useJournalStore.setState({ entries: mergeJournal(useJournalStore.getState().entries, remote) });
    await pushJournal();
  } catch {
    // The phone keeps its copy and tries again on the next sign-in.
  }
}

let listening = false;

export function startJournal(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("spread.completed", (payload) => {
    useJournalStore.getState().save(payload);
  });
  eventBus.on("session.started", (payload) => {
    userId = payload.userId;
    void syncJournal();
  });
  eventBus.on("session.ended", () => {
    userId = null;
  });
}
