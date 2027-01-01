-- One row per learner. Each person can read and change only their own row.
create table public.learners (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  rev integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learners_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint learners_data_size check (octet_length(data::text) <= 200000)
);

alter table public.learners enable row level security;
revoke all on public.learners from anon, authenticated;
grant select, insert, update on public.learners to authenticated;

create policy "Read own work" on public.learners for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Create own work" on public.learners for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Change own work" on public.learners for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.touch_learner() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  return new;
end $$;
create trigger touch_learner before update on public.learners for each row execute function public.touch_learner();
revoke execute on function public.touch_learner() from public, anon, authenticated;

-- Lets a signed-in person delete their own account and everything in it.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
