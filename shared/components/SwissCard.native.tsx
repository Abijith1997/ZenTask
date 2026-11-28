import React from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { swissPalette } from "../theme/swiss";
import type { SwissCardProps } from "./types";

export const SwissCard: React.FC<SwissCardProps> = ({
  children,
  variant = "rule",
  topRuleColor,
  backgroundColor,
  style,
  onPress,
  ariaLabel,
}) => {
  const bg =
    backgroundColor ??
    (variant === "band" ? swissPalette.paper : swissPalette.white);

  const cardStyle: ViewStyle = {
    backgroundColor: bg,
    borderTopWidth: variant === "divider" ? 1 : 2,
    borderTopColor:
      topRuleColor ??
      (variant === "divider" ? swissPalette.rule : swissPalette.black),
    ...(variant === "overlay"
      ? {
          borderWidth: 1,
          borderColor: swissPalette.black,
          borderTopWidth: 2,
        }
      : {}),
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ariaLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          cardStyle,
          pressed && { borderTopColor: swissPalette.tan },
          style as ViewStyle,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.base, cardStyle, style as ViewStyle]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 0,
    paddingTop: 20,
    paddingBottom: 16,
  },
});
