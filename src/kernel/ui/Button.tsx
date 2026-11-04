import { Image } from "expo-image";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { Text } from "./Text";
import { useTheme } from "./theme";

const buttonGradient = require("../../../assets/button-gradient.webp");

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  variant?: "solid" | "gradient";
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, disabled, selected, variant = "solid", style }: ButtonProps) {
  const theme = useTheme();
  const filled = selected !== false;
  const gradient = variant === "gradient";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: selected === true, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: gradient ? "transparent" : filled ? theme.accent : theme.surface,
          borderColor: gradient ? (filled ? "#8E7B62" : theme.border) : theme.accent,
          opacity: disabled ? 0.4 : pressed ? 0.85 : gradient && !filled ? 0.72 : 1,
        },
        style,
      ]}
    >
      {gradient ? <Image source={buttonGradient} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
      <View>
        <Text style={[styles.label, { color: gradient || filled ? theme.onAccent : theme.accent, textAlign: "center" }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: {
    fontWeight: "600",
  },
});
