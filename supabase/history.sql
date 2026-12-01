-- История: доступ к разделу по почте, тесты и отметки чтения по истории.
-- Запустить один раз в Supabase → SQL Editor (после остальных файлов).
--
-- КОМАНДЫ (вставьте почту человека и нажмите Run):
--   открыть доступ:   select public.history_grant('pochta@example.com');
--   убрать доступ:    select public.history_revoke('pochta@example.com');
--   кто с доступом:   select * from public.history_access_list;
--
-- Администраторы и учителя видят историю всегда. Остальным (ученикам, родителям)
-- раздел открывается только этой командой. После команды человеку достаточно обновить страницу:
-- при нажатии на логотип «Химия» появится выбор «История».

-- 1. отметка доступа в профиле
alter table public.profiles add column if not exists history_access boolean not null default false;

-- менять её через сайт нельзя никому: только командой выше из SQL Editor
create or replace function public.guard_history_col() returns trigger language plpgsql as $$
begin
  if new.history_access is distinct from old.history_access
     and auth.uid() is not null
     and coalesce(current_setting('cheminy.hist_ok', true), '') <> '1' then
    raise exception 'Доступ к истории меняется только командой администратора';
  end if;
  return new;
end $$;
drop trigger if exists guard_history on public.profiles;
create trigger guard_history before update on public.profiles for each row execute function public.guard_history_col();

-- 2. команды
create or replace function public.history_grant(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform set_config('cheminy.hist_ok', '1', true);
  update public.profiles set history_access = true where lower(email) = lower(trim(p_email));
  get diagnostics n = row_count;
  if n = 0 then return 'Пользователь с почтой ' || p_email || ' не найден'; end if;
  return 'Доступ к истории открыт: ' || p_email;
end $$;

create or replace function public.history_revoke(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform set_config('cheminy.hist_ok', '1', true);
  update public.profiles set history_access = false where lower(email) = lower(trim(p_email));
  get diagnostics n = row_count;
  if n = 0 then return 'Пользователь с почтой ' || p_email || ' не найден'; end if;
  return 'Доступ к истории убран: ' || p_email;
end $$;

-- команды запускаются только из SQL Editor, через сайт их вызвать нельзя
revoke all on function public.history_grant(text) from public, anon, authenticated;
revoke all on function public.history_revoke(text) from public, anon, authenticated;

create or replace view public.history_access_list as
  select email, first_name, last_name, role from public.profiles where history_access order by email;
revoke all on public.history_access_list from anon, authenticated;

-- 3. номера тем: химия 1–63, история = класс × 100 + номер темы (10 класс, тема 1 → 1001)
do $$
declare c record;
begin
  for c in select conname, conrelid::regclass as t from pg_constraint
           where contype = 'c' and conrelid in ('public.test_results'::regclass, 'public.topic_reads'::regclass)
             and pg_get_constraintdef(oid) ilike '%topic_id%'
  loop
    execute format('alter table %s drop constraint %I', c.t, c.conname);
  end loop;
end $$;
alter table public.test_results add constraint test_results_topic_ok check (topic_id between 1 and 63 or topic_id between 601 and 1199);
alter table public.topic_reads add constraint topic_reads_topic_ok check (topic_id between 1 and 63 or topic_id between 601 and 1199);
