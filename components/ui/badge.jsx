import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border border-brand/25 bg-brand-50 text-brand",
        neutral: "border border-automark-border bg-automark-elevated text-automark-text",
        amber: "border border-amber-500/30 bg-amber-500/15 text-amber-300",
        violet: "border border-brand/30 bg-brand-100 text-brand",
        destructive: "border border-automark-danger/30 bg-automark-danger/15 text-automark-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
