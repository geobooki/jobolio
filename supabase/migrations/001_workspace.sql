-- One private snapshot per account for the MVP.
create table public.workspaces (
  owner uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object')
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from public, anon, authenticated;
grant select,insert,update,delete on public.workspaces to authenticated;
create policy owner_only on public.workspaces for all to authenticated
using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
