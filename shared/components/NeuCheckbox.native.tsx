import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuCheckboxProps } from "./types";

export const NeuCheckbox: React.FC<NeuCheckboxProps> = ({
  checked,
  onToggle,
}) => {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={[
        styles.box,
        checked ? styles.checked : styles.unchecked,
      ]}
    >
      {checked ? <Text style={styles.tick}>✓</Text> : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  box: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  unchecked: {
    backgroundColor: neumorphicLight.surfaceSubtle,
    borderColor: "#94A3B8",
  },
  checked: {
    backgroundColor: neumorphicLight.primary,
    borderColor: neumorphicLight.primary,
  },
  tick: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
});
