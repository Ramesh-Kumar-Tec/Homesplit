-- HomeSplit starter schema for Supabase/Postgres.
-- Run once in Supabase Dashboard > SQL Editor > New query.
-- All app-facing tables have RLS enabled. Only authenticated household members
-- can access rows, with extra checks for private expenses and personal bills.

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  unique (household_id, user_id),
  unique (id, household_id),
  unique (household_id, user_id, id)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete restrict default auth.uid(),
  paid_by uuid not null references auth.users(id) on delete restrict,
  expense_type text not null check (expense_type in ('shared', 'personal')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  category text not null default 'Other' check (char_length(trim(category)) between 1 and 80),
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  split_rule text not null default 'equal' check (split_rule in ('equal', 'custom', 'shares', 'percentage')),
  note text check (note is null or char_length(note) <= 1000),
  spent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, household_id),
  foreign key (household_id, paid_by) references public.household_members(household_id, user_id) on delete restrict,
  foreign key (household_id, created_by) references public.household_members(household_id, user_id) on delete restrict,
  check (expense_type = 'shared' or split_rule = 'equal')
);

create table if not exists public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null,
  expense_id uuid not null,
  user_id uuid not null,
  amount numeric(12,2) not null check (amount >= 0),
  share_units numeric(12,4) check (share_units is null or share_units > 0),
  percentage numeric(7,4) check (percentage is null or percentage between 0 and 100),
  created_at timestamptz not null default now(),
  unique (expense_id, user_id),
  foreign key (expense_id, household_id) references public.expenses(id, household_id) on delete cascade,
  foreign key (household_id, user_id) references public.household_members(household_id, user_id) on delete restrict
);

create table if not exists public.expense_reviews (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null,
  expense_id uuid not null,
  reviewer_id uuid not null,
  decision text not null check (decision in ('approved', 'flagged')),
  comment text check (comment is null or char_length(comment) <= 1000),
  reviewed_at timestamptz not null default now(),
  unique (expense_id, reviewer_id),
  foreign key (expense_id, household_id) references public.expenses(id, household_id) on delete cascade,
  foreign key (household_id, reviewer_id) references public.household_members(household_id, user_id) on delete restrict
);

create table if not exists public.recurring_bills (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete restrict default auth.uid(),
  bill_type text not null default 'shared' check (bill_type in ('shared', 'personal')),
  title text not null check (char_length(trim(title)) between 1 and 160),
  category text not null default 'Home' check (char_length(trim(category)) between 1 and 80),
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'yearly', 'custom')),
  interval_count integer not null default 1 check (interval_count > 0),
  next_due_on date,
  split_rule text not null default 'equal' check (split_rule in ('equal', 'custom', 'shares', 'percentage')),
  split_config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (household_id, created_by) references public.household_members(household_id, user_id) on delete restrict,
  check (bill_type = 'shared' or split_rule = 'equal')
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete restrict default auth.uid(),
  paid_by uuid not null,
  paid_to uuid not null,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  note text check (note is null or char_length(note) <= 500),
  settled_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (household_id, created_by) references public.household_members(household_id, user_id) on delete restrict,
  foreign key (household_id, paid_by) references public.household_members(household_id, user_id) on delete restrict,
  foreign key (household_id, paid_to) references public.household_members(household_id, user_id) on delete restrict,
  check (paid_by <> paid_to)
);

create index if not exists household_members_user_idx on public.household_members(user_id);
create index if not exists expenses_household_spent_idx on public.expenses(household_id, spent_at desc);
create index if not exists expenses_paid_by_idx on public.expenses(paid_by);
create index if not exists expense_splits_user_idx on public.expense_splits(household_id, user_id);
create index if not exists expense_reviews_household_idx on public.expense_reviews(household_id, expense_id);
create index if not exists recurring_bills_due_idx on public.recurring_bills(household_id, next_due_on) where is_active;
create index if not exists settlements_household_idx on public.settlements(household_id, settled_at desc);

