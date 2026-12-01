import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  children,
}) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>
          {label}
          {required && <span className="ml-0.5 text-automark-danger" aria-hidden="true">*</span>}
        </Label>
        {hint && (
          <span id={hintId} className="text-[11px] text-automark-text-muted">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-automark-danger">
          {error}
        </p>
      )}
    </div>
  );
}
