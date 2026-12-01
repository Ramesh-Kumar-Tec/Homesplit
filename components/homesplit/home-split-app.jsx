"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Clock3,
  Copy,
  Droplets,
  House,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  ReceiptText,
  Settings2,
  ShoppingBasket,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { AddExpenseDialog } from "@/components/homesplit/add-expense-dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "overview", label: "Overview", short: "Home", icon: LayoutDashboard },
  { id: "expenses", label: "Expenses", short: "Expenses", icon: ReceiptText },
  { id: "people", label: "People", short: "People", icon: Users },
  { id: "bills", label: "Recurring bills", short: "Bills", icon: Clock3 },
];

const money = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

function Avatar({ name, size = "md" }) {
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  const palette = [
    "border border-brand/30 bg-brand-100 text-brand",
    "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
    "border border-amber-500/30 bg-amber-500/15 text-amber-300",
  ][(name || "").length % 3];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        palette,
        size === "sm" ? "size-8 text-xs" : "size-10 text-sm"
      )}
    >
      {initial}
    </span>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-deep to-brand text-white shadow-[0_4px_16px_rgba(147,122,255,0.3)]">
        <House size={20} />
      </div>
      <div>
        <p className="font-display text-[17px] font-bold tracking-tight text-automark-text-light">
          homesplit
        </p>
        <p className="-mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-automark-text-muted">
          together, clearly
        </p>
      </div>
    </div>
  );
}

function AuthPanel({ supabase }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
          },
        });
        if (authError) throw authError;
        if (!data.session) {
          setMessage("Account created. Check your email to confirm, then sign in here.");
        } else {
          setMessage("Account created. Set up or join your household next.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
      }
    } catch (submitError) {
      setError(submitError.message || "We couldn’t complete that. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-automark-body lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-automark-border bg-automark-surface p-12 text-automark-text lg:flex">
        <div className="automark-glow pointer-events-none absolute -left-24 -top-24 size-[520px] rounded-full blur-2xl" />
        <div className="relative z-10">
          <Brand />
        </div>
        <div className="relative z-10 max-w-lg">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand">
            <House size={14} /> Your home, in sync
          </span>
          <h1 className="font-display text-5xl font-bold leading-[1.08] tracking-tight text-white">
            Make shared spending feel effortless.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-automark-text-muted">
            Keep track of groceries, bills, and everyday costs that keep a household running smoothly.
          </p>
        </div>
        <p className="relative z-10 text-xs text-automark-text-muted">
          Private to your household. Clear for everyone.
        </p>
      </section>

      <section className="relative flex min-h-screen items-center justify-center p-5 md:p-10">
        <div className="w-full max-w-[420px] animate-panel-in">
          <div className="mb-8 lg:hidden">
            <Brand />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand">
            Welcome to HomeSplit
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white">
            {mode === "signin" ? "Sign in to your home" : "Create your account"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-automark-text-muted">
            Each person joins from this webpage with their own account. No invitation email is needed.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "signup" && (
              <FormField id="signup-name" label="Your name" required>
                <Input
                  id="signup-name"
                  required
                  minLength={2}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Ramesh"
                />
              </FormField>
            )}

            <FormField id="email" label="Email" required>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>

            <FormField id="password" label="Password" required>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </FormField>

            {error && <Alert variant="error">{error}</Alert>}
            {message && <Alert variant="success">{message}</Alert>}

            <Button disabled={busy} className="w-full">
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Please wait…
                </>
              ) : (
                <>
                  {mode === "signin" ? "Sign in" : "Create account"}
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-automark-text-muted">
            {mode === "signin" ? "New to this household?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError("");
                setMessage("");
              }}
              className="font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>

          <p className="mt-8 text-center text-[11px] leading-5 text-automark-text-muted">
            Your password is handled by Supabase Auth and is never stored in HomeSplit tables.
          </p>
        </div>
      </section>
    </main>
  );
}

