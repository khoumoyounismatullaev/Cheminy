-- ОДИН ФАЙЛ ДЛЯ ДОСТУПА К МАТЕРИАЛАМ (вместо access.sql + organic.sql + devices.sql по отдельности).
-- Supabase → SQL Editor → New query → вставить ВЕСЬ этот файл → Run. Можно запускать повторно — ничего не сломается.
-- Включает: доступ по почте (Панель администратора → Доступ к материалам), темы разделов B и C,
-- привязку аккаунта к одному устройству. В конце база обновляет список функций — сайт увидит их сразу.


-- ===================== 1. access.sql =====================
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

-- ===================== 2. organic.sql =====================
-- 1. разрешённые номера тем: химия A 1–63, химия C 201–299, химия B 301–399, история 601–1199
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
alter table public.test_results add constraint test_results_topic_ok check (topic_id between 1 and 63 or topic_id between 201 and 299 or topic_id between 301 and 399 or topic_id between 601 and 1199);
alter table public.topic_reads add constraint topic_reads_topic_ok check (topic_id between 1 and 63 or topic_id between 201 and 299 or topic_id between 301 and 399 or topic_id between 601 and 1199);

-- 2. замок: темы 6–63 требуют доступ A; темы 201–299 (C) и 301–399 (B) — пока только администратор.
--    Когда разделы откроют по почте, заменить условия на  (p.role::text = 'admin' or 'C' = any(p.chem_access))  и  'B' = any(...).
create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.topic_id between 6 and 63
     and not exists (select 1 from public.profiles p where p.id = new.user_id and (p.role::text = 'admin' or 'A' = any(p.chem_access))) then
    raise exception 'Доступ к теме % закрыт', new.topic_id;
  end if;
  if new.topic_id between 201 and 299
     and not exists (select 1 from public.profiles p where p.id = new.user_id and p.role::text = 'admin') then
    raise exception 'Доступ к теме C% закрыт', new.topic_id - 200;
  end if;
  if new.topic_id between 301 and 399
     and not exists (select 1 from public.profiles p where p.id = new.user_id and p.role::text = 'admin') then
    raise exception 'Доступ к теме B% закрыт', new.topic_id - 300;
  end if;
  return new;
end $$;

-- ===================== 3. devices.sql =====================
create table if not exists public.user_devices (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  device_hash text not null check (char_length(device_hash) between 16 and 128),
  label       text check (char_length(label) <= 40),
  session_ids text[] not null default '{}',
  bound_at    timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  pending_hash  text check (pending_hash is null or char_length(pending_hash) between 16 and 128),
  pending_label text check (char_length(pending_label) <= 40),
  pending_at    timestamptz
);
alter table public.user_devices add column if not exists pending_hash text;
alter table public.user_devices add column if not exists pending_label text;
alter table public.user_devices add column if not exists pending_at timestamptz;
alter table public.user_devices enable row level security;
revoke all on public.user_devices from anon, authenticated;

