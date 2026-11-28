import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      data-slot="input"
      ref={ref}
      className={cn(
        "bg-[#FFFFFF] text-[#000000] placeholder:text-[#4B5563] selection:bg-[#000000] selection:text-[#FFFFFF] border border-[#000000] flex h-10 w-full min-w-0 rounded-none px-3.5 py-2 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-xs file:uppercase file:tracking-[0.08em] file:text-[#000000] disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-[#808080] disabled:text-[#4B5563]",
        className
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";
