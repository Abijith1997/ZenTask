import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  getPriorityToken,
  swissPalette,
  tagTokens,
} from "../theme/swiss";
import type { SwissBadgeProps } from "./types";

export const SwissBadge: React.FC<SwissBadgeProps> = ({
  label,
  priority,
  tag,
  tone = "default",
}) => {
  let bg = swissPalette.white;
  let text = swissPalette.textSecondary;
  let border = swissPalette.rule;
  let display = label ?? "";

  if (tag && tagTokens[tag]) {
    const token = tagTokens[tag];
    bg = token.bg;
    text = token.text;
    border = token.border;
    display = label ?? token.label;
  } else if (priority) {
    const token = getPriorityToken(priority);
    bg = token.bg;
    text = token.text;
    border = token.border;
    display = label ?? token.label;
  } else if (tone === "solid") {
    bg = swissPalette.black;
    text = swissPalette.white;
    border = swissPalette.black;
  } else if (tone === "paper") {
    bg = swissPalette.paper;
    text = swissPalette.black;
    border = swissPalette.tan;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.text, { color: text }]}>{display}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 0,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    fontWeight: "500",
  },
});
