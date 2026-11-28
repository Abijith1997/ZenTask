import React from "react";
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
  className = "",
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
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-none text-[11px] uppercase tracking-[0.1em] ${className}`}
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
