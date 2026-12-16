import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
// shadcn/ui-style Button on Radix Slot (asChild). MIT, see THIRD_PARTY.md.
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-pill px-6 text-action font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-on-primary shadow-button hover:bg-primary-hover",
        outline: "bg-surface text-ink shadow-control hover:bg-muted",
        ghost: "text-accent hover:bg-muted",
        destructive: "bg-danger text-on-primary",
      },
      size: {
        default: "min-h-12",
        sm: "min-h-9 px-4 text-caption",
        lg: "min-h-15",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
