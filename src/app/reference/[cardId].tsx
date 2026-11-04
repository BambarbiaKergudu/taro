import { useLocalSearchParams } from "expo-router";

import { ReferenceCardScreen } from "@/features/reference";

export default function ReferenceCardRoute() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const value = Array.isArray(cardId) ? cardId[0] : cardId;
  return <ReferenceCardScreen cardId={value ?? ""} />;
}