function HouseholdSetup({ supabase, user, onReady, onSignOut }) {
  const [mode, setMode] = useState("create");
  const [houseName, setHouseName] = useState("");
  const [displayName, setDisplayName] = useState(user.user_metadata?.display_name || "");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function createHome(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data, error: createError } = await supabase.rpc("create_home", {
      p_name: houseName,
      p_display_name: displayName,
      p_currency: "INR",
    });
    setBusy(false);
    if (createError) {
      setError(createError.message);
      return;
    }
    const result = Array.isArray(data) ? data[0] : data;
    onReady({ householdId: result.household_id });
  }

  async function joinHome(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data, error: joinError } = await supabase.rpc("join_home", {
      p_join_code: joinCode.trim(),
      p_display_name: displayName,
    });
    setBusy(false);
    if (joinError) {
      setError(joinError.message);
      return;
    }
    onReady({ householdId: data });
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-automark-body p-5">
      <div className="automark-glow pointer-events-none absolute top-0 size-[480px] rounded-full blur-3xl" />
      <Card className="relative z-10 w-full max-w-[480px] animate-panel-in p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <Brand />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onSignOut}
          >
            <LogOut size={15} />
            Sign out
          </Button>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
          One quick setup
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white">
          Set up your household
        </h1>
        <p className="mt-2 text-sm leading-6 text-automark-text-muted">
          Create a home and share its code, or enter a code to join an existing household.
        </p>

        <div
          role="tablist"
          aria-label="Household setup mode"
          className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl border border-automark-border bg-automark-body p-1"
        >
          {[
            ["create", "Create a home"],
            ["join", "Join a home"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                setError("");
              }}
              className={cn(
                "h-10 rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                mode === id
                  ? "bg-automark-elevated text-white shadow-sm"
                  : "text-automark-text-muted hover:text-automark-text-light"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <form className="mt-5 space-y-4" onSubmit={mode === "create" ? createHome : joinHome}>
          <FormField id="member-name" label="Your name" required>
            <Input
              id="member-name"
              required
              minLength={2}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Ramesh"
            />
          </FormField>

          {mode === "create" ? (
            <FormField id="home-name" label="Household name" required>
              <Input
                id="home-name"
                required
                minLength={2}
                value={houseName}
                onChange={(e) => setHouseName(e.target.value)}
                placeholder="e.g. Our Home"
              />
            </FormField>
          ) : (
            <FormField id="join-code" label="Household code" required>
              <Input
                id="join-code"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Enter the code shared by your household"
                className="uppercase tracking-wider"
              />
            </FormField>
          )}

          {error && <Alert variant="error">{error}</Alert>}

          <Button disabled={busy} className="w-full">
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                {mode === "create" ? "Create household" : "Join household"}
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>
      </Card>
    </main>
  );
}

function EmptyCard({ icon: Icon, title, detail, action, onAction }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-automark-border bg-automark-body/40 px-5 py-8 text-center">
      <span className="mb-3 grid size-11 place-items-center rounded-2xl border border-brand/25 bg-brand-50 text-brand">
        <Icon size={20} />
      </span>
      <h3 className="font-display text-sm font-bold text-automark-text-light">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-5 text-automark-text-muted">{detail}</p>
      {action && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onAction}
          className="mt-4"
        >
          {action}
        </Button>
      )}
    </div>
  );
}

function ExpenseRow({
  expense,
  payer,
  currency,
  canApprove,
  approving,
  onApprove,
  compact = false,
}) {
  const categoryLower = expense.category?.toLowerCase() || "";
  const Icon = categoryLower.includes("water")
    ? Droplets
    : categoryLower.includes("food")
      ? Utensils
      : ShoppingBasket;

  const isPersonal = expense.expense_type === "personal";

  return (
    <div
      className={cn(
        "flex items-center gap-3.5 px-5 transition-colors hover:bg-automark-elevated/60",
        compact ? "py-3.5" : "py-4 md:px-6"
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl border",
          isPersonal
            ? "border-automark-border bg-automark-elevated text-automark-text"
            : "border-brand/25 bg-brand-50 text-brand"
        )}
      >
        <Icon size={18} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-automark-text-light">
            {expense.title}
          </p>
          {isPersonal && <Badge variant="neutral">Personal</Badge>}
        </div>
        <p className="mt-0.5 truncate text-xs text-automark-text-muted">
          {expense.category} · {payer} paid ·{" "}
          {new Intl.DateTimeFormat("en", {
            month: "short",
            day: "numeric",
          }).format(new Date(expense.spent_at))}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="text-sm font-bold tabular-nums text-white">
          {money(expense.amount, currency)}
        </p>
        {!isPersonal && canApprove && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={approving}
            onClick={onApprove}
            className="h-7 rounded-lg px-2.5 text-[11px]"
          >
            {approving ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Check size={12} />
            )}
            Approve
          </Button>
        )}
        {!isPersonal && !canApprove && (
          <span className="text-[11px] font-medium text-automark-text-muted">
            {expense.split_rule} split
          </span>
        )}
      </div>
    </div>
  );
}

