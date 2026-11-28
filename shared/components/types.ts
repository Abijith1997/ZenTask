import type { ReactNode } from "react";
import type { PriorityKey, TagKey } from "../theme/swiss";

export interface SwissCardProps {
  children?: ReactNode;
  variant?: "rule" | "band" | "overlay" | "divider";
  topRuleColor?: string;
  backgroundColor?: string;
  className?: string;
  style?: Record<string, unknown>;
  onPress?: () => void;
  ariaLabel?: string;
}

export interface SwissButtonProps {
  children?: ReactNode;
  label?: string;
  variant?: "primary" | "outline" | "ghost" | "paper";
  size?: "sm" | "md" | "lg" | "icon";
  active?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
  style?: Record<string, unknown>;
  onPress?: () => void;
  ariaLabel?: string;
}

export interface SwissInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  rows?: number;
  className?: string;
  style?: Record<string, unknown>;
  ariaLabel?: string;
}

export interface SwissBadgeProps {
  label?: string;
  priority?: PriorityKey | string;
  tag?: TagKey;
  tone?: "default" | "paper" | "solid";
  className?: string;
}

export interface SwissCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label?: string;
  className?: string;
}
