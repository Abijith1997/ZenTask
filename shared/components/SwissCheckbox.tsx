import React from "react";
import { swissPalette } from "../theme/swiss";
import type { SwissCheckboxProps } from "./types";

export const SwissCheckbox: React.FC<SwissCheckboxProps> = ({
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
      className={`inline-flex items-center justify-center w-5 h-5 rounded-none border border-[#000000] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] shrink-0 ${className}`}
      style={{
        backgroundColor: checked ? swissPalette.black : swissPalette.white,
        color: swissPalette.white,
      }}
    >
      {checked && (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
};
