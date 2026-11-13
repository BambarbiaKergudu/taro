import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useT } from "@/kernel/i18n/useT";
import { Text } from "@/kernel/ui";

import { useAccountStore } from "../data/store";

export function AppleSignIn() {
  const t = useT();
  const signIn = useAccountStore((state) => state.signInWithApple);
  const [available, setAvailable] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    void AppleAuthentication.isAvailableAsync().then(setAvailable);
  }, []);

  if (!available) {
    return null;
  }

  return (
    <View style={styles.block}>
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
        cornerRadius={12}
        style={styles.button}
        onPress={() => {
          setFailed(false);
          void signInWithApple(signIn, () => setFailed(true));
        }}
      />
      {failed ? <Text tone="danger">{t("account.failed")}</Text> : null}
    </View>
  );
}

async function signInWithApple(
  signIn: (identityToken: string, nonce: string) => Promise<void>,
  fail: () => void,
): Promise<void> {
  try {
    const nonce = await randomNonce();
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
    if (!credential.identityToken) {
      fail();
      return;
    }
    await signIn(credential.identityToken, nonce);
    if (router.canGoBack()) {
      router.back();
    }
  } catch (error) {
    if (canceled(error)) {
      return;
    }
    fail();
  }
}

async function randomNonce(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(32);
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz-._";
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function canceled(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ERR_REQUEST_CANCELED";
}

const styles = StyleSheet.create({
  block: {
    marginTop: 12,
    gap: 12,
  },
  button: {
    width: "100%",
    height: 44,
  },
});
