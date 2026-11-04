import AsyncStorage from "@react-native-async-storage/async-storage";
import { create, type StateCreator } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export function persistKey(owner: string, slice: string): string {
  return `${owner}.${slice}`;
}

export function createPersistedStore<T>(
  key: string,
  initializer: StateCreator<T, [["zustand/persist", unknown]], []>,
) {
  return create<T>()(
    persist(initializer, {
      name: key,
      storage: createJSONStorage(() => AsyncStorage),
    }),
  );
}
