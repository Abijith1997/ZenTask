import type { ReactNode } from "react";
import type { PriorityKey, TagKey } from "../theme/neumorphic";

export interface NeuCardProps {
  children?: ReactNode;
  variant?: "raised" | "sm" | "inset" | "flat";
  accentColor?: string;
  backgroundColor?: string;
  className?: string;
  style?: Record<string, unknown>;
  onPress?: () => void;
}

export interface NeuButtonProps {
  children?: ReactNode;
  label?: string;
  variant?: "neu" | "primary" | "ai" | "danger" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
  active?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
  style?: Record<string, unknown>;
  onPress?: () => void;
}

export interface NeuInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  rows?: number;
  className?: string;
  style?: Record<string, unknown>;
}

export interface NeuBadgeProps {
  label?: string;
  priority?: PriorityKey | string;
  tag?: TagKey;
  tone?: "neutral" | "primary" | "ai" | "danger";
  className?: string;
}

export interface NeuCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label?: string;
  className?: string;
}
