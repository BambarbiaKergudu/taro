import { useLocalSearchParams } from "expo-router";

import { SpreadFlowScreen } from "@/features/spreads";

export default function SpreadRoute() {
  const { scheme } = useLocalSearchParams<{ scheme: string }>();
  const value = Array.isArray(scheme) ? scheme[0] : scheme;
  return <SpreadFlowScreen scheme={value ?? ""} />;
}
