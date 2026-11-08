import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from "react-native";

import { useTheme } from "./theme";

type Tone = "primary" | "muted" | "accent" | "danger";
type Size = "body" | "title" | "caption";

type TextProps = RNTextProps & {
  tone?: Tone;
  size?: Size;
};

export function Text({ tone = "primary", size = "body", style, ...props }: TextProps) {
  const theme = useTheme();
  const color =
    tone === "muted" ? theme.muted : tone === "accent" ? theme.accent : tone === "danger" ? theme.danger : theme.text;
  return <RNText {...props} style={[styles[size], { color }, style]} />;
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "600",
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
});
