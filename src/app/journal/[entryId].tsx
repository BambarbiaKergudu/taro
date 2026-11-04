import { useLocalSearchParams } from "expo-router";

import { JournalEntryScreen } from "@/features/journal";

export default function JournalEntryRoute() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const value = Array.isArray(entryId) ? entryId[0] : entryId;
  return <JournalEntryScreen entryId={value ?? ""} />;
}
