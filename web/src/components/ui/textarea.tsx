import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "bg-[#FFFFFF] text-[#000000] placeholder:text-[#4B5563] border border-[#000000] flex field-sizing-content min-h-24 w-full rounded-none px-3.5 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px] disabled:cursor-not-allowed disabled:border-[#808080] disabled:text-[#4B5563]",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
