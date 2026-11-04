import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useT } from "@/kernel/i18n/useT";
import { Screen, Text } from "@/kernel/ui";

import { SCHEME_IDS, type SchemeId } from "../rules/schemes";

const arcStar = require("../../../../assets/spreads/arc-star.svg");

const iconSource = {
  day: require("../../../../assets/spreads/day.svg"),
  yesNo: require("../../../../assets/spreads/yes-no.svg"),
  three: require("../../../../assets/spreads/three.svg"),
  question: require("../../../../assets/spreads/question.svg"),
} as const;

const iconSize = {
  day: { width: 22, height: 32 },
  yesNo: { width: 34, height: 32 },
  three: { width: 32, height: 34 },
  question: { width: 22, height: 32 },
} as const;

const titleKey = {
  day: "spread.day.title",
  yesNo: "spread.yesNo.title",
  three: "spread.three.title",
  question: "spread.question.title",
} as const;

const ICON = 64;
const LABEL = 92;
const LABEL_HEIGHT = 16;
const ABOVE_NAV = 72;

export function SpreadsScreen() {
  const t = useT();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState<SchemeId | null>(null);
  const frames = useRef<Partial<Record<SchemeId, { x: number; y: number; width: number; height: number }>>>({});
  const arc = box.width > 0 ? arcLayout(box.width, box.height, SCHEME_IDS.length, ABOVE_NAV) : null;

  const schemeAt = (x: number, y: number) => {
    let found: SchemeId | null = null;
    for (const scheme of SCHEME_IDS) {
      const frame = frames.current[scheme];
      if (!frame) {
        continue;
      }
      const pad = 10;
      if (
        x >= frame.x - pad &&
        x <= frame.x + frame.width + pad &&
        y >= frame.y - pad &&
        y <= frame.y + frame.height + pad
      ) {
        found = scheme;
      }
    }
    return found;
  };

  return (
    <Screen>
      <Text size="title">{t("nav.spreads")}</Text>
      <View
        style={styles.arc}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setBox({ width, height });
        }}
        onTouchStart={(event) => setActive(schemeAt(event.nativeEvent.locationX, event.nativeEvent.locationY))}
        onTouchMove={(event) => setActive(schemeAt(event.nativeEvent.locationX, event.nativeEvent.locationY))}
        onTouchEnd={(event) => {
          const scheme = schemeAt(event.nativeEvent.locationX, event.nativeEvent.locationY);
          setActive(null);
          if (scheme) {
            router.push(`/spread/${scheme}`);
          }
        }}
        onTouchCancel={() => setActive(null)}
      >
        {arc ? (
          <Image
            source={arcStar}
            contentFit="contain"
            pointerEvents="none"
            style={{
              position: "absolute",
              width: arc.star,
              height: arc.star,
              left: arc.cx - arc.star / 2,
              top: arc.cy - arc.star / 2,
            }}
          />
        ) : null}
        {SCHEME_IDS.map((scheme, index) => {
          const spot = arc?.spots[index];
          if (!spot) {
            return null;
          }
          return (
            <SpreadChoice
              key={scheme}
              scheme={scheme}
              label={t(titleKey[scheme])}
              held={active === scheme}
              style={{ left: spot.x - LABEL / 2, top: spot.y - ICON / 2 }}
              onLayout={(frame) => {
                frames.current[scheme] = frame;
              }}
            />
          );
        })}
      </View>
    </Screen>
  );
}

function SpreadChoice({
  scheme,
  label,
  held,
  style,
  onLayout,
}: {
  scheme: SchemeId;
  label: string;
  held: boolean;
  style: { left: number; top: number };
  onLayout: (frame: { x: number; y: number; width: number; height: number }) => void;
}) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withTiming(held ? 1.38 : 1, { duration: held ? 120 : 140 });
  }, [held, scale]);
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <View
      accessibilityRole="button"
      pointerEvents="none"
      onLayout={(event) => {
        const { x, y, width } = event.nativeEvent.layout;
        onLayout({ x: x + (width - ICON) / 2, y, width: ICON, height: ICON });
      }}
      style={[styles.item, style]}
    >
      <Animated.View style={[styles.icon, iconStyle]}>
        <Image source={iconSource[scheme]} style={iconSize[scheme]} contentFit="contain" />
      </Animated.View>
      <Text numberOfLines={1} size="caption" tone="muted" style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

function arcLayout(width: number, height: number, count: number, aboveNav: number) {
  const cx = width - LABEL / 2 - 8;
  const cy = height - aboveNav - LABEL_HEIGHT;
  const radius = Math.min(cx - LABEL / 2 - 4, cy - ICON / 2 - 4);
  const spots = Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0 : index / (count - 1);
    const angle = Math.PI + (Math.PI / 2) * t;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });
  return { cx, cy, spots, star: Math.max(216, radius * 1.4) };
}

const styles = StyleSheet.create({
  arc: {
    flex: 1,
  },
  item: {
    position: "absolute",
    width: LABEL,
    alignItems: "center",
  },
  label: {
    width: LABEL,
    marginTop: 4,
    textAlign: "center",
  },
  icon: {
    width: ICON,
    height: ICON,
    borderRadius: ICON / 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#8E7B62",
    alignItems: "center",
    justifyContent: "center",
  },
});
