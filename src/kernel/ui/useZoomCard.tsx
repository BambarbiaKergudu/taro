import { type ReactNode, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { CardImage } from "./CardImage";

type Frame = { x: number; y: number; width: number; height: number };

export function useZoomCard(deckId: string, cardId: string) {
  const screen = useWindowDimensions();
  const placed = useRef<Frame | null>(null);
  const generation = useRef(0);
  const [zoom, setZoom] = useState<{ frame: Frame; phase: "open" | "close" } | null>(null);
  const grow = useSharedValue(0);
  const origin = useSharedValue<Frame>({ x: 0, y: 0, width: 1, height: 1 });
  const destination = useSharedValue<Frame>({ x: 0, y: 0, width: 1, height: 1 });

  const finishClose = (token: number) => {
    if (token === generation.current) {
      setZoom(null);
    }
  };

  useEffect(() => {
    if (!zoom) {
      return;
    }
    const token = generation.current + 1;
    generation.current = token;
    if (zoom.phase === "open") {
      let width = screen.width * 0.9;
      let height = width * 1.5;
      if (height > screen.height * 0.9) {
        height = screen.height * 0.9;
        width = height / 1.5;
      }
      origin.value = zoom.frame;
      destination.value = {
        x: (screen.width - width) / 2,
        y: (screen.height - height) / 2,
        width,
        height,
      };
      grow.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      return;
    }
    grow.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) {
        runOnJS(finishClose)(token);
      }
    });
  }, [destination, grow, origin, screen.height, screen.width, zoom]);

  const grownStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: origin.value.x + (destination.value.x - origin.value.x) * grow.value,
    top: origin.value.y + (destination.value.y - origin.value.y) * grow.value,
    width: origin.value.width + (destination.value.width - origin.value.width) * grow.value,
    height: origin.value.height + (destination.value.height - origin.value.height) * grow.value,
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: grow.value,
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const node = event.currentTarget as {
      measureInWindow?: (callback: (x: number, y: number, width: number, height: number) => void) => void;
    };
    node.measureInWindow?.((x, y, width, height) => {
      placed.current = { x, y, width, height };
    });
  };

  const open = () => {
    if (!placed.current || zoom) {
      return;
    }
    setZoom({ frame: placed.current, phase: "open" });
  };

  const close = () => {
    setZoom((current) => (current && current.phase === "open" ? { ...current, phase: "close" } : current));
  };

  const overlay: ReactNode = zoom ? (
    <View pointerEvents="box-none" style={styles.expanded}>
      <Animated.View pointerEvents="none" style={[styles.backdrop, backdropStyle]} />
      <Animated.View style={[grownStyle, styles.card]}>
        <CardImage deckId={deckId} cardId={cardId} style={styles.image} />
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
      </Animated.View>
    </View>
  ) : null;

  return { onLayout, open, overlay };
}

const styles = StyleSheet.create({
  expanded: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(7, 11, 24, 0.88)",
  },
  card: {
    overflow: "hidden",
    borderRadius: 12,
  },
  image: {
    width: "100%",
    height: "100%",
    aspectRatio: undefined,
  },
});
