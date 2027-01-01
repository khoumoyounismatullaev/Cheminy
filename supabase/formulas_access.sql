-- Cheminy, 1 января 2027: формулы как отдельный пункт доступа (F), педагогическая химия бесплатно,
-- бесплатные темы только после приёма в группу. Запустить один раз в Supabase → SQL Editor. Можно запускать повторно.

-- 1. раздел F (формулы и таблицы) можно выдавать и закрывать, как разделы A–E
create or replace function public.chem_secs(p_secs text) returns text[]
language sql immutable as $$
  select coalesce(array_agg(distinct x order by x), '{}') from regexp_split_to_table(upper(coalesce(p_secs, '')), '') x where x in ('A', 'B', 'C', 'D', 'E', 'F');
$$;

-- 2. педагогическая химия (E) открыта учителям, менеджерам и принятым в группу ученикам, если её не закрыл администратор
create or replace function public.chem_has(p_uid uuid, p_sec text) returns boolean
language sql stable security definer set search_path = public as $$
  select not public.sec_locked(p_uid, p_sec) and exists (
    select 1 from public.profiles p where p.id = p_uid and (
      p.role::text = 'admin' or p_sec = any(coalesce(p.chem_access, '{}'))
      or (p_sec = 'E' and (p.role::text in ('teacher', 'manager') or (p.role::text = 'student' and p.approved_at is not null and p.group_id is not null)))
      or exists (select 1 from public.subscriptions s where s.user_id = p.id and s.sec = p_sec and s.canceled_at is null and now() >= s.starts_at and now() < s.ends_at)
      or exists (select 1 from public.group_trials g where g.group_id = p.group_id and p_sec = any(g.secs) and (now() at time zone 'Asia/Tashkent')::date <= g.until)));
$$;

-- 3. запись чтения и теста: бесплатные темы — только ученику в группе
create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles; sid text := coalesce(auth.jwt() ->> 'session_id', ''); need text;
begin
  select * into p from public.profiles where id = new.user_id;
  if p.role::text = 'student' and new.topic_id < 600 and p.approved_at is null then
    raise exception 'CHEM_APPROVE: аккаунт ещё не одобрен администратором';
  end if;
  -- бесплатные темы открываются только ученику, которого приняли в группу
  if p.role::text = 'student' and p.group_id is null and (new.topic_id between 1 and 5 or new.topic_id between 201 and 204 or new.topic_id between 301 and 303) then
    raise exception 'CHEM_GROUP: ученик ещё не в группе';
  end if;
  -- без доступа открыты: общая химия темы 1–5, неорганика 1–4 (201–204), органика 1–3 (301–303)
  if (new.topic_id between 1 and 5 and public.sec_locked(p.id, 'A')) or (new.topic_id between 201 and 204 and public.sec_locked(p.id, 'C'))
     or (new.topic_id between 301 and 303 and public.sec_locked(p.id, 'B')) then raise exception 'Раздел временно закрыт'; end if;
  need := case when new.topic_id between 6 and 63 then 'A'
               when new.topic_id between 205 and 299 then 'C'
               when new.topic_id between 304 and 399 then 'B'
               when new.topic_id between 401 and 499 then 'E' end;
  if need is null then return new; end if;
  if p.role::text = 'admin' then return new; end if;
  if not public.chem_has(p.id, need) then raise exception 'Доступ к теме % закрыт', new.topic_id; end if;
  if p.role::text = 'student' and not exists (
       select 1 from public.user_devices d where d.user_id = p.id and sid <> '' and sid = any(d.session_ids)) then
    raise exception 'CHEM_DEVICE: аккаунт привязан к другому устройству';
  end if;
  return new;
end $$;
drop trigger if exists test_results_require_access on public.test_results;
create trigger test_results_require_access before insert on public.test_results for each row execute function public.require_chem_access();
drop trigger if exists topic_reads_require_access on public.topic_reads;
create trigger topic_reads_require_access before insert on public.topic_reads for each row execute function public.require_chem_access();
