import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";

import { acceptAuthUrl, useAccountStore } from "@/features/account";
import { claimSpreadResume, whenSavedHydrated } from "@/features/spreads";
import { Screen } from "@/kernel/ui";

export default function AuthLink() {
  const url = Linking.useURL();

  useEffect(() => {
    let cancel = false;
    void Linking.getInitialURL().then(async (initial) => {
      if (cancel) {
        return;
      }
      acceptAuthUrl(url ?? initial);
      await whenSavedHydrated();
      if (cancel) {
        return;
      }
      const signedIn = useAccountStore.getState().session !== null;
      router.replace(signedIn ? claimSpreadResume() ?? "/" : "/");
    });
    return () => {
      cancel = true;
    };
  }, [url]);

  return <Screen>{null}</Screen>;
}
