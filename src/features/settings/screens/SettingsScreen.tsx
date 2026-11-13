import { StyleSheet, View } from "react-native";

import { useConsentStore } from "@/kernel/consent/store";
import { useT } from "@/kernel/i18n/useT";
import { Button, Screen, Text } from "@/kernel/ui";

export function SettingsScreen() {
  const t = useT();
  const granted = useConsentStore((state) => state.granted);
  const revoke = useConsentStore((state) => state.revoke);

  return (
    <Screen scroll>
      <Text size="title">{t("settings.title")}</Text>
      <View style={styles.section}>
        <Text>{t("settings.reading.lead")}</Text>
        <Text tone="muted">{granted ? t("settings.reading.granted") : t("settings.reading.absent")}</Text>
        {granted ? <Button label={t("settings.reading.revoke")} variant="gradient" onPress={revoke} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    gap: 12,
  },
});
