import { Pressable, StyleSheet, View } from "react-native";

import { useConsentStore } from "@/kernel/consent/store";
import { useT } from "@/kernel/i18n/useT";
import { Screen, Text, useTheme } from "@/kernel/ui";

export function SettingsScreen() {
  const t = useT();
  const theme = useTheme();
  const granted = useConsentStore((state) => state.granted);
  const grant = useConsentStore((state) => state.grant);
  const revoke = useConsentStore((state) => state.revoke);

  return (
    <Screen scroll>
      <Text size="title">{t("settings.title")}</Text>
      <View style={styles.section}>
        <Text>{t("settings.reading.lead")}</Text>
        <Text tone="muted">{granted ? t("settings.reading.granted") : t("settings.reading.absent")}</Text>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: granted }}
          onPress={() => {
            if (granted) {
              revoke();
            } else {
              grant();
            }
          }}
          style={styles.row}
        >
          <Text style={styles.label}>{t("settings.reading.consent")}</Text>
          <View style={[styles.box, { borderColor: theme.accent, backgroundColor: granted ? theme.accent : "transparent" }]}>
            {granted ? <View style={[styles.tick, { borderColor: theme.background }]} /> : null}
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    gap: 12,
  },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  label: {
    flex: 1,
  },
  box: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    width: 6,
    height: 12,
    marginTop: -2,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: "40deg" }],
  },
});
