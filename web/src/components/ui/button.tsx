import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-xs uppercase tracking-[0.1em] font-normal transition-colors duration-200 disabled:pointer-events-none disabled:border-[#808080] disabled:bg-transparent disabled:text-[#4B5563] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px]",
  {
    variants: {
      variant: {
        default:
          "border border-[#000000] bg-[#000000] text-[#FFFFFF] hover:bg-[#1F2937]",
        destructive:
          "border border-[#000000] bg-[#000000] text-[#FFFFFF] hover:bg-[#1F2937]",
        outline:
          "border border-[#000000] bg-transparent text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]",
        secondary:
          "border border-[#000000] bg-[#F5F1E8] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]",
        ghost:
          "border border-transparent bg-transparent text-[#000000] hover:bg-[#F5F1E8] hover:border-[#B38B6D]",
        link: "text-[#000000] underline underline-offset-4 hover:text-[#4B5563]",
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8 px-3 py-1.5 text-[11px]",
        lg: "h-12 px-8 py-4 text-sm",
        icon: "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
