import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { headerClearance, Text } from "@/kernel/ui";

import { sunSign, type SunSign } from "../rules/sunSign";

const signKey = {
  aries: "sign.aries",
  taurus: "sign.taurus",
  gemini: "sign.gemini",
  cancer: "sign.cancer",
  leo: "sign.leo",
  virgo: "sign.virgo",
  libra: "sign.libra",
  scorpio: "sign.scorpio",
  sagittarius: "sign.sagittarius",
  capricorn: "sign.capricorn",
  aquarius: "sign.aquarius",
  pisces: "sign.pisces",
} as const satisfies Record<SunSign, DictionaryKey>;

const person = require("../../../../assets/account/person.svg");

const signIcon = {
  aries: require("../../../../assets/account/signs/aries.svg"),
  taurus: require("../../../../assets/account/signs/taurus.svg"),
  gemini: require("../../../../assets/account/signs/gemini.svg"),
  cancer: require("../../../../assets/account/signs/cancer.svg"),
  leo: require("../../../../assets/account/signs/leo.svg"),
  virgo: require("../../../../assets/account/signs/virgo.svg"),
  libra: require("../../../../assets/account/signs/libra.svg"),
  scorpio: require("../../../../assets/account/signs/scorpio.svg"),
  sagittarius: require("../../../../assets/account/signs/sagittarius.svg"),
  capricorn: require("../../../../assets/account/signs/capricorn.svg"),
  aquarius: require("../../../../assets/account/signs/aquarius.svg"),
  pisces: require("../../../../assets/account/signs/pisces.svg"),
} as const satisfies Record<SunSign, number>;

export function AccountHeader() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const name = useProfileStore((state) => state.name).trim();
  const month = useProfileStore((state) => state.birthMonth);
  const day = useProfileStore((state) => state.birthDay);
  const sign = month === null || day === null ? null : sunSign(month, day);

  return (
    <View pointerEvents="box-none" style={[styles.bar, { top: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={sign ? `${name} ${t(signKey[sign])}`.trim() : name || undefined}
        onPress={() => router.push("/account")}
        style={styles.row}
      >
        <Image source={person} contentFit="contain" style={styles.icon} />
        {name ? (
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
        ) : null}
        {sign ? <Image source={signIcon[sign]} contentFit="contain" style={styles.icon} accessibilityLabel={t(signKey[sign])} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    height: headerClearance,
    zIndex: 2,
  },
  row: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 10,
  },
  icon: {
    width: 28,
    height: 28,
  },
  name: {
    flexShrink: 1,
  },
});