-- These narrowly scoped SECURITY DEFINER helpers avoid recursive RLS checks
-- when a policy needs to check membership or an expense's visibility.
create or replace function public.is_household_member(target_household_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_household_admin(target_household_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = (select auth.uid())
      and hm.role = 'admin'
  );
$$;

create or replace function public.is_household_creator(target_household_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.households h
    where h.id = target_household_id and h.created_by = (select auth.uid())
  );
$$;

create or replace function public.can_view_expense(target_expense_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.expenses e
    where e.id = target_expense_id
      and (
        (e.expense_type = 'shared' and public.is_household_member(e.household_id))
        or (e.expense_type = 'personal' and e.paid_by = (select auth.uid()))
      )
  );
$$;

create or replace function public.can_manage_expense(target_expense_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.expenses e
    where e.id = target_expense_id
      and (
        e.paid_by = (select auth.uid())
        or (e.expense_type = 'shared' and public.is_household_admin(e.household_id))
      )
  );
$$;

create or replace function public.is_shared_expense(target_expense_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.expenses e
    where e.id = target_expense_id
      and e.expense_type = 'shared'
      and public.is_household_member(e.household_id)
  );
$$;

revoke all on function public.is_household_member(uuid) from public, anon;
revoke all on function public.is_household_admin(uuid) from public, anon;
revoke all on function public.is_household_creator(uuid) from public, anon;
revoke all on function public.can_view_expense(uuid) from public, anon;
revoke all on function public.can_manage_expense(uuid) from public, anon;
revoke all on function public.is_shared_expense(uuid) from public, anon;
grant execute on function public.is_household_member(uuid) to authenticated;
grant execute on function public.is_household_admin(uuid) to authenticated;
grant execute on function public.is_household_creator(uuid) to authenticated;
grant execute on function public.can_view_expense(uuid) to authenticated;
grant execute on function public.can_manage_expense(uuid) to authenticated;
grant execute on function public.is_shared_expense(uuid) to authenticated;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.expense_reviews enable row level security;
alter table public.recurring_bills enable row level security;
alter table public.settlements enable row level security;

-- A household creator first creates the household, then adds themselves as admin.
create policy households_select_member on public.households
  for select to authenticated using (public.is_household_member(id));
create policy households_insert_creator on public.households
  for insert to authenticated with check (created_by = (select auth.uid()));
create policy households_update_admin on public.households
  for update to authenticated using (public.is_household_admin(id))
  with check (public.is_household_admin(id));

create policy household_members_select_member on public.household_members
  for select to authenticated using (public.is_household_member(household_id));
create policy household_members_insert_admin_or_creator on public.household_members
  for insert to authenticated with check (
    (public.is_household_admin(household_id) and role = 'member')
    or (
      user_id = (select auth.uid()) and role = 'admin'
      and public.is_household_creator(household_id)
    )
  );

create policy expenses_select_visible on public.expenses
  for select to authenticated using (public.can_view_expense(id));
create policy expenses_insert_self on public.expenses
  for insert to authenticated with check (
    created_by = (select auth.uid()) and paid_by = (select auth.uid())
    and public.is_household_member(household_id)
  );
create policy expenses_update_creator on public.expenses
  for update to authenticated using (created_by = (select auth.uid()))
  with check (
    created_by = (select auth.uid()) and paid_by = (select auth.uid())
    and public.is_household_member(household_id)
  );
create policy expenses_delete_creator on public.expenses
  for delete to authenticated using (created_by = (select auth.uid()));

create policy expense_splits_select_visible on public.expense_splits
  for select to authenticated using (public.can_view_expense(expense_id));
create policy expense_splits_insert_manager on public.expense_splits
  for insert to authenticated with check (
    public.can_manage_expense(expense_id)
    and public.is_household_member(household_id)
    and user_id in (
      select hm.user_id from public.household_members hm
      where hm.household_id = expense_splits.household_id
    )
    and exists (
      select 1 from public.expenses e
      where e.id = expense_splits.expense_id
        and e.household_id = expense_splits.household_id
        and (e.expense_type = 'shared' or user_id = e.paid_by)
    )
  );
create policy expense_splits_update_manager on public.expense_splits
  for update to authenticated using (public.can_manage_expense(expense_id))
  with check (
    public.can_manage_expense(expense_id)
    and public.is_household_member(household_id)
    and exists (
      select 1 from public.expenses e
      where e.id = expense_splits.expense_id
        and e.household_id = expense_splits.household_id
        and (e.expense_type = 'shared' or user_id = e.paid_by)
    )
  );
create policy expense_splits_delete_manager on public.expense_splits
  for delete to authenticated using (public.can_manage_expense(expense_id));

create policy expense_reviews_select_visible on public.expense_reviews
  for select to authenticated using (
    public.can_view_expense(expense_id) and public.is_shared_expense(expense_id)
  );
create policy expense_reviews_insert_own on public.expense_reviews
  for insert to authenticated with check (
    reviewer_id = (select auth.uid())
    and public.is_household_member(household_id)
    and public.is_shared_expense(expense_id)
  );
create policy expense_reviews_update_own on public.expense_reviews
  for update to authenticated using (
    reviewer_id = (select auth.uid()) and public.is_shared_expense(expense_id)
  ) with check (
    reviewer_id = (select auth.uid())
    and public.is_household_member(household_id)
    and public.is_shared_expense(expense_id)
  );

create policy recurring_bills_select_member on public.recurring_bills
  for select to authenticated using (
    public.is_household_member(household_id)
    and (bill_type = 'shared' or created_by = (select auth.uid()))
  );
create policy recurring_bills_insert_member on public.recurring_bills
  for insert to authenticated with check (
    created_by = (select auth.uid()) and public.is_household_member(household_id)
  );
create policy recurring_bills_update_creator on public.recurring_bills
  for update to authenticated using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()) and public.is_household_member(household_id));
create policy recurring_bills_delete_creator on public.recurring_bills
  for delete to authenticated using (created_by = (select auth.uid()));

create policy settlements_select_member on public.settlements
  for select to authenticated using (public.is_household_member(household_id));
create policy settlements_insert_self on public.settlements
  for insert to authenticated with check (
    created_by = (select auth.uid()) and paid_by = (select auth.uid())
    and public.is_household_member(household_id)
  );
create policy settlements_update_creator on public.settlements
  for update to authenticated using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()) and paid_by = (select auth.uid()));
create policy settlements_delete_creator on public.settlements
  for delete to authenticated using (created_by = (select auth.uid()));

-- The project setup page's "grant API access automatically" option can stay off.
-- Give only signed-in users these table privileges; RLS still limits each row.
grant usage on schema public to authenticated;
grant select, insert, update on public.households to authenticated;
grant select, insert on public.household_members to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;
grant select, insert, update, delete on public.expense_splits to authenticated;
grant select, insert, update on public.expense_reviews to authenticated;
grant select, insert, update, delete on public.recurring_bills to authenticated;
grant select, insert, update, delete on public.settlements to authenticated;
