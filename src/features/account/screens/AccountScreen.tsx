import { StyleSheet, View } from "react-native";

import { useT } from "@/kernel/i18n/useT";
import { Button, Screen, Text } from "@/kernel/ui";

import { useAccountStore } from "../data/store";
import { ProfileForm } from "./ProfileForm";

export function AccountScreen() {
  const t = useT();
  const session = useAccountStore((state) => state.session);
  const signOut = useAccountStore((state) => state.signOut);

  return (
    <Screen scroll clearHeader={false}>
      <Text size="title">{t("account.title")}</Text>
      <ProfileForm signedIn={session !== null} />
      {session ? (
        <View style={styles.session}>
          <Button label={t("account.signOut")} variant="gradient" onPress={() => void signOut()} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  session: {
    marginTop: 12,
  },
});
