"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Loader2, User, Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "Groceries",
  "Water & utilities",
  "Food & dining",
  "Transport",
  "Household",
  "Other",
];

function getCurrencySymbol(currency = "INR") {
  try {
    const parts = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).formatToParts(0);
    return parts.find((part) => part.type === "currency")?.value || currency;
  } catch {
    return currency;
  }
}

export function AddExpenseDialog({
  open,
  onOpenChange,
  members,
  household,
  user,
  supabase,
  onSaved,
}) {
  const [form, setForm] = useState({
    title: "",
    category: "Groceries",
    amount: "",
    expense_type: "shared",
    paid_by: user.id,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        title: "",
        category: "Groceries",
        amount: "",
        expense_type: "shared",
        paid_by: user.id,
      });
      setFieldErrors({});
      setSaveError("");
      setBusy(false);
    }
  }, [open, user.id]);

  const currency = household?.currency || "INR";
  const currencySymbol = getCurrencySymbol(currency);
  const parsedAmount = Number(form.amount);
  const canPreviewSplit =
    form.expense_type === "shared" &&
    members.length > 0 &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0;
  const estimatedPerPerson = canPreviewSplit
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(parsedAmount / members.length)
    : null;

  function validate() {
    const errors = {};
    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      errors.title = "Enter what this expense was for.";
    } else if (trimmedTitle.length > 160) {
      errors.title = "Keep the description under 160 characters.";
    }

    if (!form.amount || String(form.amount).trim() === "") {
      errors.amount = "Enter an amount.";
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      errors.amount = "Amount must be greater than zero.";
    }

    if (!form.paid_by) {
      errors.paid_by = "Select who paid for this expense.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");

    if (!validate()) return;

    setBusy(true);
    const amount = Math.round(parsedAmount * 100) / 100;

    const { data: expense, error: insertError } = await supabase
      .from("expenses")
      .insert({
        household_id: household.id,
        created_by: user.id,
        paid_by: form.paid_by,
        expense_type: form.expense_type,
        title: form.title.trim(),
        category: form.category.trim() || "Other",
        amount,
        currency: household.currency,
        split_rule: "equal",
        spent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      setSaveError(insertError.message || "Could not save this expense. Please try again.");
      setBusy(false);
      return;
    }

    if (form.expense_type === "shared" && members.length) {
      const cents = Math.round(amount * 100);
      const each = Math.floor(cents / members.length);
      let remainder = cents - each * members.length;
      const splitRows = members.map((member) => {
        const shareCents = each + (remainder-- > 0 ? 1 : 0);
        return {
          household_id: household.id,
          expense_id: expense.id,
          user_id: member.user_id,
          amount: shareCents / 100,
        };
      });

      const { error: splitError } = await supabase.from("expense_splits").insert(splitRows);
      if (splitError) {
        setSaveError(`Expense saved, but its split needs attention: ${splitError.message}`);
        setBusy(false);
        onSaved();
        return;
      }
    }

    setBusy(false);
    onSaved();
    onOpenChange(false);
  }

  const currentMemberName =
    members.find((m) => m.user_id === user.id)?.display_name || "you";

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent aria-describedby="add-expense-desc">
        <DialogHeader>
          <DialogTitle>Add an expense</DialogTitle>
          <DialogDescription id="add-expense-desc">
            Record what was paid and choose whether to split it with {household?.name || "your household"}.
          </DialogDescription>
        </DialogHeader>

        <form id="add-expense-form" onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Group 1: Reason & Category */}
            <div className="space-y-4">
              <FormField
                id="expense-title"
                label="What was it for?"
                required
                error={fieldErrors.title}
              >
                <Input
                  id="expense-title"
                  value={form.title}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, title: e.target.value }));
                    if (fieldErrors.title) {
                      setFieldErrors((prev) => ({ ...prev, title: undefined }));
                    }
                  }}
                  placeholder="e.g. Water cans, groceries, petrol"
                  aria-invalid={Boolean(fieldErrors.title)}
                  aria-describedby={fieldErrors.title ? "expense-title-error" : undefined}
                  autoFocus
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="expense-amount"
                  label="Amount"
                  required
                  error={fieldErrors.amount}
                >
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 text-sm font-semibold text-automark-text-muted"
                    >
                      {currencySymbol}
                    </span>
                    <Input
                      id="expense-amount"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="0.01"
                      value={form.amount}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, amount: e.target.value }));
                        if (fieldErrors.amount) {
                          setFieldErrors((prev) => ({ ...prev, amount: undefined }));
                        }
                      }}
                      placeholder="0.00"
                      className="pl-8 tabular-nums font-semibold"
                      aria-invalid={Boolean(fieldErrors.amount)}
                      aria-describedby={fieldErrors.amount ? "expense-amount-error" : undefined}
                    />
                  </div>
                </FormField>

                <FormField id="expense-category" label="Category">
                  <Select
                    value={form.category}
                    onValueChange={(value) => setForm((prev) => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger id="expense-category" aria-label="Expense category">
                      <SelectValue placeholder="Choose category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </div>

            {/* Group 2: Payer */}
            <FormField
              id="expense-payer"
              label="Paid by"
              error={fieldErrors.paid_by}
            >
              <Select
                value={form.paid_by}
                onValueChange={(value) => {
                  setForm((prev) => ({ ...prev, paid_by: value }));
                  if (fieldErrors.paid_by) {
                    setFieldErrors((prev) => ({ ...prev, paid_by: undefined }));
                  }
                }}
              >
                <SelectTrigger
                  id="expense-payer"
                  aria-label="Paid by"
                  aria-invalid={Boolean(fieldErrors.paid_by)}
                >
                  <SelectValue placeholder="Select who paid" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={user.id}>Me ({currentMemberName})</SelectItem>
                  {members
                    .filter((m) => m.user_id !== user.id)
                    .map((member) => (
                      <SelectItem key={member.id} value={member.user_id}>
                        {member.display_name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </FormField>

            {/* Group 3: Shared vs Personal */}
            <div className="space-y-2">
              <Label id="expense-type-label">How should this be counted?</Label>
              <div
                role="radiogroup"
                aria-labelledby="expense-type-label"
                className="grid grid-cols-2 gap-2.5"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={form.expense_type === "shared"}
                  onClick={() => setForm((prev) => ({ ...prev, expense_type: "shared" }))}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-automark-surface",
                    form.expense_type === "shared"
                      ? "border-brand bg-brand-100 text-white shadow-sm"
                      : "border-automark-border bg-automark-body text-automark-text hover:bg-automark-elevated"
                  )}
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    <Users size={15} className={form.expense_type === "shared" ? "text-brand" : "text-automark-text-muted"} />
                    Shared
                  </span>
                  <span className="text-[11px] leading-4 text-automark-text-muted">
                    {estimatedPerPerson
                      ? `${estimatedPerPerson} each (${members.length})`
                      : `Split across ${members.length || 1} member${members.length === 1 ? "" : "s"}`}
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={form.expense_type === "personal"}
                  onClick={() => setForm((prev) => ({ ...prev, expense_type: "personal" }))}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-automark-surface",
                    form.expense_type === "personal"
                      ? "border-brand bg-brand-100 text-white shadow-sm"
                      : "border-automark-border bg-automark-body text-automark-text hover:bg-automark-elevated"
                  )}
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    <User size={15} className={form.expense_type === "personal" ? "text-brand" : "text-automark-text-muted"} />
                    Personal
                  </span>
                  <span className="text-[11px] leading-4 text-automark-text-muted">
                    Only for you, not split
                  </span>
                </button>
              </div>
            </div>

            {saveError && (
              <Alert variant="error" onDismiss={() => setSaveError("")}>
                {saveError}
              </Alert>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={busy}
              aria-busy={busy}
              className="w-full sm:w-auto"
            >
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  Save expense
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
