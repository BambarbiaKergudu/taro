import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { CardImage } from "./CardImage";

type FlipCardProps = {
  deckId: string;
  cardId: string;
  style?: StyleProp<ViewStyle>;
  startsOpen?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  onOpenPress?: () => void;
};

export function FlipCard({ deckId, cardId, style, startsOpen = false, onRevealedChange, onOpenPress }: FlipCardProps) {
  const rotation = useSharedValue(startsOpen ? 0 : 180);

  const tap = Gesture.Tap().onEnd(() => {
    if (rotation.value < 90) {
      if (onOpenPress) {
        runOnJS(onOpenPress)();
      }
      return;
    }
    rotation.value = withTiming(0, { duration: 420 });
    if (onRevealedChange) {
      runOnJS(onRevealedChange)(true);
    }
  });

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${rotation.value}deg` }],
    backfaceVisibility: "hidden",
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${rotation.value + 180}deg` }],
    backfaceVisibility: "hidden",
  }));

  return (
    <GestureDetector gesture={tap}>
      <View style={[styles.wrap, style]}>
        <Animated.View style={[styles.face, backStyle]}>
          <CardImage deckId={deckId} face="back" />
        </Animated.View>
        <Animated.View style={[styles.face, styles.front, frontStyle]}>
          <CardImage deckId={deckId} cardId={cardId} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    aspectRatio: 2 / 3,
  },
  face: {
    ...StyleSheet.absoluteFill,
  },
  front: {
    zIndex: 1,
  },
});
