import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getCard, isCardId } from "@/kernel/catalog";
import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { Button, CardImage, Screen, Text } from "@/kernel/ui";

import { useJournalStore } from "../data/store";
import { repeatingCards } from "../rules/entries";

const titleKey = {
  day: "spread.day.title",
  yesNo: "spread.yesNo.title",
  three: "spread.three.title",
  question: "spread.question.title",
} as const satisfies Record<string, DictionaryKey>;

export function JournalScreen() {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const entries = useJournalStore((state) => state.entries);
  const [page, setPage] = useState<"entries" | "repeats">("entries");
  const repeats = repeatingCards(entries);
  const insets = useSafeAreaInsets();

  return (
    <Screen bleedBottom>
      <View style={styles.tabs}>
        <Text size="title">{t("nav.journal")}</Text>
        <View style={styles.row}>
          <Button
            label={t("journal.pastReadings")}
            variant="gradient"
            selected={page === "entries"}
            onPress={() => setPage("entries")}
            style={styles.tab}
          />
          <Button
            label={t("journal.repeatingCards")}
            variant="gradient"
            selected={page === "repeats"}
            onPress={() => setPage("repeats")}
            style={styles.tab}
          />
        </View>
      </View>
      <ScrollView
        style={styles.list}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 16 }]}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
      >
        {page === "entries" && entries.length === 0 ? <Text tone="muted">{t("journal.empty")}</Text> : null}
        {page === "entries"
          ? entries.map((entry) => (
              <Button
                key={entry.id}
                label={`${new Date(entry.completedAt).toLocaleDateString(locale)} · ${t(titleKey[entry.scheme])}`}
                variant="gradient"
                onPress={() => router.push(`/journal/${encodeURIComponent(entry.id)}`)}
                style={styles.entry}
              />
            ))
          : null}
        {page === "repeats" && repeats.length === 0 ? <Text tone="muted">{t("journal.noRepeats")}</Text> : null}
        {page === "repeats"
          ? repeats.map((repeat) => {
              const name = isCardId(repeat.cardId) ? getCard(repeat.cardId).name[locale] : repeat.cardId;
              return (
                <Pressable
                  key={repeat.cardId}
                  accessibilityRole="button"
                  onPress={() => router.push(`/journal/card/${encodeURIComponent(repeat.cardId)}`)}
                  style={styles.repeat}
                >
                  <CardImage deckId={deckId} cardId={repeat.cardId} style={styles.repeatImage} />
                  <Text>{name}</Text>
                  <Text tone="muted">{`${t("journal.count")}: ${repeat.count}`}</Text>
                </Pressable>
              );
            })
          : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    gap: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  tab: {
    flex: 1,
  },
  list: {
    flex: 1,
    marginTop: 12,
  },
  listContent: {
    gap: 16,
    paddingBottom: 16,
  },
  entry: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  repeat: {
    gap: 8,
  },
  repeatImage: {
    width: "40%",
  },
});
