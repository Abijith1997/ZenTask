import React from "react";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuCardProps } from "./types";

const VARIANT_SHADOW: Record<NonNullable<NeuCardProps["variant"]>, string> = {
  raised: `7px 7px 15px ${neumorphicLight.shadowDark}, -7px -7px 15px ${neumorphicLight.shadowLight}`,
  sm: `4px 4px 9px ${neumorphicLight.shadowDark}, -4px -4px 9px ${neumorphicLight.shadowLight}`,
  inset: `inset 4px 4px 8px ${neumorphicLight.shadowDark}, inset -4px -4px 8px ${neumorphicLight.shadowLight}`,
  flat: "none",
};

export const NeuCard: React.FC<NeuCardProps> = ({
  children,
  variant = "raised",
  accentColor,
  backgroundColor,
  className = "",
  style,
  onPress,
}) => {
  const bg =
    backgroundColor ??
    (variant === "inset"
      ? neumorphicLight.surfaceSubtle
      : neumorphicLight.surface);

  return (
    <div
      onClick={onPress}
      role={onPress ? "button" : undefined}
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
      className={`rounded-2xl transition-all duration-200 ${
        onPress ? "cursor-pointer" : ""
      } ${className}`}
      style={{
        backgroundColor: bg,
        color: neumorphicLight.textPrimary,
        boxShadow: VARIANT_SHADOW[variant],
        border: `1px solid ${
          variant === "inset"
            ? neumorphicLight.borderSubtle
            : neumorphicLight.borderLight
        }`,
        borderLeft: accentColor ? `5px solid ${accentColor}` : undefined,
        ...(style as React.CSSProperties),
      }}
    >
      {children}
    </div>
  );
};
