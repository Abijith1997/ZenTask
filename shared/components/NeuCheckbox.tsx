import React from "react";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuCheckboxProps } from "./types";

export const NeuCheckbox: React.FC<NeuCheckboxProps> = ({
  checked,
  onToggle,
  label,
  className = "",
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label ?? "Toggle task completion"}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg transition-all duration-150 shrink-0 ${className}`}
      style={{
        backgroundColor: checked
          ? neumorphicLight.primary
          : neumorphicLight.surfaceSubtle,
        color: "#FFFFFF",
        boxShadow: checked
          ? `2px 2px 5px ${neumorphicLight.shadowDark}`
          : `inset 2px 2px 5px ${neumorphicLight.shadowDark}, inset -2px -2px 5px ${neumorphicLight.shadowLight}`,
        border: `1.5px solid ${
          checked ? neumorphicLight.primary : "#94A3B8"
        }`,
      }}
    >
      {checked && (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
};
