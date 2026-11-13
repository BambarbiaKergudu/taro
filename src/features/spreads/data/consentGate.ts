import { useConsentStore } from "@/kernel/consent/store";

export function blockReadingUntilConsent(setStatus: (status: "consent") => void): boolean {
  if (!useConsentStore.persist.hasHydrated()) {
    return true;
  }
  if (useConsentStore.getState().granted) {
    return false;
  }
  setStatus("consent");
  return true;
}
