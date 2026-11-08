import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";

import { acceptAuthUrl } from "@/features/account";
import { Screen } from "@/kernel/ui";

export default function AuthLink() {
  const url = Linking.useURL();

  useEffect(() => {
    let cancel = false;
    void Linking.getInitialURL().then((initial) => {
      if (cancel) {
        return;
      }
      acceptAuthUrl(url ?? initial);
      router.replace("/");
    });
    return () => {
      cancel = true;
    };
  }, [url]);

  return <Screen>{null}</Screen>;
}
