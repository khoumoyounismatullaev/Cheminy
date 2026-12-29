-- Закрыть разделы БЕЗ СРОКА: доступ убирается полностью, данные учеников по этим разделам удаляются навсегда.
-- Запускать после supabase/billing.sql. Работает только с кодовым словом администратора.
--
-- Кодовое слово в этом файле НЕ хранится (репозиторий открытый). После запуска файла задайте его отдельной строкой
-- в SQL Editor (слово вписываете сами, большими латинскими буквами, как договорились):
--   insert into public.admin_secrets(k, h) values ('purge', extensions.crypt('ВАШЕ_СЛОВО', extensions.gen_salt('bf')))
--   on conflict (k) do update set h = excluded.h, set_at = now();
-- В базе остаётся только «отпечаток» слова (bcrypt), само слово не сохраняется.
--
-- Что удаляется по выбранным разделам: отметки «прочитано» и результаты тестов
--   A — темы 1–63, C — 201–299, B — 301–399, E — статьи 401–499 (D пока ничего не хранит).
-- Что ещё: раздел убирается из постоянного доступа, оплаченные подписки на эти разделы отменяются,
-- у выбранных групп раздел убирается из пробного доступа. Записи оплат (tuition_payments) не удаляются.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_secrets (
  k text primary key,
  h text not null,
  set_at timestamptz not null default now()
);
alter table public.admin_secrets enable row level security;   -- политик нет: с сайта таблицу не прочитать
revoke all on public.admin_secrets from anon, authenticated;

create or replace function public.lock_purge(p_groups uuid[], p_users uuid[], p_secs text, p_word text, p_note text default null) returns int
language plpgsql security definer set search_path = public as $$
declare arr text[] := public.chem_secs(p_secs); ids uuid[]; h text; n int;
begin
  if not public.bill_is_admin() then raise exception 'Закрывать разделы может только администратор'; end if;
  if cardinality(arr) = 0 then raise exception 'Выберите раздел'; end if;
  select s.h into h from public.admin_secrets s where s.k = 'purge';
  if h is null then raise exception 'Кодовое слово ещё не задано в базе'; end if;
  if p_word is null or extensions.crypt(p_word, h) <> h then
    insert into public.billing_log(actor, action, detail) values (auth.uid(), 'purge_bad_word', jsonb_build_object('secs', to_jsonb(arr)));
    raise exception 'Неверное кодовое слово';
  end if;

  if p_users is not null and cardinality(p_users) > 0 then
    select array_agg(id) into ids from public.profiles where id = any(p_users) and role::text = 'student';
  elsif p_groups is not null and cardinality(p_groups) > 0 then
    select array_agg(id) into ids from public.profiles where group_id = any(p_groups) and role::text = 'student';
  else
    select array_agg(id) into ids from public.profiles where role::text = 'student';
  end if;
  n := coalesce(cardinality(ids), 0);

  if n > 0 then
    perform set_config('cheminy.acc_ok', '1', true);
    update public.profiles
       set chem_access = coalesce((select array_agg(y order by y) from unnest(chem_access) y where not (y = any(arr))), '{}')
     where id = any(ids);
    delete from public.topic_reads r where r.user_id = any(ids) and (
         ('A' = any(arr) and r.topic_id between 1 and 63) or ('C' = any(arr) and r.topic_id between 201 and 299)
      or ('B' = any(arr) and r.topic_id between 301 and 399) or ('E' = any(arr) and r.topic_id between 401 and 499));
    delete from public.test_results r where r.user_id = any(ids) and (
         ('A' = any(arr) and r.topic_id between 1 and 63) or ('C' = any(arr) and r.topic_id between 201 and 299)
      or ('B' = any(arr) and r.topic_id between 301 and 399) or ('E' = any(arr) and r.topic_id between 401 and 499));
    update public.subscriptions set canceled_at = now() where user_id = any(ids) and sec = any(arr) and canceled_at is null and ends_at > now();
  end if;
  if p_users is null or cardinality(p_users) = 0 then
    update public.group_trials t set secs = coalesce((select array_agg(y order by y) from unnest(t.secs) y where not (y = any(arr))), '{}')
     where p_groups is null or cardinality(p_groups) = 0 or t.group_id = any(p_groups);
  end if;

  insert into public.billing_log(actor, action, detail)
  values (auth.uid(), 'purge', jsonb_build_object('groups', to_jsonb(p_groups), 'users', to_jsonb(p_users), 'secs', to_jsonb(arr), 'students', n, 'note', nullif(trim(coalesce(p_note, '')), '')));
  return n;
end $$;

revoke all on function public.lock_purge(uuid[], uuid[], text, text, text) from public, anon;
grant execute on function public.lock_purge(uuid[], uuid[], text, text, text) to authenticated;

notify pgrst, 'reload schema';
