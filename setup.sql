-- Run once in the existing Supabase project. Does not touch margin_data.
begin;
create table if not exists public.context_data (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision uuid not null,
 snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object')
);
alter table public.context_data enable row level security;
revoke all on public.context_data from anon, authenticated;
grant select, insert, update on public.context_data to authenticated;
drop policy if exists context_own_data on public.context_data;
create policy context_own_data on public.context_data for all to authenticated
 using ((select auth.uid()) = owner)
 with check ((select auth.uid()) = owner);
commit;
