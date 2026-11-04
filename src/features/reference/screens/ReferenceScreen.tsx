import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { cards, type Card } from "@/kernel/catalog";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { CardGrid, CardImage, Screen, Text } from "@/kernel/ui";

export function ReferenceScreen() {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const majors = cards.filter((card) => card.arcana === "major");
  const minors = cards.filter((card) => card.arcana === "minor");
  const [open, setOpen] = useState({ major: false, minor: false });

  return (
    <Screen>
      <CardGrid
        sections={[
          { key: "major", title: t("reference.major"), data: open.major ? majors : [] },
          { key: "minor", title: t("reference.minor"), data: open.minor ? minors : [] },
        ]}
        isSectionOpen={(key) => (key === "major" ? open.major : key === "minor" ? open.minor : false)}
        onPressSection={(key) => {
          if (key !== "major" && key !== "minor") {
            return;
          }
          setOpen((current) => ({ ...current, [key]: !current[key] }));
        }}
        keyExtractor={(card) => card.id}
        header={<Text size="title">{t("nav.reference")}</Text>}
        onPressItem={(card) => router.push(`/reference/${card.id}`)}
        renderItem={(card: Card) => (
          <View style={{ gap: 6 }}>
            <CardImage deckId={deckId} cardId={card.id} />
            <Text size="caption">{card.name[locale]}</Text>
          </View>
        )}
      />
    </Screen>
  );
}
