-- ВНИМАНИЕ: проще запустить один файл supabase/setup_access.sql — в нём этот файл и остальные нужные части в правильном порядке.
-- Привязка аккаунта к одному устройству (для учеников, которым открыт доступ к материалам).
-- Запустить один раз в Supabase → SQL Editor ПОСЛЕ access.sql и organic.sql.
--
-- Как работает:
--  * в браузере ученика создаётся случайный ключ устройства; на сервер приходит только его SHA-256
--    и грубая подпись вроде «Android · Chrome» — без IP, модели телефона и отпечатка браузера;
--  * при первом входе ученик привязывается к этому устройству (обычно это устройство, с которого он зарегистрировался);
--  * если у ученика есть доступ к материалам (chem_access не пуст), вход с другого устройства закрывается,
--    а база не примет с него ни тест, ни отметку «прочитано» по закрытым темам;
--  * администратор и учителя не привязываются;
--  * сменил телефон или очистил браузер — при входе с нового устройства автоматически создаётся запрос.
--    Администратор видит его в «Панель администратора → Доступ к материалам» и нажимает
--    «Разрешить это устройство» (старое устройство сразу теряет вход) или «Отклонить».
--    Можно и просто «Сбросить устройство» — тогда своим станет следующее устройство, с которого человек войдёт.
--    Те же действия командами:
--        select public.device_approve('pochta@example.com');
--        select public.device_reject('pochta@example.com');
--        select public.device_reset('pochta@example.com');
--  * таблицу никто не может читать напрямую (RLS без политик); при удалении аккаунта запись удаляется.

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
