import { useEffect, useState } from "react";
import { BackHandler, Modal, StyleSheet, View } from "react-native";
import { useNavigation } from "expo-router";

import { useT } from "@/kernel/i18n/useT";
import { Button, Screen, Text, useTheme } from "@/kernel/ui";

import { useAccountStore } from "../data/store";
import { AppleSignIn } from "./AppleSignIn";
import { ProfileForm } from "./ProfileForm";

export function AccountScreen() {
  const t = useT();
  const theme = useTheme();
  const navigation = useNavigation();
  const session = useAccountStore((state) => state.session);
  const signOut = useAccountStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) {
      return;
    }
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => true);
    const blockLeave = (
      navigation as unknown as {
        addListener: (event: "beforeRemove", handler: (event: { preventDefault: () => void }) => void) => () => void;
      }
    ).addListener("beforeRemove", (event) => {
      event.preventDefault();
    });
    return () => {
      subscription.remove();
      blockLeave();
    };
  }, [confirming, navigation]);

  return (
    <Screen scroll clearHeader={false}>
      <Text size="title">{t("account.title")}</Text>
      <ProfileForm />
      {session ? (
        <View style={styles.session}>
          <Text>{session.email ? `${t("account.signedIn")} · ${session.email}` : t("account.signedIn")}</Text>
          <Button label={t("account.signOut")} variant="gradient" onPress={() => setConfirming(true)} />
        </View>
      ) : (
        <AppleSignIn />
      )}
      <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => undefined}>
        <View style={styles.backdrop}>
          <View style={[styles.dialog, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text size="title">{t("account.signOutAsk")}</Text>
            <Button
              label={t("yesNo.yes")}
              variant="gradient"
              onPress={() => {
                setConfirming(false);
                void signOut();
              }}
            />
            <Button label={t("yesNo.no")} variant="gradient" onPress={() => setConfirming(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  session: {
    marginTop: 12,
    gap: 12,
  },
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(7, 11, 24, 0.72)",
  },
  dialog: {
    width: "100%",
    gap: 16,
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
  },
});
