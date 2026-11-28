import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { swissPalette } from "../theme/swiss";
import type { SwissButtonProps } from "./types";

export const SwissButton: React.FC<SwissButtonProps> = ({
  children,
  label,
  variant = "primary",
  size = "md",
  active = false,
  disabled = false,
  style,
  onPress,
  ariaLabel,
}) => {
  const isSolid = variant === "primary" || active;

  const getBg = (pressed: boolean): string => {
    if (isSolid) {
      return pressed ? swissPalette.hoverDark : swissPalette.black;
    }
    if (variant === "paper") {
      return pressed ? swissPalette.black : swissPalette.paper;
    }
    if (variant === "ghost") {
      return pressed ? swissPalette.paper : "transparent";
    }
    return pressed ? swissPalette.black : "transparent";
  };

  const getTextColor = (pressed: boolean): string => {
    if (isSolid) return swissPalette.white;
    if (variant === "outline" || variant === "paper") {
      return pressed ? swissPalette.white : swissPalette.black;
    }
    return swissPalette.black;
  };

  const padMap: Record<
    NonNullable<SwissButtonProps["size"]>,
    { py: number; px: number }
  > = {
    sm: { py: 8, px: 12 },
    md: { py: 11, px: 20 },
    lg: { py: 15, px: 28 },
    icon: { py: 8, px: 8 },
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ariaLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: getBg(pressed),
          borderColor: disabled
            ? swissPalette.grey
            : variant === "ghost"
            ? pressed
              ? swissPalette.tan
              : "transparent"
            : swissPalette.black,
          paddingVertical: padMap[size].py,
          paddingHorizontal: padMap[size].px,
          opacity: disabled ? 0.5 : 1,
        },
        style as ViewStyle,
      ]}
    >
      {({ pressed }) => {
        const textStyle: TextStyle = {
          color: getTextColor(pressed),
          fontSize: size === "lg" ? 13 : 11,
          letterSpacing: 1.2,
          textTransform: "uppercase",
          fontWeight: "500",
        };
        return label ? (
          <Text style={textStyle}>{label}</Text>
        ) : typeof children === "string" ? (
          <Text style={textStyle}>{children}</Text>
        ) : (
          children
        );
      }}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 0,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
