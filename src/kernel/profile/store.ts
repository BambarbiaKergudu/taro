import { type Locale } from "@/kernel/i18n/dictionary";
import { deviceLocale } from "@/kernel/i18n/locale";
import { DEFAULT_DECK_ID } from "@/kernel/images/cards";
import { createPersistedStore, persistKey } from "@/kernel/store/createSlice";

export type Gender = "female" | "male";

type ProfileState = {
  locale: Locale;
  deckId: string;
  name: string;
  email: string;
  gender: Gender | null;
  birthYear: number | null;
  birthMonth: number | null;
  birthDay: number | null;
  birthHour: number | null;
  birthMinute: number | null;
  latitude: number | null;
  longitude: number | null;
  setLocale: (locale: Locale) => void;
  setName: (name: string) => void;
  setEmail: (email: string) => void;
  setGender: (gender: Gender | null) => void;
  setBirthYear: (birthYear: number | null) => void;
  setBirthMonth: (birthMonth: number | null) => void;
  setBirthDay: (birthDay: number | null) => void;
  setBirthHour: (birthHour: number | null) => void;
  setBirthMinute: (birthMinute: number | null) => void;
  setLatitude: (latitude: number | null) => void;
  setLongitude: (longitude: number | null) => void;
};

export const useProfileStore = createPersistedStore<ProfileState>(
  persistKey("kernel", "profile"),
  (set) => ({
    locale: deviceLocale(),
    deckId: DEFAULT_DECK_ID,
    name: "",
    email: "",
    gender: null,
    birthYear: null,
    birthMonth: null,
    birthDay: null,
    birthHour: null,
    birthMinute: null,
    latitude: null,
    longitude: null,
    setLocale: (locale) => set({ locale }),
    setName: (name) => set({ name }),
    setEmail: (email) => set({ email }),
    setGender: (gender) => set({ gender }),
    setBirthYear: (birthYear) => set({ birthYear }),
    setBirthMonth: (birthMonth) => set({ birthMonth }),
    setBirthDay: (birthDay) => set({ birthDay }),
    setBirthHour: (birthHour) => set({ birthHour }),
    setBirthMinute: (birthMinute) => set({ birthMinute }),
    setLatitude: (latitude) => set({ latitude }),
    setLongitude: (longitude) => set({ longitude }),
  }),
);
