-- Связь с администратором, идеи и «Предложения участников» с голосованием.
-- Запускать в Supabase → SQL Editor после основного supabase_setup.sql.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('message', 'idea')),
  text text not null check (char_length(text) between 3 and 3000),
  author text not null default '',          -- подпись (имя), пусто = анонимно
  proposal boolean not null default false,  -- вынесено администратором на голосование
  status text not null default 'new' check (status in ('new', 'done')),
  created_at timestamptz not null default now()
);
create table if not exists public.feedback_votes (
  idea_id uuid not null references public.feedback(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  v int not null check (v in (1, -1)),
  primary key (idea_id, user_id)
);
alter table public.feedback enable row level security;
alter table public.feedback_votes enable row level security;

drop policy if exists fb_select on public.feedback;
create policy fb_select on public.feedback for select to authenticated
  using (user_id = auth.uid() or proposal or public.my_role() = 'admin');
drop policy if exists fb_insert on public.feedback;
create policy fb_insert on public.feedback for insert to authenticated
  with check (user_id = auth.uid() and proposal = false and status = 'new');
drop policy if exists fb_update on public.feedback;
create policy fb_update on public.feedback for update to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');
drop policy if exists fb_admin_insert on public.feedback;
create policy fb_admin_insert on public.feedback for insert to authenticated
  with check (public.my_role() = 'admin');

drop policy if exists fv_select on public.feedback_votes;
create policy fv_select on public.feedback_votes for select to authenticated using (true);
drop policy if exists fv_write on public.feedback_votes;
create policy fv_write on public.feedback_votes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.feedback f where f.id = idea_id and f.proposal));
drop policy if exists fv_update on public.feedback_votes;
create policy fv_update on public.feedback_votes for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists fv_delete on public.feedback_votes;
create policy fv_delete on public.feedback_votes for delete to authenticated using (user_id = auth.uid());
