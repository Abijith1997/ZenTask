import React from "react";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuButtonProps } from "./types";

const SIZE_CLASSES: Record<NonNullable<NeuButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-xl gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm sm:text-base rounded-2xl gap-2.5",
  icon: "h-10 w-10 p-0 rounded-xl",
};

export const NeuButton: React.FC<NeuButtonProps> = ({
  children,
  label,
  variant = "neu",
  size = "md",
  active = false,
  disabled = false,
  type = "button",
  className = "",
  style,
  onPress,
}) => {
  const getVariantStyle = (): React.CSSProperties => {
    if (variant === "primary") {
      return {
        backgroundColor: neumorphicLight.primary,
        color: neumorphicLight.primaryText,
        boxShadow: active
          ? "inset 3px 3px 6px rgba(0,0,0,0.28)"
          : `4px 4px 10px ${neumorphicLight.shadowDark}, -3px -3px 8px ${neumorphicLight.shadowLight}`,
        border: "1px solid rgba(255,255,255,0.2)",
      };
    }
    if (variant === "ai") {
      return {
        backgroundColor: neumorphicLight.aiAccent,
        color: "#FFFFFF",
        boxShadow: active
          ? "inset 3px 3px 6px rgba(0,0,0,0.28)"
          : `4px 4px 10px ${neumorphicLight.shadowDark}, -3px -3px 8px ${neumorphicLight.shadowLight}`,
        border: "1px solid rgba(255,255,255,0.2)",
      };
    }
    if (variant === "danger") {
      return {
        backgroundColor: neumorphicLight.danger,
        color: "#FFFFFF",
        boxShadow: `4px 4px 10px ${neumorphicLight.shadowDark}, -3px -3px 8px ${neumorphicLight.shadowLight}`,
        border: "1px solid rgba(255,255,255,0.2)",
      };
    }
    if (variant === "ghost") {
      return {
        backgroundColor: active ? neumorphicLight.surfaceSubtle : "transparent",
        color: neumorphicLight.textPrimary,
        boxShadow: active
          ? `inset 3px 3px 6px ${neumorphicLight.shadowDark}, inset -3px -3px 6px ${neumorphicLight.shadowLight}`
          : "none",
        border: "1px solid transparent",
      };
    }

    return {
      backgroundColor: active
        ? neumorphicLight.surfaceSubtle
        : neumorphicLight.surface,
      color: active ? neumorphicLight.primary : neumorphicLight.textPrimary,
      boxShadow: active
        ? `inset 3px 3px 7px ${neumorphicLight.shadowDark}, inset -3px -3px 7px ${neumorphicLight.shadowLight}`
        : `4px 4px 9px ${neumorphicLight.shadowDark}, -4px -4px 9px ${neumorphicLight.shadowLight}`,
      border: `1px solid ${neumorphicLight.borderLight}`,
    };
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onPress}
      className={`inline-flex items-center justify-center font-semibold select-none transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        ...getVariantStyle(),
        ...(style as React.CSSProperties),
      }}
    >
      {label ? <span>{label}</span> : children}
    </button>
  );
};
