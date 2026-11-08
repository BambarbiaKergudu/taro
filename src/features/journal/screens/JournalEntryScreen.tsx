import { router } from "expo-router";
import { View } from "react-native";

import { getCard, isCardId, type PositionId, type YesNo } from "@/kernel/catalog";
import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { Button, CardImage, Screen, Text } from "@/kernel/ui";

import { useJournalStore } from "../data/store";

const titleKey = {
  day: "spread.day.title",
  yesNo: "spread.yesNo.title",
  three: "spread.three.title",
  question: "spread.question.title",
} as const satisfies Record<string, DictionaryKey>;

const yesNoKey: Record<YesNo, DictionaryKey> = {
  yes: "yesNo.yes",
  no: "yesNo.no",
  caveat: "yesNo.yesWithCaveat",
};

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

export function JournalEntryScreen({ entryId }: { entryId: string }) {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const entry = useJournalStore((state) => state.entries.find((item) => item.id === entryId && !item.deletedAt));
  const remove = useJournalStore((state) => state.remove);

  if (!entry) {
    return (
      <Screen>{null}</Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ gap: 16 }}>
        <Text size="title">{t(titleKey[entry.scheme])}</Text>
        <Text tone="muted">{new Date(entry.completedAt).toLocaleDateString(locale)}</Text>
        {entry.question ? <Text>{entry.question}</Text> : null}
        {entry.cards.map((drawn) => {
          const cardId = drawn.cardId;
          const card = isCardId(cardId) ? getCard(cardId) : null;
          const position = positionKey[drawn.position];
          return (
            <View key={`${drawn.position}:${drawn.cardId}`} style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <Text tone="accent">{position ? t(position) : drawn.position}</Text>
                {drawn.position === "yesNo" && card ? <Text size="title">{t(yesNoKey[card.yesNo])}</Text> : null}
              </View>
              <Text>{card ? card.name[locale] : cardId}</Text>
              <CardImage deckId={deckId} cardId={cardId} style={{ width: "70%" }} />
              {drawn.shortText && drawn.fullText ? (
                <View style={{ gap: 8 }}>
                  <Text size="caption" tone="muted">
                    {t("spread.day.short")}
                  </Text>
                  <Text>{drawn.shortText}</Text>
                  <Text size="caption" tone="muted">
                    {t("spread.day.full")}
                  </Text>
                  <Text>{drawn.fullText}</Text>
                </View>
              ) : card ? (
                <Text>{card.readings[drawn.position as PositionId][locale]}</Text>
              ) : null}
            </View>
          );
        })}
        <Button
          label={t("journal.delete")}
          variant="gradient"
          onPress={() => {
            remove(entry.id);
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
