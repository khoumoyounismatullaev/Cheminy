-- Тот же телефон после очистки браузера больше не блокируется.
-- Запустить один раз в Supabase → SQL Editor, после devices2.sql. Файл можно запускать повторно.
--
-- Если браузер «забыл» устройство (очистка памяти, вход через браузер внутри Telegram и т.п.),
-- а ученик входит с устройства того же типа (Android вместо Android, Windows вместо Windows),
-- сайт сам перепривязывает это место — до 3 раз за 30 дней. Дальше, или если тип другой
-- (например, был Android, а входит с iPhone), — как раньше: запрос администратору.
-- Администратор видит, сколько раз ученик перепривязывался сам.
-- При двух устройствах администратор выбирает, какое из них заменить новым.

alter table public.user_devices add column if not exists swaps timestamptz[] not null default '{}';

create or replace function public.device_check(p_hash text, p_label text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me public.profiles; d public.user_devices; sid text := coalesce(auth.jwt() ->> 'session_id', ''); lbl text := left(coalesce(p_label, ''), 40);
        plat text; m1 boolean; m2 boolean; slot int := 0; recent int;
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
  if cardinality(me.chem_access) = 0 then return 'ok'; end if;

  -- тот же тип устройства и лимит не исчерпан: перепривязываем сами
  plat := split_part(lbl, ' · ', 1);
  recent := (select count(*) from unnest(d.swaps) s where s > now() - interval '30 days');
  if plat not in ('', '?') and recent < 3 then
    m1 := split_part(coalesce(d.label, ''), ' · ', 1) = plat;
    m2 := d.device2_hash is not null and split_part(coalesce(d.label2, ''), ' · ', 1) = plat;
    if m1 and m2 then slot := case when coalesce(d.last_seen, d.bound_at) <= coalesce(d.last2_seen, d.bound2_at) then 1 else 2 end;
    elsif m1 then slot := 1;
    elsif m2 then slot := 2;
    end if;
  end if;
  if slot = 1 then
    update public.user_devices set device_hash = p_hash, label = lbl, bound_at = now(), last_seen = now(),
           session_ids = case when sid = '' or sid = any(d.session_ids) then d.session_ids else (array[sid] || d.session_ids)[1:8] end,
           pending_hash = null, pending_label = null, pending_at = null, swaps = (array[now()] || d.swaps)[1:10]
     where user_id = me.id;
    return 'ok';
  elsif slot = 2 then
    update public.user_devices set device2_hash = p_hash, label2 = lbl, bound2_at = now(), last2_seen = now(),
           session_ids = case when sid = '' or sid = any(d.session_ids) then d.session_ids else (array[sid] || d.session_ids)[1:8] end,
           pending_hash = null, pending_label = null, pending_at = null, swaps = (array[now()] || d.swaps)[1:10]
     where user_id = me.id;
    return 'ok';
  end if;

  -- иначе запрос администратору (только один, последний)
  update public.user_devices set pending_hash = p_hash, pending_label = lbl, pending_at = now() where user_id = me.id;
  return 'blocked:' || coalesce(d.label, '') || coalesce(' / ' || d.label2, '');
end $$;

drop function if exists public.device_list();
create or replace function public.device_list()
returns table (email text, label text, bound_at timestamptz, last_seen timestamptz, label2 text, bound2_at timestamptz, last2_seen timestamptz, pending_label text, pending_at timestamptz, swaps30 int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  return query select p.email::text, d.label, d.bound_at, d.last_seen,
                      case when d.device2_hash is null then null else d.label2 end, d.bound2_at, d.last2_seen,
                      case when d.pending_hash is null then null else d.pending_label end, d.pending_at,
                      (select count(*)::int from unnest(d.swaps) s where s > now() - interval '30 days')
    from public.user_devices d join public.profiles p on p.id = d.user_id
   where cardinality(p.chem_access) > 0 order by d.pending_at desc nulls last, p.email;
end $$;

-- «Добавить» / «Вместо …»: p_slot = 2 — новое становится вторым (или заменяет второе), p_slot = 1 — заменяет первое
drop function if exists public.device_add(text);
create or replace function public.device_add(p_email text, p_slot int default 2)
returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.chem_can_manage() then raise exception 'CHEM_ADMIN: только администратор'; end if;
  if p_slot = 1 then
    update public.user_devices d
       set device_hash = d.pending_hash, label = d.pending_label, bound_at = now(), last_seen = now(),
           session_ids = '{}', pending_hash = null, pending_label = null, pending_at = null
      from public.profiles p
     where p.id = d.user_id and lower(p.email) = lower(trim(p_email)) and d.pending_hash is not null;
  else
    update public.user_devices d
       set device2_hash = d.pending_hash, label2 = d.pending_label, bound2_at = now(), last2_seen = now(),
           session_ids = case when d.device2_hash is null then d.session_ids else '{}' end,
           pending_hash = null, pending_label = null, pending_at = null
      from public.profiles p
     where p.id = d.user_id and lower(p.email) = lower(trim(p_email)) and d.pending_hash is not null;
  end if;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'CHEM_NOREQ: у % нет запроса на новое устройство', trim(p_email); end if;
  return 'Устройство добавлено: ' || trim(p_email) || '. Пусть обновит страницу на нём.';
end $$;

revoke all on function public.device_check(text, text) from public, anon;
revoke all on function public.device_list() from public, anon;
revoke all on function public.device_add(text, int) from public, anon;
grant execute on function public.device_check(text, text) to authenticated;
grant execute on function public.device_list() to authenticated;
grant execute on function public.device_add(text, int) to authenticated;
