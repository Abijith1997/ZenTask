import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { swissPalette } from "../theme/swiss";
import type { SwissCheckboxProps } from "./types";

export const SwissCheckbox: React.FC<SwissCheckboxProps> = ({
  checked,
  onToggle,
  label,
}) => {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label ?? "Toggle task completion"}
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={[styles.box, checked ? styles.checked : styles.unchecked]}
    >
      {checked ? <Text style={styles.tick}>✓</Text> : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  box: {
    width: 22,
    height: 22,
    borderRadius: 0,
    borderWidth: 1,
    borderColor: swissPalette.black,
    alignItems: "center",
    justifyContent: "center",
  },
  unchecked: {
    backgroundColor: swissPalette.white,
  },
  checked: {
    backgroundColor: swissPalette.black,
  },
  tick: {
    color: swissPalette.white,
    fontSize: 12,
    fontWeight: "600",
  },
});
