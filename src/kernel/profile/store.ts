import { type Locale } from "@/kernel/i18n/dictionary";
import { deviceLocale } from "@/kernel/i18n/locale";
import { DEFAULT_DECK_ID } from "@/kernel/images/cards";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

type ProfileState = {
  locale: Locale;
  deckId: string;
  setLocale: (locale: Locale) => void;
};

export const useProfileStore = createPersistedStore<ProfileState>(
  persistKey("kernel", "profile"),
  (set) => ({
    locale: deviceLocale(),
    deckId: DEFAULT_DECK_ID,
    setLocale: (locale) => set({ locale }),
  }),
);
