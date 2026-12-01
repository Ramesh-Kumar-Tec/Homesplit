import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-automark-body active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-brand-deep to-brand text-white shadow-[0_4px_20px_rgba(147,122,255,0.28)] hover:brightness-110",
        secondary:
          "border border-brand/25 bg-brand-50 text-brand hover:bg-brand-100",
        ghost:
          "text-automark-text-muted hover:bg-automark-elevated hover:text-automark-text-light",
        outline:
          "border border-automark-border bg-automark-surface text-automark-text hover:bg-automark-elevated hover:text-white",
        destructive:
          "bg-automark-danger text-white shadow-sm hover:brightness-110",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-lg px-3.5 text-xs",
        lg: "h-12 px-6 text-[15px]",
        icon: "size-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export const Button = forwardRef(function Button(
  { className, variant, size, asChild = false, ...props },
  ref
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
});
