import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const styles = {
  error: "border-automark-danger/35 bg-automark-danger/10 text-[#ff9b9b]",
  success: "border-brand/35 bg-brand-50 text-[#d8ceff]",
  info: "border-automark-border bg-automark-elevated text-automark-text",
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export function Alert({ variant = "error", className, children, onDismiss }) {
  const Icon = icons[variant] || AlertCircle;
  const role = variant === "error" ? "alert" : "status";

  return (
    <div
      role={role}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-5 animate-panel-in",
        styles[variant] || styles.error,
        className
      )}
    >
      <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
