import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef(function Input(
  { className, type = "text", ...props },
  ref
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-automark-border bg-automark-body px-3.5 text-sm text-automark-text-light transition-colors placeholder:text-automark-text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-automark-danger aria-[invalid=true]:focus-visible:border-automark-danger aria-[invalid=true]:focus-visible:ring-automark-danger/25",
        className
      )}
      {...props}
    />
  );
});
