-- Календарь: цели по дням и таймер до выбранной цели.
-- Запускать в Supabase → SQL Editor после основного supabase_setup.sql.
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  time text check (time is null or time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  text text not null check (char_length(text) between 1 and 300),
  done boolean not null default false,
  timer boolean not null default false,   -- до этой цели идёт обратный отсчёт (не больше одной на человека)
  created_at timestamptz not null default now()
);
create index if not exists goals_user_day on public.goals (user_id, day);
alter table public.goals enable row level security;
drop policy if exists goals_select on public.goals;
create policy goals_select on public.goals for select to authenticated
  using (user_id = auth.uid() or public.can_view_student(user_id));   -- родитель видит цели ребёнка, только чтение
drop policy if exists goals_insert on public.goals;
create policy goals_insert on public.goals for insert to authenticated with check (user_id = auth.uid());
drop policy if exists goals_update on public.goals;
create policy goals_update on public.goals for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists goals_delete on public.goals;
create policy goals_delete on public.goals for delete to authenticated using (user_id = auth.uid());
