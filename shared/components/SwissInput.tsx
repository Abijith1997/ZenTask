import React from "react";
import { swissPalette } from "../theme/swiss";
import type { SwissInputProps } from "./types";

export const SwissInput: React.FC<SwissInputProps> = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  rows = 3,
  className = "",
  style,
  ariaLabel,
}) => {
  const sharedStyle: React.CSSProperties = {
    backgroundColor: swissPalette.white,
    color: swissPalette.black,
    ...(style as React.CSSProperties),
  };

  if (multiline) {
    return (
      <textarea
        rows={rows}
        aria-label={ariaLabel ?? placeholder}
        value={value}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-none border border-[#000000] px-3.5 py-2.5 text-sm placeholder:text-[#4B5563] focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] resize-none transition-colors duration-200 ${className}`}
        style={sharedStyle}
      />
    );
  }

  return (
    <input
      type={secureTextEntry ? "password" : "text"}
      aria-label={ariaLabel ?? placeholder}
      value={value}
      onChange={(e) => onChangeText(e.target.value)}
      placeholder={placeholder}
      className={`w-full h-10 rounded-none border border-[#000000] px-3.5 text-sm placeholder:text-[#4B5563] focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] transition-colors duration-200 ${className}`}
      style={sharedStyle}
    />
  );
};
