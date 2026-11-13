import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

type ConsentState = {
  granted: boolean;
  grant: () => void;
  revoke: () => void;
};

export const useConsentStore = createPersistedStore<ConsentState>(
  persistKey("kernel", "reading-consent"),
  (set) => ({
    granted: false,
    grant: () => set({ granted: true }),
    revoke: () => set({ granted: false }),
  }),
);
