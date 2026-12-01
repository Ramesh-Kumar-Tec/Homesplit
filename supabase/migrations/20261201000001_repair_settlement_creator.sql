-- Recovery for a database where the first HomeSplit script created its tables
-- but stopped while adding the settlement policies.
alter table public.settlements
  add column if not exists created_by uuid references auth.users(id) on delete restrict default auth.uid();

update public.settlements
set created_by = paid_by
where created_by is null;

alter table public.settlements
  alter column created_by set not null;

drop policy if exists settlements_select_member on public.settlements;
drop policy if exists settlements_insert_self on public.settlements;
drop policy if exists settlements_update_creator on public.settlements;
drop policy if exists settlements_delete_creator on public.settlements;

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

grant select, insert, update, delete on public.settlements to authenticated;
