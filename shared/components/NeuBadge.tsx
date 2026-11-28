import React from "react";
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
  className = "",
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
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight ${className}`}
      style={{
        backgroundColor: bg,
        color: text,
        border: `1px solid ${border}`,
      }}
    >
      {display}
    </span>
  );
};
