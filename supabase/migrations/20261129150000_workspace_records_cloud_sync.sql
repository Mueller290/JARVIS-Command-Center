create table if not exists public.workspace_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module text not null check (module in ('Business HQ','Financial Command','Website Command','Company Knowledge','Approval Center')),
  title text not null check (char_length(btrim(title)) > 0),
  detail text not null default '',
  status text not null default 'Planned' check (status in ('Idea','Planned','In progress','Pending approval','Active / verified','Paused','Completed')),
  created_at timestamptz not null default now()
);

alter table public.workspace_records enable row level security;

create policy "owner manages workspace records"
on public.workspace_records
for all
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

revoke all on public.workspace_records from anon;
grant select, insert, update, delete on public.workspace_records to authenticated;
