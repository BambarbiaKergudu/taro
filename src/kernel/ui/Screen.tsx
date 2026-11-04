import { Image } from "expo-image";
import { type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, type Edges } from "react-native-safe-area-context";

import { useTheme } from "./theme";

const sky = require("../../../assets/sky.webp");

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  bleedBottom?: boolean;
};

export function Screen({ children, scroll = false, bleedBottom = false }: ScreenProps) {
  const theme = useTheme();
  const edges: Edges = bleedBottom ? ["top", "left", "right"] : ["top", "left", "right", "bottom"];
  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: theme.background }]}>
      <Image source={sky} contentFit="cover" style={StyleSheet.absoluteFill} />
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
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
});
