import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  getPriorityToken,
  neumorphicLight,
  tagTokens,
} from "../theme/neumorphic";
import type { NeuBadgeProps } from "./types";

export const NeuBadge: React.FC<NeuBadgeProps> = ({
  label,
  priority,
  tag,
  tone = "neutral",
}) => {
  let bg = neumorphicLight.surfaceSubtle;
  let text = neumorphicLight.textSecondary;
  let border = neumorphicLight.borderSubtle;
  let display = label ?? "";

  if (tag && tagTokens[tag]) {
    const token = tagTokens[tag];
    bg = token.bg;
    text = token.text;
    border = token.border;
    display = label ?? token.label;
  } else if (priority) {
    const token = getPriorityToken(priority);
    bg = token.softBg;
    text = token.text;
    border = token.border;
    display = label ?? token.label;
  } else if (tone === "primary") {
    bg = neumorphicLight.primarySoft;
    text = neumorphicLight.primarySoftText;
    border = "#5EEAD4";
  } else if (tone === "ai") {
    bg = neumorphicLight.aiSoft;
    text = neumorphicLight.aiSoftText;
    border = "#A5B4FC";
  } else if (tone === "danger") {
    bg = neumorphicLight.dangerSoft;
    text = neumorphicLight.dangerText;
    border = "#FCA5A5";
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.text, { color: text }]}>{display}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
  },
});
