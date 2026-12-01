-- Fix `INSERT ... RETURNING *` on `public.expenses` failing RLS.
-- `expenses_select_visible` previously called `can_view_expense(id)`, which is a
-- STABLE function that re-queries `public.expenses` using the outer statement's
-- pre-insert snapshot, so newly inserted rows were invisible to `RETURNING *`.
-- Checking the row's own columns directly preserves identical visibility rules
-- without re-querying `public.expenses`.

drop policy if exists expenses_select_visible on public.expenses;

create policy expenses_select_visible on public.expenses
  for select to authenticated using (
    (expense_type = 'shared' and public.is_household_member(household_id))
    or (expense_type = 'personal' and paid_by = (select auth.uid()))
  );
