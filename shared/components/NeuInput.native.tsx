import React from "react";
import { StyleSheet, TextInput, type TextStyle } from "react-native";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuInputProps } from "./types";

export const NeuInput: React.FC<NeuInputProps> = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  style,
}) => {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={neumorphicLight.textMuted}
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
    backgroundColor: neumorphicLight.surfaceSubtle,
    color: neumorphicLight.textPrimary,
    borderColor: neumorphicLight.borderSubtle,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: "500",
  },
  multiline: {
    minHeight: 84,
    textAlignVertical: "top",
  },
});
