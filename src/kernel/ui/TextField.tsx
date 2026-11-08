import { StyleSheet, TextInput, type StyleProp, type TextStyle } from "react-native";

import { useTheme } from "./theme";

type TextFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: "default" | "email-address" | "number-pad" | "numbers-and-punctuation";
  autoCapitalize?: "none" | "sentences";
  editable?: boolean;
  style?: StyleProp<TextStyle>;
};

export function TextField({
  value,
  onChangeText,
  placeholder,
  multiline,
  maxLength,
  keyboardType,
  autoCapitalize,
  editable = true,
  style,
}: TextFieldProps) {
  const theme = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.muted}
      multiline={multiline}
      maxLength={maxLength}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCapitalize === "none" ? false : undefined}
      textContentType={keyboardType === "email-address" ? "emailAddress" : undefined}
      autoComplete={keyboardType === "email-address" ? "email" : undefined}
      importantForAutofill={keyboardType === "email-address" ? "yes" : "auto"}
      editable={editable}
      textAlignVertical={multiline ? "top" : "center"}
      style={[
        styles.input,
        {
          color: theme.text,
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: editable ? 1 : 0.55,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
});
