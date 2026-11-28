import React from "react";
import { neumorphicLight } from "../theme/neumorphic";
import type { NeuInputProps } from "./types";

export const NeuInput: React.FC<NeuInputProps> = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  rows = 3,
  className = "",
  style,
}) => {
  const sharedStyle: React.CSSProperties = {
    backgroundColor: neumorphicLight.surfaceSubtle,
    color: neumorphicLight.textPrimary,
    boxShadow: `inset 3px 3px 7px ${neumorphicLight.shadowDark}, inset -3px -3px 7px ${neumorphicLight.shadowLight}`,
    border: `1px solid ${neumorphicLight.borderSubtle}`,
    ...(style as React.CSSProperties),
  };

  if (multiline) {
    return (
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl px-3.5 py-2.5 text-sm font-medium placeholder:text-[#475569] focus:outline-none focus:ring-2 focus:ring-[#0F766E] resize-none transition-shadow ${className}`}
        style={sharedStyle}
      />
    );
  }

  return (
    <input
      type={secureTextEntry ? "password" : "text"}
      value={value}
      onChange={(e) => onChangeText(e.target.value)}
      placeholder={placeholder}
      className={`w-full h-10 rounded-xl px-3.5 text-sm font-medium placeholder:text-[#475569] focus:outline-none focus:ring-2 focus:ring-[#0F766E] transition-shadow ${className}`}
      style={sharedStyle}
    />
  );
};
