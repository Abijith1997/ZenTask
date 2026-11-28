import React from "react";
import { swissPalette } from "../theme/swiss";
import type { SwissCardProps } from "./types";

export const SwissCard: React.FC<SwissCardProps> = ({
  children,
  variant = "rule",
  topRuleColor,
  backgroundColor,
  className = "",
  style,
  onPress,
  ariaLabel,
}) => {
  const bg =
    backgroundColor ??
    (variant === "band" ? swissPalette.paper : swissPalette.white);

  const variantClasses =
    variant === "overlay"
      ? "border border-[#000000] border-t-2 border-t-[#000000]"
      : variant === "divider"
      ? "border-t border-[#E5E7EB]"
      : "card";

  return (
    <div
      onClick={onPress}
      role={onPress ? "button" : undefined}
      aria-label={ariaLabel}
      tabIndex={onPress ? 0 : undefined}
      onKeyDown={
        onPress
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPress();
              }
            }
          : undefined
      }
      className={`rounded-none ${variantClasses} ${
        onPress
          ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px]"
          : ""
      } ${className}`}
      style={{
        backgroundColor: bg,
        color: swissPalette.black,
        ...(topRuleColor ? { borderTopColor: topRuleColor } : {}),
        ...(style as React.CSSProperties),
      }}
    >
      {children}
    </div>
  );
};
