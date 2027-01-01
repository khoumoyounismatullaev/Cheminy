-- Открыть выдачу разделов B, C и D по почте (Панель администратора → Доступ к материалам).
-- Supabase → SQL Editor → вставить весь текст → Run. Нужен уже запущенный setup_access.sql.
-- После этого: темы раздела A требуют доступ A, раздела C — доступ C, раздела B — доступ B;
-- ученик — только со своего устройства; администратор — без ограничений.

create or replace function public.chem_secs(p_secs text) returns text[]
language sql immutable as $$
  select coalesce(array_agg(distinct x order by x), '{}') from regexp_split_to_table(upper(coalesce(p_secs, '')), '') x where x in ('A', 'B', 'C', 'D', 'E', 'F');
$$;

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
