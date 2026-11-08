import { Image } from "expo-image";
import { type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, type Edges } from "react-native-safe-area-context";

const sky = require("../../../assets/sky-stars.webp");
const skyGradient = require("../../../assets/sky-gradient.svg");

export const headerClearance = 48;

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  bleedBottom?: boolean;
  clearHeader?: boolean;
};

export function Screen({ children, scroll = false, bleedBottom = false, clearHeader = true }: ScreenProps) {
  const edges: Edges = bleedBottom ? ["top", "left", "right"] : ["top", "left", "right", "bottom"];
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={skyGradient} contentFit="fill" style={StyleSheet.absoluteFill} />
        <Image source={sky} contentFit="cover" style={StyleSheet.absoluteFill} />
      </View>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, clearHeader ? styles.underHeader : null]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, clearHeader ? styles.underHeader : null]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#2A4066",
  },
  scroll: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 0,
  },
  underHeader: {
    paddingTop: headerClearance,
  },
});
