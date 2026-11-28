import React from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuCardProps } from "./types";

export const NeuCard: React.FC<NeuCardProps> = ({
  children,
  variant = "raised",
  accentColor,
  backgroundColor,
  style,
  onPress,
}) => {
  const bg =
    backgroundColor ??
    (variant === "inset"
      ? neumorphicLight.surfaceSubtle
      : neumorphicLight.surface);

  const cardStyle: ViewStyle = {
    backgroundColor: bg,
    borderColor:
      variant === "inset"
        ? neumorphicLight.borderSubtle
        : neumorphicLight.borderLight,
    ...(accentColor ? { borderLeftWidth: 5, borderLeftColor: accentColor } : {}),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          variant === "raised" && styles.raised,
          variant === "sm" && styles.sm,
          variant === "inset" && styles.inset,
          pressed && styles.pressed,
          cardStyle,
          style as ViewStyle,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.base,
        variant === "raised" && styles.raised,
        variant === "sm" && styles.sm,
        variant === "inset" && styles.inset,
        cardStyle,
        style as ViewStyle,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
  },
  raised: {
    shadowColor: "#94A3B8",
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  sm: {
    shadowColor: "#94A3B8",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3,
  },
  inset: {
    backgroundColor: neumorphicLight.surfaceSubtle,
    borderColor: neumorphicLight.borderSubtle,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.95,
  },
});