-- 1. проверка при каждом открытии сайта: 'ok' или 'blocked:<подпись устройства>'
create or replace function public.device_check(p_hash text, p_label text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me public.profiles; d public.user_devices; sid text := coalesce(auth.jwt() ->> 'session_id', '');
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or me.role::text <> 'student' then return 'ok'; end if;
  if p_hash is null or char_length(p_hash) not between 16 and 128 then
    return case when cardinality(me.chem_access) > 0 then 'blocked:' else 'ok' end;
  end if;
  select * into d from public.user_devices where user_id = me.id for update;
  if d.user_id is null then
    insert into public.user_devices (user_id, device_hash, label, session_ids)
    values (me.id, p_hash, left(coalesce(p_label, ''), 40), case when sid = '' then '{}' else array[sid] end);
    return 'ok';
  end if;
  if d.device_hash = p_hash then
    update public.user_devices
       set last_seen = now(), label = left(coalesce(p_label, ''), 40),
           session_ids = case when sid = '' or sid = any(d.session_ids) then d.session_ids
                              else (array[sid] || d.session_ids)[1:5] end
     where user_id = me.id;
    return 'ok';
  end if;
  if cardinality(me.chem_access) > 0 then
    -- вход с чужого устройства: запоминаем его как запрос администратору (только одно, последнее)
    update public.user_devices set pending_hash = p_hash, pending_label = left(coalesce(p_label, ''), 40), pending_at = now()
     where user_id = me.id;
    return 'blocked:' || coalesce(d.label, '');
  end if;
  return 'ok';
end $$;

-- 2. список и сброс — только администратор
drop function if exists public.device_list();
create or replace function public.device_list()
returns table (email text, label text, bound_at timestamptz, last_seen timestamptz, pending_label text, pending_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  return query select p.email::text, d.label, d.bound_at, d.last_seen,
                      case when d.pending_hash is null then null else d.pending_label end, d.pending_at
    from public.user_devices d join public.profiles p on p.id = d.user_id
   where cardinality(p.chem_access) > 0 order by d.pending_at desc nulls last, p.email;
end $$;

-- разрешить устройство из запроса: оно становится единственным, старое теряет вход сразу
create or replace function public.device_approve(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  update public.user_devices d
     set device_hash = d.pending_hash, label = d.pending_label, bound_at = now(), last_seen = now(),
         session_ids = '{}', pending_hash = null, pending_label = null, pending_at = null
    from public.profiles p
   where p.id = d.user_id and lower(p.email) = lower(trim(p_email)) and d.pending_hash is not null;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOREQ: у % нет запроса на новое устройство', trim(p_email); end if;
  return 'Новое устройство разрешено: ' || trim(p_email) || '. Пусть обновит страницу на нём.';
end $$;

create or replace function public.device_reject(p_email text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  update public.user_devices d set pending_hash = null, pending_label = null, pending_at = null
    from public.profiles p where p.id = d.user_id and lower(p.email) = lower(trim(p_email));
  return 'Запрос отклонён: ' || trim(p_email);
end $$;

create or replace function public.device_reset(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  if not exists (select 1 from public.profiles where lower(email) = lower(trim(p_email))) then
    raise exception 'CHEM_NOUSER: пользователь с почтой % не найден', trim(p_email);
  end if;
  delete from public.user_devices d using public.profiles p where p.id = d.user_id and lower(p.email) = lower(trim(p_email));
  get diagnostics n = row_count;
  return case when n > 0 then 'Устройство сброшено: ' || trim(p_email) || '. Следующий вход привяжет новое устройство.'
              else 'У ' || trim(p_email) || ' ещё не было привязанного устройства.' end;
end $$;

revoke all on function public.device_check(text, text) from public, anon;
revoke all on function public.device_list() from public, anon;
revoke all on function public.device_reset(text) from public, anon;
revoke all on function public.device_approve(text) from public, anon;
revoke all on function public.device_reject(text) from public, anon;
grant execute on function public.device_approve(text) to authenticated;
grant execute on function public.device_reject(text) to authenticated;
grant execute on function public.device_check(text, text) to authenticated;
grant execute on function public.device_list() to authenticated;
grant execute on function public.device_reset(text) to authenticated;

-- 3. замок в базе (заменяет функцию из organic.sql): нужный раздел + своё устройство.
--    темы 6–63 — раздел A, 201–299 — раздел C, 301–399 — раздел B. Администратор без ограничений.
--    Сессия входа ученика считается «своей», если device_check подтвердил её на привязанном устройстве.
create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles; sid text := coalesce(auth.jwt() ->> 'session_id', ''); need text;
begin
  need := case when new.topic_id between 6 and 63 then 'A'
               when new.topic_id between 201 and 299 then 'C'
               when new.topic_id between 301 and 399 then 'B' end;
  if need is null then return new; end if;
  select * into p from public.profiles where id = new.user_id;
  if p.role::text = 'admin' then return new; end if;
  if not (need = any(p.chem_access)) then raise exception 'Доступ к теме % закрыт', new.topic_id; end if;
  if p.role::text = 'student' and not exists (
       select 1 from public.user_devices d where d.user_id = p.id and sid <> '' and sid = any(d.session_ids)) then
    raise exception 'CHEM_DEVICE: аккаунт привязан к другому устройству';
  end if;
  return new;
end $$;

notify pgrst, 'reload schema';
