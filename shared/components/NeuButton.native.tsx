import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuButtonProps } from "./types";

export const NeuButton: React.FC<NeuButtonProps> = ({
  children,
  label,
  variant = "neu",
  size = "md",
  active = false,
  disabled = false,
  style,
  onPress,
}) => {
  const bgMap: Record<NonNullable<NeuButtonProps["variant"]>, string> = {
    neu: active ? neumorphicLight.surfaceSubtle : neumorphicLight.surface,
    primary: neumorphicLight.primary,
    ai: neumorphicLight.aiAccent,
    danger: neumorphicLight.danger,
    ghost: active ? neumorphicLight.surfaceSubtle : "transparent",
  };

  const textMap: Record<NonNullable<NeuButtonProps["variant"]>, string> = {
    neu: active ? neumorphicLight.primary : neumorphicLight.textPrimary,
    primary: "#FFFFFF",
    ai: "#FFFFFF",
    danger: "#FFFFFF",
    ghost: neumorphicLight.textPrimary,
  };

  const heightMap: Record<NonNullable<NeuButtonProps["size"]>, number> = {
    sm: 34,
    md: 42,
    lg: 50,
    icon: 42,
  };

  const textStyle: TextStyle = {
    color: textMap[variant],
    fontWeight: "700",
    fontSize: size === "sm" ? 12 : 14,
  };

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant !== "ghost" && !active && styles.shadow,
        {
          backgroundColor: bgMap[variant],
          minHeight: heightMap[size],
          paddingHorizontal: size === "icon" ? 0 : size === "sm" ? 12 : 18,
          width: size === "icon" ? 42 : undefined,
          borderColor:
            variant === "neu"
              ? neumorphicLight.borderSubtle
              : "rgba(255,255,255,0.2)",
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style as ViewStyle,
      ]}
    >
      {label ? (
        <Text style={textStyle}>{label}</Text>
      ) : typeof children === "string" ? (
        <Text style={textStyle}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  shadow: {
    shadowColor: "#94A3B8",
    shadowOffset: { width: 3, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
});
