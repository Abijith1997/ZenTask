import React from "react";
import { StyleSheet, TextInput, type TextStyle } from "react-native";
import { swissPalette } from "../theme/swiss";
import type { SwissInputProps } from "./types";

export const SwissInput: React.FC<SwissInputProps> = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  style,
  ariaLabel,
}) => {
  return (
    <TextInput
      accessibilityLabel={ariaLabel ?? placeholder}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={swissPalette.textSecondary}
      secureTextEntry={secureTextEntry}
      multiline={multiline}
      style={[
        styles.input,
        multiline && styles.multiline,
        style as TextStyle,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    backgroundColor: swissPalette.white,
    color: swissPalette.black,
    borderColor: swissPalette.black,
    borderWidth: 1,
    borderRadius: 0,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  multiline: {
    minHeight: 84,
    textAlignVertical: "top",
  },
});
