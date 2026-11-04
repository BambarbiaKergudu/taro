import { eventBus, type SpreadCompleted } from "@/kernel/events/bus";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

import { shouldSave, withoutEntry, type JournalEntry } from "../rules/entries";

type JournalState = {
  entries: JournalEntry[];
  save: (payload: SpreadCompleted) => void;
  remove: (id: string) => void;
};

export const useJournalStore = createPersistedStore<JournalState>(persistKey("journal", "entries"), (set) => ({
  entries: [],
  save: (payload) =>
    set((state) => {
      if (!shouldSave(state.entries, payload)) {
        return state;
      }
      const entry: JournalEntry = {
        ...payload,
        id: `${payload.completedAt}:${payload.scheme}:${state.entries.length}`,
      };
      return { entries: [entry, ...state.entries] };
    }),
  remove: (id) => set((state) => ({ entries: withoutEntry(state.entries, id) })),
}));

let listening = false;

export function startJournal(): void {
  if (listening) {
    return;
  }
  listening = true;
  eventBus.on("spread.completed", (payload) => {
    useJournalStore.getState().save(payload);
  });
}
