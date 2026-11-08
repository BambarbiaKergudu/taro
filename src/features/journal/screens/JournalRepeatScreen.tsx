import { router } from "expo-router";
import { View } from "react-native";

import { getCard, isCardId, type PositionId } from "@/kernel/catalog";
import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { Button, CardImage, Screen, Text } from "@/kernel/ui";

import { useJournalStore } from "../data/store";
import { cardAppearances, visibleEntries } from "../rules/entries";

const titleKey = {
  day: "spread.day.title",
  yesNo: "spread.yesNo.title",
  three: "spread.three.title",
  question: "spread.question.title",
} as const satisfies Record<string, DictionaryKey>;

const positionKey: Record<string, DictionaryKey> = {
  day: "position.day",
  yesNo: "position.yesNo",
  past: "position.past",
  present: "position.present",
  future: "position.future",
  situation: "position.situation",
  obstacle: "position.obstacle",
  advice: "position.advice",
};

export function JournalRepeatScreen({ cardId }: { cardId: string }) {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const entries = visibleEntries(useJournalStore((state) => state.entries));
  const appearances = cardAppearances(entries, cardId);
  const card = isCardId(cardId) ? getCard(cardId) : null;

  return (
    <Screen scroll>
      <View style={{ gap: 20 }}>
        <CardImage deckId={deckId} cardId={cardId} style={{ width: "70%" }} />
        <Text size="title">{card ? card.name[locale] : cardId}</Text>
        {appearances.map((appearance) => {
          const position = positionKey[appearance.position];
          const reading =
            card && position ? card.readings[appearance.position as PositionId][locale] : null;
          return (
            <View key={`${appearance.entryId}:${appearance.position}`} style={{ gap: 8 }}>
              <Text tone="accent">
                {`${new Date(appearance.completedAt).toLocaleDateString(locale)} · ${t(titleKey[appearance.scheme])}`}
              </Text>
              {position ? <Text>{t(position)}</Text> : null}
              {appearance.question ? <Text tone="muted">{appearance.question}</Text> : null}
              {reading ? <Text>{reading}</Text> : null}
              <Button
                label={t("journal.pastReadings")}
                variant="gradient"
                onPress={() => router.push(`/journal/${encodeURIComponent(appearance.entryId)}`)}
              />
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
