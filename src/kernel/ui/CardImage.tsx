import { Image, type ImageSource } from "expo-image";
import { StyleSheet, type StyleProp, type ImageStyle } from "react-native";

import { getCardBack, getCardImage } from "@/kernel/images/cards";

type CardImageProps = {
  deckId: string;
  cardId?: string;
  face?: "front" | "back";
  style?: StyleProp<ImageStyle>;
};

export function CardImage({ deckId, cardId, face = "front", style }: CardImageProps) {
  const source: ImageSource =
    face === "back" || !cardId ? getCardBack(deckId) : getCardImage(deckId, cardId);
  return (
    <Image
      source={source}
      contentFit="cover"
      cachePolicy="memory-disk"
      style={[styles.image, style]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: 8,
  },
});
