import { useLocalSearchParams } from "expo-router";

import { JournalRepeatScreen } from "@/features/journal";

export default function JournalRepeatRoute() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const value = Array.isArray(cardId) ? cardId[0] : cardId;
  return <JournalRepeatScreen cardId={value ?? ""} />;
}