export default function HomeSplitApp() {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [household, setHousehold] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [mySplitRows, setMySplitRows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [bills, setBills] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [busy, setBusy] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const loadHousehold = useCallback(
    async (userId) => {
      setBusy(true);
      setError("");
      const { data: member, error: memberError } = await supabase
        .from("household_members")
        .select("id, household_id, user_id, display_name, role, joined_at")
        .eq("user_id", userId)
        .limit(1)
        .maybeSingle();

      if (memberError) {
        setError(memberError.message);
        setHousehold(null);
        setBusy(false);
        return;
      }

      if (!member) {
        setHousehold(null);
        setMembers([]);
        setBusy(false);
        return;
      }

      const { data: home, error: homeError } = await supabase
        .from("households")
        .select("id, name, currency, join_code")
        .eq("id", member.household_id)
        .single();

      if (homeError) {
        setError(homeError.message);
        setBusy(false);
        return;
      }

      const [memberResult, expenseResult, reviewResult, billResult, splitResult] =
        await Promise.all([
          supabase
            .from("household_members")
            .select("id, household_id, user_id, display_name, role, joined_at")
            .eq("household_id", home.id)
            .order("joined_at"),
          supabase
            .from("expenses")
            .select(
              "id, household_id, created_by, paid_by, expense_type, title, category, amount, currency, split_rule, note, spent_at, created_at"
            )
            .eq("household_id", home.id)
            .order("spent_at", { ascending: false }),
          supabase
            .from("expense_reviews")
            .select("id, household_id, expense_id, reviewer_id, decision, reviewed_at")
            .eq("household_id", home.id),
          supabase
            .from("recurring_bills")
            .select(
              "id, household_id, created_by, bill_type, title, category, amount, currency, frequency, next_due_on, split_rule, is_active"
            )
            .eq("household_id", home.id)
            .eq("is_active", true),
          supabase
            .from("expense_splits")
            .select("id, amount, expense_id, user_id")
            .eq("household_id", home.id)
            .eq("user_id", userId),
        ]);

      const queryError =
        memberResult.error ||
        expenseResult.error ||
        reviewResult.error ||
        billResult.error ||
        splitResult.error;
      if (queryError) setError(queryError.message);

      setHousehold(home);
      setMembers(memberResult.data || []);
      setExpenses(expenseResult.data || []);
      setReviews(reviewResult.data || []);
      setBills(billResult.data || []);
      setMySplitRows(splitResult.data || []);
      setBusy(false);
    },
    [supabase]
  );

  useEffect(() => {
    let active = true;
    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;
      setUser(session?.user || null);
      if (session?.user) await loadHousehold(session.user.id);
      if (active) setAuthReady(true);
    }
    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user || null);
      if (session?.user) loadHousehold(session.user.id);
      else {
        setHousehold(null);
        setMembers([]);
        setExpenses([]);
        setBills([]);
        setReviews([]);
        setMySplitRows([]);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadHousehold]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const pendingCount = useMemo(
    () =>
      expenses.filter((expense) => {
        if (expense.expense_type !== "shared") return false;
        const approvals = reviews.filter(
          (review) =>
            review.expense_id === expense.id && review.decision === "approved"
        ).length;
        return approvals < members.length;
      }).length,
    [expenses, reviews, members.length]
  );

  const sharedTotal = useMemo(
    () =>
      expenses
        .filter((expense) => expense.expense_type === "shared")
        .reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses]
  );

  const myShare = useMemo(
    () => mySplitRows.reduce((sum, split) => sum + Number(split.amount), 0),
    [mySplitRows]
  );

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setHousehold(null);
  }

  async function afterHouseholdSetup() {
    if (user) await loadHousehold(user.id);
    setActiveTab("overview");
  }

  async function copyJoinCode() {
    if (!household?.join_code) return;
    await navigator.clipboard.writeText(household.join_code);
    setCopied(true);
    setNotice("Household code copied to clipboard.");
    setTimeout(() => setCopied(false), 1800);
  }

  async function approveExpense(expenseId) {
    setApprovingId(expenseId);
    const { error: reviewError } = await supabase.from("expense_reviews").upsert(
      {
        household_id: household.id,
        expense_id: expenseId,
        reviewer_id: user.id,
        decision: "approved",
      },
      { onConflict: "expense_id,reviewer_id" }
    );
    setApprovingId(null);
    if (reviewError) {
      setError(reviewError.message);
    } else {
      setNotice("Expense approved.");
      await loadHousehold(user.id);
    }
  }

  if (!authReady) {
    return (
      <main className="grid min-h-screen place-items-center bg-automark-body">
        <div className="flex items-center gap-2.5 text-sm font-medium text-automark-text-muted">
          <Loader2 size={18} className="animate-spin text-brand" />
          Loading HomeSplit…
        </div>
      </main>
    );
  }

  if (!user) return <AuthPanel supabase={supabase} />;
  if (!household && !busy) {
    return (
      <HouseholdSetup
        supabase={supabase}
        user={user}
        onReady={afterHouseholdSetup}
        onSignOut={signOut}
      />
    );
  }
  if (busy && !household) {
    return (
      <main className="grid min-h-screen place-items-center bg-automark-body">
        <div className="flex items-center gap-2.5 text-sm font-medium text-automark-text-muted">
          <Loader2 size={18} className="animate-spin text-brand" />
          Loading your household…
        </div>
      </main>
    );
  }

  const currency = household?.currency || "INR";
  const displayedExpenses = activeTab === "expenses" ? expenses : expenses.slice(0, 5);
  const currentMember = members.find((m) => m.user_id === user.id);
  const memberName = (id) =>
    members.find((member) => member.user_id === id)?.display_name || "Household member";

  const pageMeta = {
    overview: {
      title: "Your home at a glance",
      subtitle: "A live summary of what your household has recorded.",
    },
    expenses: {
      title: "Household expenses",
      subtitle: "Shared and personal spending saved by your household.",
    },
    people: {
      title: "Household members",
      subtitle: "People can join from this webpage using your household code.",
    },
    bills: {
      title: "Recurring bills",
      subtitle: "Regular household bills saved by your home.",
    },
  }[activeTab];

  return (
    <div className="app-shell flex bg-automark-body text-automark-text">
      {/* Desktop Sidebar */}
      <aside className="sidebar sticky top-0 hidden h-screen flex-col border-r border-automark-border bg-automark-surface px-5 py-7 md:flex">
        <Brand />

        <div className="mt-8 flex items-center gap-3 rounded-xl border border-automark-border bg-automark-body/70 px-3 py-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-brand/25 bg-brand-50 text-brand">
            <House size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-automark-text-light">
              {household.name}
            </span>
            <span className="block text-[11px] text-automark-text-muted">
              {members.length} member{members.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <p className="mb-2.5 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-automark-text-muted">
          Workspace
        </p>

        <nav aria-label="Sidebar navigation" className="space-y-1">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex h-11 w-full items-center justify-between rounded-xl px-3 text-[13px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  active
                    ? "border border-brand/25 bg-brand-50 text-white"
                    : "text-automark-text-muted hover:bg-automark-elevated hover:text-automark-text-light"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon size={17} className={active ? "text-brand" : undefined} />
                  {label}
                </span>
                {id === "expenses" && pendingCount > 0 && (
                  <Badge variant="amber" className="tabular-nums">
                    {pendingCount}
                  </Badge>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-brand/20 bg-brand-50/60 p-4">
          <div className="mb-2.5 grid size-8 place-items-center rounded-xl bg-automark-surface text-brand">
            <CircleHelp size={16} />
          </div>
          <p className="font-display text-xs font-bold text-automark-text-light">
            Live household data
          </p>
          <p className="mt-1 text-[11px] leading-4 text-automark-text-muted">
            Every total and entry comes directly from your household’s saved records.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="mt-4 flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-automark-text-muted transition-colors hover:bg-automark-elevated hover:text-automark-text-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <LogOut size={16} />
          Sign out
        </button>

        <div className="mt-2 flex items-center gap-3 border-t border-automark-border px-2 pt-4">
          <Avatar name={currentMember?.display_name || user.email} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-automark-text-light">
              {currentMember?.display_name || user.email}
            </p>
            <p className="text-[11px] capitalize text-automark-text-muted">
              {currentMember?.role || "member"}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content relative mx-auto min-w-0 flex-1 pb-24 md:pb-12">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-automark-border bg-automark-body/90 px-5 backdrop-blur-md md:h-[82px] md:px-9">
          <div className="flex items-center gap-3 md:hidden">
            <Brand />
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium text-automark-text-muted">
              {new Intl.DateTimeFormat("en", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(new Date())}
            </p>
            <h1 className="font-display mt-0.5 text-lg font-bold tracking-tight text-white">
              Welcome, {currentMember?.display_name || "home"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden -space-x-2 sm:flex">
              {members.slice(0, 3).map((member) => (
                <Avatar key={member.id} name={member.display_name} size="sm" />
              ))}
            </div>
            {(activeTab === "overview" || activeTab === "expenses") && (
              <Button
                type="button"
                onClick={() => setShowAddExpense(true)}
                size="sm"
                className="h-10 rounded-xl px-4 md:h-11 md:px-5 md:text-sm"
              >
                <Plus size={16} />
                <span>Add expense</span>
              </Button>
            )}
          </div>
        </header>

        <div className="mx-auto max-w-[1100px] px-5 pt-6 md:px-9 md:pt-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand md:hidden">
                <span className="size-2 rounded-full bg-brand" />
                {household.name}
              </div>
              <h2 className="font-display text-[22px] font-bold tracking-tight text-white md:text-[28px]">
                {pageMeta.title}
              </h2>
              <p className="mt-1 text-[13px] text-automark-text-muted md:text-sm">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          {error && (
            <Alert variant="error" className="mb-5" onDismiss={() => setError("")}>
              {error}
            </Alert>
          )}
          {notice && (
            <Alert variant="success" className="mb-5" onDismiss={() => setNotice("")}>
              {notice}
            </Alert>
          )}

          <div key={activeTab} className="animate-panel-in">
            {activeTab === "people" ? (
              <section className="grid gap-5 lg:grid-cols-[1.3fr_0.9fr]">
                <Card className="overflow-hidden">
                  <CardHeader className="flex-row items-center justify-between border-b border-automark-border">
                    <div>
                      <CardTitle>People in {household.name}</CardTitle>
                      <CardDescription>
                        {members.length} member{members.length === 1 ? "" : "s"} connected
                      </CardDescription>
                    </div>
                    <span className="grid size-9 place-items-center rounded-xl border border-brand/25 bg-brand-50 text-brand">
                      <Users size={17} />
                    </span>
                  </CardHeader>

                  {members.length ? (
                    <div className="divide-y divide-automark-border">
                      {members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-3.5 px-5 py-4 md:px-6"
                        >
                          <Avatar name={member.display_name} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-automark-text-light">
                              {member.display_name}
                              {member.user_id === user.id && (
                                <span className="ml-1.5 text-xs font-normal text-automark-text-muted">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-automark-text-muted">
                              Joined{" "}
                              {new Intl.DateTimeFormat("en", {
                                dateStyle: "medium",
                              }).format(new Date(member.joined_at))}
                            </p>
                          </div>
                          <Badge variant="neutral" className="capitalize">
                            {member.role}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-5">
                      <EmptyCard
                        icon={Users}
                        title="No household members yet"
                        detail="Share the household code so the others can join from the webpage."
                      />
                    </div>
                  )}
                </Card>

                <Card className="p-5 md:p-6">
                  <div className="grid size-10 place-items-center rounded-xl border border-brand/25 bg-brand-50 text-brand">
                    <House size={18} />
                  </div>
                  <h3 className="font-display mt-4 text-base font-bold text-white">
                    Invite with your household code
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-automark-text-muted">
                    Each person creates an account on this webpage, chooses “Join a home,” and enters this code. No email invitation is required.
                  </p>
                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-automark-border bg-automark-body p-3">
                    <code className="min-w-0 flex-1 break-all text-sm font-bold tracking-[0.14em] text-white">
                      {household.join_code}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={copyJoinCode}
                      aria-label="Copy household code"
                      className="size-9 shrink-0 rounded-lg"
                    >
                      {copied ? (
                        <Check size={16} className="text-brand" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </Button>
                  </div>
                  <p className="mt-3 text-[11px] leading-4 text-automark-text-muted">
                    Share this code privately with the people in your household.
                  </p>
                </Card>
              </section>
            ) : activeTab === "bills" ? (
              <section>
                {bills.length ? (
                  <Card className="divide-y divide-automark-border overflow-hidden">
                    {bills.map((bill) => (
                      <div
                        key={bill.id}
                        className="flex items-center gap-3.5 px-5 py-4 md:px-6"
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/25 bg-brand-50 text-brand">
                          <Utensils size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-automark-text-light">
                            {bill.title}
                          </p>
                          <p className="mt-0.5 text-xs capitalize text-automark-text-muted">
                            {bill.frequency}
                            {bill.next_due_on ? ` · Due ${bill.next_due_on}` : ""}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-white">
                          {money(bill.amount, bill.currency)}
                        </span>
                      </div>
                    ))}
                  </Card>
                ) : (
                  <EmptyCard
                    icon={Clock3}
                    title="No recurring bills yet"
                    detail="Regular household bills saved for your home will appear here."
                  />
                )}
              </section>
            ) : activeTab === "expenses" ? (
              <Card className="overflow-hidden">
                {displayedExpenses.length ? (
                  <div className="divide-y divide-automark-border">
                    {displayedExpenses.map((expense) => (
                      <ExpenseRow
                        key={expense.id}
                        expense={expense}
                        payer={memberName(expense.paid_by)}
                        currency={currency}
                        canApprove={
                          expense.expense_type === "shared" &&
                          !reviews.some(
                            (r) => r.expense_id === expense.id && r.reviewer_id === user.id
                          )
                        }
                        approving={approvingId === expense.id}
                        onApprove={() => approveExpense(expense.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-5">
                    <EmptyCard
                      icon={ReceiptText}
                      title="No expenses recorded yet"
                      detail="Your household’s shared and personal spending will appear here once someone adds an expense."
                      action="Add the first expense"
                      onAction={() => setShowAddExpense(true)}
                    />
                  </div>
                )}
              </Card>
            ) : (
              <>
                {/* Summary KPI Cards */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="relative overflow-hidden rounded-2xl border border-brand/30 bg-gradient-to-br from-brand-deep to-[#261a73] p-5 text-white shadow-[0_12px_36px_rgba(77,54,208,0.28)] sm:col-span-2 xl:col-span-1 md:p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-medium text-white/80">
                        Shared home spending
                      </p>
                      <span className="grid size-9 place-items-center rounded-xl bg-white/15">
                        <Wallet size={17} />
                      </span>
                    </div>
                    <p className="font-display mt-5 text-[34px] font-bold tracking-tight tabular-nums">
                      {money(sharedTotal, currency)}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                      <div className="flex -space-x-2">
                        {members.slice(0, 3).map((member) => (
                          <span
                            key={member.id}
                            className="inline-flex size-7 items-center justify-center rounded-full border-2 border-brand-deep bg-automark-surface text-[10px] font-bold text-brand"
                          >
                            {member.display_name[0]?.toUpperCase()}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-white/80">
                        {members.length} household member{members.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>

                  <Card className="p-5 md:p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-medium text-automark-text-muted">
                        Your estimated share
                      </p>
                      <span className="grid size-9 place-items-center rounded-xl border border-brand/25 bg-brand-50 text-brand">
                        <ArrowDownLeft size={17} />
                      </span>
                    </div>
                    <p className="font-display mt-5 text-[30px] font-bold tracking-tight tabular-nums text-white">
                      {money(myShare, currency)}
                    </p>
                    <p className="mt-2 text-xs text-automark-text-muted">
                      Your equal share of shared expenses
                    </p>
                  </Card>

                  <Card className="p-5 md:p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-medium text-automark-text-muted">
                        Needs a review
                      </p>
                      <span className="grid size-9 place-items-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
                        <Clock3 size={17} />
                      </span>
                    </div>
                    <p className="font-display mt-5 text-[30px] font-bold tracking-tight tabular-nums text-white">
                      {pendingCount}{" "}
                      <span className="text-base font-semibold text-automark-text-muted">
                        expense{pendingCount === 1 ? "" : "s"}
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-automark-text-muted">
                      Waiting for household approval
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("expenses")}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      Review expenses <ArrowRight size={14} />
                    </button>
                  </Card>
                </section>

                {/* Recent Expenses & Bills */}
                <section className="mt-6 grid gap-5 lg:grid-cols-[1.65fr_1fr]">
                  <Card className="overflow-hidden">
                    <CardHeader className="flex-row items-center justify-between border-b border-automark-border">
                      <div>
                        <CardTitle>Recent expenses</CardTitle>
                        <CardDescription>
                          Latest entries from your household
                        </CardDescription>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("expenses")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        See all <ArrowRight size={14} />
                      </button>
                    </CardHeader>

                    {expenses.length ? (
                      <div className="divide-y divide-automark-border">
                        {displayedExpenses.map((expense) => (
                          <ExpenseRow
                            key={expense.id}
                            expense={expense}
                            payer={memberName(expense.paid_by)}
                            currency={currency}
                            canApprove={
                              expense.expense_type === "shared" &&
                              !reviews.some(
                                (r) => r.expense_id === expense.id && r.reviewer_id === user.id
                              )
                            }
                            approving={approvingId === expense.id}
                            onApprove={() => approveExpense(expense.id)}
                            compact
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="p-5">
                        <EmptyCard
                          icon={ShoppingBasket}
                          title="Your expense list is empty"
                          detail="Start with groceries, petrol, a water can, or any household expense."
                          action="Add your first expense"
                          onAction={() => setShowAddExpense(true)}
                        />
                      </div>
                    )}
                  </Card>

                  <Card className="p-5 md:p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>Regular household bills</CardTitle>
                        <CardDescription className="mt-1">
                          Active recurring bills
                        </CardDescription>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="View recurring bills"
                        onClick={() => setActiveTab("bills")}
                        className="size-9"
                      >
                        <Settings2 size={16} />
                      </Button>
                    </div>

                    {bills.length ? (
                      <div className="mt-4 divide-y divide-automark-border">
                        {bills.slice(0, 4).map((bill) => (
                          <div key={bill.id} className="flex items-center gap-3 py-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-automark-border bg-automark-elevated text-automark-text">
                              <Utensils size={16} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-automark-text-light">
                                {bill.title}
                              </p>
                              <p className="mt-0.5 text-[11px] capitalize text-automark-text-muted">
                                {bill.frequency}
                              </p>
                            </div>
                            <p className="text-xs font-bold tabular-nums text-white">
                              {money(bill.amount, bill.currency)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-4">
                        <EmptyCard
                          icon={Clock3}
                          title="No bills added"
                          detail="Recurring bills saved for your household will show up here."
                          action="View bills"
                          onAction={() => setActiveTab("bills")}
                        />
                      </div>
                    )}
                  </Card>
                </section>

                {/* Bottom Quick Info */}
                <section className="mt-5 grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("people")}
                    className="soft-card flex items-center gap-4 rounded-2xl p-4 text-left transition-colors hover:bg-automark-elevated/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand md:p-5"
                  >
                    <div className="flex -space-x-2">
                      {members.slice(0, 3).map((member) => (
                        <Avatar key={member.id} name={member.display_name} size="sm" />
                      ))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xs font-bold text-automark-text-light">
                        Your household
                      </p>
                      <p className="mt-0.5 text-[11px] text-automark-text-muted">
                        {members.length} member{members.length === 1 ? "" : "s"} · Manage or invite
                      </p>
                    </div>
                    <ArrowRight size={16} className="text-automark-text-muted" />
                  </button>

                  <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand-50/50 px-4 py-4 md:px-5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-automark-surface text-brand">
                      <Check size={17} />
                    </span>
                    <div>
                      <p className="font-display text-xs font-bold text-automark-text-light">
                        Review shared spending together
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-automark-text-muted">
                        Personal expenses stay out of the shared household split.
                      </p>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className="mobile-nav fixed inset-x-0 bottom-0 z-30 border-t border-automark-border bg-automark-surface/95 px-2 pt-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {navItems.map(({ id, short, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  "relative flex min-h-[48px] min-w-[68px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  active
                    ? "text-white"
                    : "text-automark-text-muted hover:text-automark-text-light"
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-11 place-items-center rounded-full transition-colors",
                    active ? "bg-brand-100 text-brand" : "bg-transparent"
                  )}
                >
                  <Icon size={18} strokeWidth={active ? 2.3 : 1.8} />
                </span>
                <span>{short}</span>
                {id === "expenses" && pendingCount > 0 && (
                  <span className="absolute right-2.5 top-1 grid min-w-[16px] place-items-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-black tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <AddExpenseDialog
        open={showAddExpense}
        onOpenChange={setShowAddExpense}
        members={members}
        household={household}
        user={user}
        supabase={supabase}
        onSaved={() => {
          setNotice("Expense saved to your household.");
          loadHousehold(user.id);
        }}
      />
    </div>
  );
}
