import { Modal, StyleSheet, View } from "react-native";

import { useT } from "@/kernel/i18n/useT";
import { Button, Text, useTheme } from "@/kernel/ui";

export function ReadingConsent({ onAgree, onDecline }: { onAgree: () => void; onDecline: () => void }) {
  const t = useT();
  const theme = useTheme();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDecline}>
      <View style={styles.backdrop}>
        <View style={[styles.dialog, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text size="title">{t("settings.consent.title")}</Text>
          <Text>{t("settings.consent.body")}</Text>
          <Button label={t("settings.consent.agree")} variant="gradient" onPress={onAgree} />
          <Button label={t("settings.consent.decline")} variant="gradient" onPress={onDecline} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
