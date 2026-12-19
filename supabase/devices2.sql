-- Два устройства на ученика.
-- Запустить один раз в Supabase → SQL Editor, после setup_access.sql (или devices.sql).
-- Файл можно запускать повторно.
--
-- Как работает:
--  * первое устройство привязывается само при первом входе, как раньше;
--  * вход с нового устройства создаёт запрос, он виден администратору на сайте;
--  * в «Доступ к материалам» у запроса три кнопки:
--      «Добавить»     — новое устройство становится вторым, оба работают
--                       (если второе уже было, новое встаёт на его место);
--      «Только это»   — остаётся одно новое устройство, остальные перестают работать;
--      «Отклонить»    — запрос удаляется;
--  * больше двух устройств не бывает.
--  Те же действия командами:
--      select public.device_add('pochta@example.com');       -- добавить вторым
--      select public.device_approve('pochta@example.com');   -- только это устройство
--      select public.device_drop('pochta@example.com', 2);   -- убрать второе устройство

alter table public.user_devices add column if not exists device2_hash text;
alter table public.user_devices add column if not exists label2 text;
alter table public.user_devices add column if not exists bound2_at timestamptz;
alter table public.user_devices add column if not exists last2_seen timestamptz;
do $$ begin
  alter table public.user_devices add constraint user_devices_device2_len check (device2_hash is null or char_length(device2_hash) between 16 and 128);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.user_devices add constraint user_devices_label2_len check (label2 is null or char_length(label2) <= 40);
exception when duplicate_object then null; end $$;

-- проверка при каждом открытии сайта: 'ok' или 'blocked:<подписи своих устройств>'
create or replace function public.device_check(p_hash text, p_label text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me public.profiles; d public.user_devices; sid text := coalesce(auth.jwt() ->> 'session_id', ''); lbl text := left(coalesce(p_label, ''), 40);
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or me.role::text <> 'student' then return 'ok'; end if;
  if p_hash is null or char_length(p_hash) not between 16 and 128 then
    return case when cardinality(me.chem_access) > 0 then 'blocked:' else 'ok' end;
  end if;
  select * into d from public.user_devices where user_id = me.id for update;
  if d.user_id is null then
    insert into public.user_devices (user_id, device_hash, label, session_ids)
    values (me.id, p_hash, lbl, case when sid = '' then '{}' else array[sid] end);
    return 'ok';
  end if;
  if d.device_hash = p_hash or d.device2_hash = p_hash then
    update public.user_devices
       set last_seen  = case when d.device_hash = p_hash then now() else last_seen end,
           label      = case when d.device_hash = p_hash then lbl else label end,
           last2_seen = case when d.device2_hash = p_hash then now() else last2_seen end,
           label2     = case when d.device2_hash = p_hash then lbl else label2 end,
           session_ids = case when sid = '' or sid = any(d.session_ids) then d.session_ids
                              else (array[sid] || d.session_ids)[1:8] end
     where user_id = me.id;
    return 'ok';
  end if;
  if cardinality(me.chem_access) > 0 then
    -- вход с чужого устройства: запоминаем его как запрос (только одно, последнее)
    update public.user_devices set pending_hash = p_hash, pending_label = lbl, pending_at = now() where user_id = me.id;
    return 'blocked:' || coalesce(d.label, '') || coalesce(' / ' || d.label2, '');
  end if;
  return 'ok';
end $$;

-- список — только администратор
drop function if exists public.device_list();
create or replace function public.device_list()
returns table (email text, label text, bound_at timestamptz, last_seen timestamptz, label2 text, bound2_at timestamptz, last2_seen timestamptz, pending_label text, pending_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  return query select p.email::text, d.label, d.bound_at, d.last_seen,
                      case when d.device2_hash is null then null else d.label2 end, d.bound2_at, d.last2_seen,
                      case when d.pending_hash is null then null else d.pending_label end, d.pending_at
    from public.user_devices d join public.profiles p on p.id = d.user_id
   where cardinality(p.chem_access) > 0 order by d.pending_at desc nulls last, p.email;
end $$;

-- «Только это»: устройство из запроса остаётся единственным, остальные теряют вход сразу
create or replace function public.device_approve(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  update public.user_devices d
     set device_hash = d.pending_hash, label = d.pending_label, bound_at = now(), last_seen = now(),
         device2_hash = null, label2 = null, bound2_at = null, last2_seen = null,
         session_ids = '{}', pending_hash = null, pending_label = null, pending_at = null
    from public.profiles p
   where p.id = d.user_id and lower(p.email) = lower(trim(p_email)) and d.pending_hash is not null;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOREQ: у % нет запроса на новое устройство', trim(p_email); end if;
  return 'Разрешено только новое устройство: ' || trim(p_email) || '. Пусть обновит страницу на нём.';
end $$;

-- «Добавить»: устройство из запроса становится вторым; первое продолжает работать
create or replace function public.device_add(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  update public.user_devices d
     set device2_hash = d.pending_hash, label2 = d.pending_label, bound2_at = now(), last2_seen = now(),
         -- если второе устройство уже было, его сессии больше не считаются своими
         session_ids = case when d.device2_hash is null then d.session_ids else '{}' end,
         pending_hash = null, pending_label = null, pending_at = null
    from public.profiles p
   where p.id = d.user_id and lower(p.email) = lower(trim(p_email)) and d.pending_hash is not null;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOREQ: у % нет запроса на новое устройство', trim(p_email); end if;
  return 'Устройство добавлено: ' || trim(p_email) || '. Пусть обновит страницу на нём.';
end $$;

-- убрать одно устройство: 1 — первое (второе становится первым), 2 — второе
create or replace function public.device_drop(p_email text, p_slot int)
returns text language plpgsql security definer set search_path = public as $$
declare d public.user_devices;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  select x.* into d from public.user_devices x join public.profiles p on p.id = x.user_id where lower(p.email) = lower(trim(p_email)) for update;
  if d.user_id is null then raise exception 'CHEM_NOUSER: у % нет привязанного устройства', trim(p_email); end if;
  if p_slot = 1 and d.device2_hash is null then
    delete from public.user_devices where user_id = d.user_id;
  elsif p_slot = 1 then
    update public.user_devices set device_hash = d.device2_hash, label = d.label2, bound_at = d.bound2_at, last_seen = d.last2_seen,
           device2_hash = null, label2 = null, bound2_at = null, last2_seen = null, session_ids = '{}'
     where user_id = d.user_id;
  else
    update public.user_devices set device2_hash = null, label2 = null, bound2_at = null, last2_seen = null, session_ids = '{}'
     where user_id = d.user_id;
  end if;
  return 'Устройство убрано: ' || trim(p_email);
end $$;

revoke all on function public.device_check(text, text) from public, anon;
revoke all on function public.device_list() from public, anon;
revoke all on function public.device_approve(text) from public, anon;
revoke all on function public.device_add(text) from public, anon;
revoke all on function public.device_drop(text, int) from public, anon;
grant execute on function public.device_check(text, text) to authenticated;
grant execute on function public.device_list() to authenticated;
grant execute on function public.device_approve(text) to authenticated;
grant execute on function public.device_add(text) to authenticated;
grant execute on function public.device_drop(text, int) to authenticated;
