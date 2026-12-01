-- Website-only household setup. Members create their own HomeSplit accounts
-- and join with a code; no Supabase dashboard invitation is required.

alter table public.households
  add column if not exists join_code text;

update public.households
set join_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
where join_code is null;

alter table public.households
  alter column join_code set default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
alter table public.households
  alter column join_code set not null;

create unique index if not exists households_join_code_uidx
  on public.households(join_code);

create or replace function public.create_home(p_name text, p_display_name text, p_currency text default 'INR')
returns table (household_id uuid, join_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_household_id uuid;
  new_join_code text;
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Sign in before creating a household';
  end if;

  if nullif(trim(p_name), '') is null or nullif(trim(p_display_name), '') is null then
    raise exception 'Enter a household name and your name';
  end if;

  insert into public.households as h (name, currency, created_by)
  values (trim(p_name), upper(coalesce(nullif(trim(p_currency), ''), 'INR')), current_user_id)
  returning h.id, h.join_code into new_household_id, new_join_code;

  insert into public.household_members (household_id, user_id, display_name, role)
  values (new_household_id, current_user_id, trim(p_display_name), 'admin');

  return query select new_household_id, new_join_code;
end;
$$;

create or replace function public.join_home(p_join_code text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_household_id uuid;
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Sign in before joining a household';
  end if;

  if nullif(trim(p_display_name), '') is null then
    raise exception 'Enter your name';
  end if;

  select h.id into target_household_id
  from public.households h
  where h.join_code = upper(trim(p_join_code));

  if target_household_id is null then
    raise exception 'That household code was not found';
  end if;

  if exists (
    select 1 from public.household_members hm
    where hm.household_id = target_household_id and hm.user_id = current_user_id
  ) then
    raise exception 'You already belong to this household';
  end if;

  insert into public.household_members (household_id, user_id, display_name, role)
  values (target_household_id, current_user_id, trim(p_display_name), 'member');

  return target_household_id;
end;
$$;

revoke all on function public.create_home(text, text, text) from public, anon;
revoke all on function public.join_home(text, text) from public, anon;
grant execute on function public.create_home(text, text, text) to authenticated;
grant execute on function public.join_home(text, text) to authenticated;

-- Let a signed-in household member log a shared purchase paid by any member.
create policy expenses_insert_household_member on public.expenses
  for insert to authenticated with check (
    created_by = (select auth.uid())
    and public.is_household_member(household_id)
    and exists (
      select 1 from public.household_members hm
      where hm.household_id = expenses.household_id
        and hm.user_id = expenses.paid_by
    )
    and (expense_type = 'shared' or paid_by = (select auth.uid()))
  );
