-- Тесты: подробные попытки и время теста, которое меняет только администратор.
-- Запускать в Supabase → SQL Editor после основного supabase_setup.sql.
alter table public.test_results
  add column if not exists started_at timestamptz,
  add column if not exists finished_at timestamptz,
  add column if not exists duration_sec int,
  add column if not exists limit_min int,
  add column if not exists detail jsonb;   -- вопросы, ответы ученика, правки учителя

create table if not exists public.settings (
  key text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values ('test_minutes', '70') on conflict do nothing;
alter table public.settings enable row level security;
drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select to authenticated using (true);
-- менять настройки напрямую нельзя, только через функцию ниже (для администратора)

create or replace function public.set_test_minutes(p_min int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Только администратор'; end if;
  if p_min < 5 or p_min > 240 then raise exception 'Время от 5 до 240 минут'; end if;
  update public.settings set value = to_jsonb(p_min) where key = 'test_minutes';
end $$;
grant execute on function public.set_test_minutes(int) to authenticated;

-- Учитель или администратор может засчитать/снять пункт открытого вопроса
create or replace function public.set_attempt_override(p_id uuid, p_overrides jsonb, p_score int)
returns void language plpgsql security definer set search_path = public as $$
declare r public.test_results;
begin
  select * into r from public.test_results where id = p_id;
  if not found then raise exception 'Попытка не найдена'; end if;
  if public.my_role() not in ('admin', 'teacher') or not public.can_view_student(r.user_id) then raise exception 'Нет доступа'; end if;
  update public.test_results
    set detail = jsonb_set(coalesce(detail, '{}'::jsonb), '{overrides}', coalesce(p_overrides, '{}'::jsonb)), score = p_score
    where id = p_id;
end $$;
grant execute on function public.set_attempt_override(uuid, jsonb, int) to authenticated;
