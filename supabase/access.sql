-- ВНИМАНИЕ: проще запустить один файл supabase/setup_access.sql — в нём этот файл и остальные нужные части в правильном порядке.
-- Доступ к материалам химии (будущие платные разделы).
-- Запустить один раз в Supabase → SQL Editor (после остальных файлов, в том числе history.sql).
--
-- Сейчас всем, кроме администратора, открыты только темы 1–5 раздела A (общая химия).
-- Остальное видно в списках, но закрыто. Учителя тоже без доступа.
-- Разделы: A — общая химия (темы 6 и дальше), B — органическая, C — неорганическая, E — академическая.
--
-- Открыть доступ можно на сайте: Панель администратора → «Доступ к материалам».
-- Или командой здесь (вставьте почту и нажмите Run):
--   открыть всё:           select public.chem_grant('pochta@example.com');
--   открыть один раздел:   select public.chem_grant('pochta@example.com', 'A');
--   открыть несколько:     select public.chem_grant('pochta@example.com', 'AB');
--   убрать всё:            select public.chem_revoke('pochta@example.com');
--   убрать один раздел:    select public.chem_revoke('pochta@example.com', 'B');
--   кто с доступом:        select * from public.chem_access_list();
-- Человек должен быть уже зарегистрирован. После команды ему достаточно обновить страницу.

-- 1. отметка доступа в профиле
alter table public.profiles add column if not exists chem_access text[] not null default '{}';

-- менять её сам человек не может: только администратор (через сайт) или команда выше
create or replace function public.guard_chem_access_col() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('cheminy.acc_ok', true), '') = '1' or auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.chem_access := '{}';
  elsif new.chem_access is distinct from old.chem_access then
    raise exception 'Доступ к материалам меняет только администратор';
  end if;
  return new;
end $$;
drop trigger if exists guard_chem_access on public.profiles;
create trigger guard_chem_access before insert or update on public.profiles for each row execute function public.guard_chem_access_col();

-- 2. кто может открывать доступ: администратор сайта или SQL Editor
create or replace function public.chem_can_manage() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.role() is null
      or exists (select 1 from public.profiles where id = auth.uid() and role::text = 'admin');
$$;

create or replace function public.chem_secs(p_secs text) returns text[]
language sql immutable as $$
  select coalesce(array_agg(distinct x order by x), '{}') from regexp_split_to_table(upper(coalesce(p_secs, '')), '') x where x in ('A', 'B', 'C', 'D', 'E', 'F');
$$;

-- 3. команды
create or replace function public.chem_grant(p_email text, p_secs text default 'ABCDE')
returns text language plpgsql security definer set search_path = public as $$
declare n int; s text[] := public.chem_secs(p_secs);
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  if cardinality(s) = 0 then raise exception 'Укажите разделы: A, B, C, D или E'; end if;
  perform set_config('cheminy.acc_ok', '1', true);
  update public.profiles
     set chem_access = (select array_agg(distinct y order by y) from unnest(chem_access || s) y)
   where lower(email) = lower(trim(p_email));
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOUSER: пользователь с почтой % не найден', trim(p_email); end if;
  return 'Доступ открыт: ' || trim(p_email) || ' — ' || array_to_string(s, ', ');
end $$;

create or replace function public.chem_revoke(p_email text, p_secs text default 'ABCDE')
returns text language plpgsql security definer set search_path = public as $$
declare n int; s text[] := public.chem_secs(p_secs);
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  perform set_config('cheminy.acc_ok', '1', true);
  update public.profiles
     set chem_access = coalesce((select array_agg(y order by y) from unnest(chem_access) y where not (y = any(s))), '{}')
   where lower(email) = lower(trim(p_email));
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOUSER: пользователь с почтой % не найден', trim(p_email); end if;
  return 'Доступ убран: ' || trim(p_email) || ' — ' || array_to_string(s, ', ');
end $$;

create or replace function public.chem_access_list()
returns table (email text, first_name text, last_name text, role text, chem_access text[])
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  return query select p.email::text, p.first_name::text, p.last_name::text, p.role::text, p.chem_access
    from public.profiles p where cardinality(p.chem_access) > 0 order by p.email;
end $$;

revoke all on function public.chem_grant(text, text) from public, anon;
revoke all on function public.chem_revoke(text, text) from public, anon;
revoke all on function public.chem_access_list() from public, anon;
grant execute on function public.chem_grant(text, text) to authenticated;
grant execute on function public.chem_revoke(text, text) to authenticated;
grant execute on function public.chem_access_list() to authenticated;

-- 4. замок в базе: без доступа нельзя сохранить тест или отметку чтения по темам 6–63
create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.topic_id between 6 and 63
     and not exists (select 1 from public.profiles p where p.id = new.user_id and (p.role::text = 'admin' or 'A' = any(p.chem_access))) then
    raise exception 'Доступ к теме % закрыт', new.topic_id;
  end if;
  return new;
end $$;
drop trigger if exists test_results_require_access on public.test_results;
create trigger test_results_require_access before insert on public.test_results
  for each row execute function public.require_chem_access();
drop trigger if exists topic_reads_require_access on public.topic_reads;
create trigger topic_reads_require_access before insert on public.topic_reads
  for each row execute function public.require_chem_access();
