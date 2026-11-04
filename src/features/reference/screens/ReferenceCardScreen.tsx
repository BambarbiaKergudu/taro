import { Pressable, StyleSheet, View } from "react-native";

import { getCard, isCardId } from "@/kernel/catalog";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { CardImage, Screen, Text, useZoomCard } from "@/kernel/ui";

export function ReferenceCardScreen({ cardId }: { cardId: string }) {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const zoom = useZoomCard(deckId, cardId);

  if (!isCardId(cardId)) {
    return (
      <Screen>
        <Text size="title">{t("nav.reference")}</Text>
      </Screen>
    );
  }

  const card = getCard(cardId);
  return (
    <View style={styles.fill}>
      <Screen scroll>
        <View style={{ gap: 16 }}>
          <Text size="title" style={styles.name}>
            {card.name[locale]}
          </Text>
          <Pressable onLayout={zoom.onLayout} onPress={zoom.open} style={styles.card}>
            <CardImage deckId={deckId} cardId={card.id} />
          </Pressable>
          <Text tone="accent" style={styles.heading}>
            {t("reference.shortMeaning")}
          </Text>
          <Text>{card.shortMeaning[locale]}</Text>
          <Text tone="accent" style={styles.heading}>
            {t("reference.symbolism")}
          </Text>
          <Text>{card.symbolism[locale]}</Text>
        </View>
      </Screen>
      {zoom.overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  card: {
    width: "70%",
    alignSelf: "center",
  },
  name: {
    textAlign: "center",
  },
  heading: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
  },
});
