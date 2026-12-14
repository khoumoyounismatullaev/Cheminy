-- ВНИМАНИЕ: проще запустить один файл supabase/setup_access.sql — в нём этот файл и остальные нужные части в правильном порядке.
-- Разделы C «Неорганическая химия» (темы 201–299) и B «Органическая химия» (темы 301–399).
-- Запустить один раз в Supabase → SQL Editor ПОСЛЕ history.sql и access.sql (inorganic.sql запускать не обязательно — этот файл его заменяет).
-- Сразу после него запустить devices.sql (привязка к устройству).
-- Без этого база не примет отметку «прочитано» и результаты тестов по темам разделов B и C.
-- Сейчас разделы B и C открыты только администратору (как и в js/app.js: ADMIN_ONLY = ['B', 'C']).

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
