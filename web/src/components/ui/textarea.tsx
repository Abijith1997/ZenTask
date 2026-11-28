import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "neu-inset text-foreground placeholder:text-[#475569] focus-visible:ring-2 focus-visible:ring-ring flex field-sizing-content min-h-20 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium transition-shadow outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
