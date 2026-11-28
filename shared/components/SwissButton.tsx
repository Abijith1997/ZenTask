import React from "react";
import type { SwissButtonProps } from "./types";

const SIZE_CLASSES: Record<NonNullable<SwissButtonProps["size"]>, string> = {
  sm: "button--sm",
  md: "button--md",
  lg: "button--lg",
  icon: "button--icon",
};

export const SwissButton: React.FC<SwissButtonProps> = ({
  children,
  label,
  variant = "primary",
  size = "md",
  active = false,
  disabled = false,
  type = "button",
  className = "",
  style,
  onPress,
  ariaLabel,
}) => {
  const getVariantClasses = (): string => {
    if (variant === "primary") {
      return "button";
    }
    if (variant === "outline") {
      return active ? "button" : "button button--outline";
    }
    if (variant === "paper") {
      return active
        ? "button"
        : "button button--outline !bg-[#F5F1E8] hover:!bg-[#000000] hover:!text-[#FFFFFF]";
    }
    return active
      ? "border border-[#000000] bg-[#000000] text-[#FFFFFF]"
      : "border border-transparent bg-transparent text-[#000000] hover:border-[#B38B6D] hover:bg-[#F5F1E8]";
  };

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      onClick={onPress}
      className={`inline-flex items-center justify-center gap-2 rounded-none font-normal uppercase tracking-[0.1em] select-none [&_svg]:shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] disabled:border-[#808080] disabled:bg-transparent disabled:text-[#4B5563] disabled:cursor-not-allowed ${getVariantClasses()} ${SIZE_CLASSES[size]} ${className}`}
      style={style as React.CSSProperties}
    >
      {label ? <span>{label}</span> : children}
    </button>
  );
};
