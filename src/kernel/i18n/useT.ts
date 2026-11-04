import { type DictionaryKey, translate } from "./dictionary";
import { useProfileStore } from "@/kernel/profile/store";

export function useT() {
  const locale = useProfileStore((state) => state.locale);
  return (key: DictionaryKey) => translate(locale, key);
}
