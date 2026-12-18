-- Cheminy: одобрение учеников, менеджер по оплатам, подписки на разделы (30 дней), пробный доступ групп,
-- учёт оплаты обучения, подробная активность и уведомления в Telegram.
-- Запустить один раз в Supabase → SQL Editor ПОСЛЕ academic.sql и strict.sql. Повторный запуск ничего не ломает.
--
-- Что меняется для учеников:
--   * все, кто уже зарегистрирован, считаются одобренными; новые ждут одобрения администратора или менеджера;
--   * оплата обучения (за месяц, менеджеру наличными или картой) задаёт период; разделы покупаются картой
--     на счёт владельца внутри этого периода и закрываются вместе с ним;
--     если раздел покупают в середине периода, цена считается за оставшиеся дни (цена раздела / 30 × дни);
--   * раздел открыт, если есть действующая покупка, пробный доступ группы или старый постоянный доступ (chem_access);
--   * администратор может временно закрыть разделы сразу для групп (на время обновления) — прогресс и результаты не удаляются.

-- 0. роль «менеджер»
do $$ begin
  if exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.typname = 'user_role' and n.nspname = 'public') then
    execute 'alter type public.user_role add value if not exists ''manager''';
  end if;
end $$;
do $$ declare c record; begin
  for c in select conname, pg_get_constraintdef(oid) d from pg_constraint
           where conrelid = 'public.profiles'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%teacher%' and pg_get_constraintdef(oid) ilike '%role%' loop
    if c.d not ilike '%manager%' then
      execute format('alter table public.profiles drop constraint %I', c.conname);
      alter table public.profiles add constraint profiles_role_check check (role::text in ('student', 'teacher', 'admin', 'parent', 'manager'));
    end if;
  end loop;
end $$;

-- 1. новые поля профиля
alter table public.profiles add column if not exists approved_at timestamptz;
alter table public.profiles add column if not exists approved_by uuid;
alter table public.profiles add column if not exists tg_chat_id bigint;

-- все, кто зарегистрировался до этого файла, одобрены (только при первом запуске)
do $$ begin
  if not exists (select 1 from public.settings where key = 'billing_installed') then
    update public.profiles set approved_at = coalesce(created_at, now()) where approved_at is null;
    insert into public.settings (key, value) values ('billing_installed', to_jsonb(now()::text));
  end if;
end $$;
insert into public.settings (key, value) values ('section_price', '60000') on conflict do nothing;

create or replace function public.bill_role() returns text
language sql stable security definer set search_path = public as $$ select role::text from public.profiles where id = auth.uid() $$;
create or replace function public.bill_staff() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(public.bill_role() in ('admin', 'manager'), false) $$;

-- одобрение и Telegram меняются только через функции ниже; добавление ученика в группу одобряет его автоматически
create or replace function public.guard_billing_cols() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('cheminy.bill_ok', true), '') = '1' or auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then new.approved_at := null; new.approved_by := null; new.tg_chat_id := null; return new; end if;
  if new.role::text = 'student' and old.group_id is null and new.group_id is not null and old.approved_at is null and new.approved_at is null then
    new.approved_at := now(); new.approved_by := auth.uid(); return new;
  end if;
  if new.approved_at is distinct from old.approved_at or new.approved_by is distinct from old.approved_by or new.tg_chat_id is distinct from old.tg_chat_id then
    raise exception 'Одобрение меняет только администратор или менеджер';
  end if;
  return new;
end $$;
drop trigger if exists guard_billing on public.profiles;
create trigger guard_billing before insert or update on public.profiles for each row execute function public.guard_billing_cols();

-- 2. таблицы
create table if not exists public.tuition_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  paid_on date not null default ((now() at time zone 'Asia/Tashkent')::date),
  starts_on date not null,
  ends_at timestamptz not null,
  amount int not null check (amount >= 0 and amount <= 100000000),
  method text not null default 'cash' check (method in ('cash', 'card', 'transfer', 'uzum', 'other')),
  note text check (char_length(note) <= 300),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz,
  deleted_at timestamptz,
  warned_5d timestamptz, warned_3d timestamptz, warned_1d timestamptz, warned_end timestamptz
);
create index if not exists tuition_user_period on public.tuition_payments (user_id, ends_at desc);
alter table public.tuition_payments enable row level security;
do $$ declare c record; begin   -- бесплатное обучение: сумма 0 (для базы, где таблица уже была)
  for c in select conname from pg_constraint where conrelid = 'public.tuition_payments'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%amount > 0%' loop
    execute format('alter table public.tuition_payments drop constraint %I', c.conname);
  end loop;
end $$;
drop policy if exists tuition_read on public.tuition_payments;
create policy tuition_read on public.tuition_payments for select to authenticated using ((user_id = auth.uid() and deleted_at is null) or public.bill_staff());

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  sec text not null check (sec in ('A', 'B', 'C', 'D', 'E')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  amount int not null default 0 check (amount >= 0),
  source text not null default 'manager' check (source in ('manager', 'admin', 'payme', 'click', 'uzum')),
  tuition_id uuid references public.tuition_payments(id) on delete set null,
  method text,
  note text check (char_length(note) <= 300),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  canceled_at timestamptz,
  warned_5d timestamptz,
  warned_end timestamptz
);
create index if not exists subscriptions_user_sec on public.subscriptions (user_id, sec, ends_at desc);
alter table public.subscriptions enable row level security;
drop policy if exists subscriptions_read on public.subscriptions;
create policy subscriptions_read on public.subscriptions for select to authenticated using (user_id = auth.uid() or public.bill_staff());

create table if not exists public.group_trials (
  group_id uuid primary key references public.groups(id) on delete cascade,
  secs text[] not null default '{A,B,C,E}',
  until date not null,
  set_by uuid references public.profiles(id) on delete set null,
  set_at timestamptz not null default now()
);
alter table public.group_trials enable row level security;
drop policy if exists group_trials_read on public.group_trials;
create policy group_trials_read on public.group_trials for select to authenticated using (true);

create table if not exists public.billing_log (
  id bigserial primary key, at timestamptz not null default now(), actor uuid, user_id uuid, action text not null, detail jsonb
);
alter table public.billing_log enable row level security;
drop policy if exists billing_log_read on public.billing_log;
create policy billing_log_read on public.billing_log for select to authenticated using (public.bill_role() = 'admin');

create table if not exists public.notify_queue (
  id bigserial primary key, created_at timestamptz not null default now(), to_user uuid, to_role text, text text not null, sent_at timestamptz
);
alter table public.notify_queue enable row level security;   -- политик нет: читает только бот

create table if not exists public.tg_links (
  token text primary key, user_id uuid not null references public.profiles(id) on delete cascade, expires_at timestamptz not null
);
alter table public.tg_links enable row level security;

create table if not exists public.activity_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  ended_at timestamptz,
  active_sec int not null default 0,
  device text check (char_length(device) <= 60)
);
create index if not exists activity_sessions_user on public.activity_sessions (user_id, started_at desc);
create table if not exists public.page_time (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  page text not null check (char_length(page) <= 80),
  sec text,
  topic_id int,
  seconds int not null default 0,
  last_at timestamptz not null default now(),
  primary key (user_id, day, page)
);
alter table public.activity_sessions enable row level security;
alter table public.page_time enable row level security;

-- кто видит активность ученика: администратор, менеджер, учитель его группы
create or replace function public.act_can_see(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.bill_staff() or exists (
    select 1 from public.profiles t, public.profiles s
     where t.id = auth.uid() and s.id = p_user and t.role::text = 'teacher'
       and (t.teacher_all or exists (select 1 from public.teacher_groups g where g.teacher_id = t.id and g.group_id = s.group_id)));
$$;
drop policy if exists activity_sessions_read on public.activity_sessions;
create policy activity_sessions_read on public.activity_sessions for select to authenticated using (public.act_can_see(user_id));
-- хронология: какие страницы ученик открывал и когда (хранится 60 дней)
create table if not exists public.activity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid,
  at timestamptz not null default now(),
  page text not null check (char_length(page) <= 80)
);
create index if not exists activity_events_user on public.activity_events (user_id, at desc);
alter table public.activity_events enable row level security;
drop policy if exists activity_events_read on public.activity_events;
create policy activity_events_read on public.activity_events for select to authenticated using (public.act_can_see(user_id));
drop policy if exists page_time_read on public.page_time;
create policy page_time_read on public.page_time for select to authenticated using (public.act_can_see(user_id));

-- 2б. временное закрытие разделов для групп (или для всех) — ничего не удаляется, после открытия всё на месте
create table if not exists public.section_locks (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups(id) on delete cascade,   -- null = все группы
  secs text[] not null,
  until date,                                                      -- null = до ручного открытия
  note text check (char_length(note) <= 200),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  lifted_at timestamptz,
  lifted_by uuid references public.profiles(id) on delete set null
);
alter table public.section_locks enable row level security;
drop policy if exists section_locks_read on public.section_locks;
create policy section_locks_read on public.section_locks for select to authenticated using (true);
create or replace function public.sec_locked(p_uid uuid, p_sec text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.section_locks l, public.profiles p
                  where p.id = p_uid and p.role::text = 'student' and l.lifted_at is null and p_sec = any(l.secs)
                    and (l.until is null or (now() at time zone 'Asia/Tashkent')::date <= l.until)
                    and (l.group_id is null or l.group_id = p.group_id)) $$;

-- 3. доступ к разделу: постоянный (chem_access), подписка или пробный доступ группы
create or replace function public.chem_has(p_uid uuid, p_sec text) returns boolean
language sql stable security definer set search_path = public as $$
  select not public.sec_locked(p_uid, p_sec) and exists (
    select 1 from public.profiles p where p.id = p_uid and (
      p.role::text = 'admin' or p_sec = any(coalesce(p.chem_access, '{}'))
      or exists (select 1 from public.subscriptions s where s.user_id = p.id and s.sec = p_sec and s.canceled_at is null and now() >= s.starts_at and now() < s.ends_at)
      or exists (select 1 from public.group_trials g where g.group_id = p.group_id and p_sec = any(g.secs) and (now() at time zone 'Asia/Tashkent')::date <= g.until)));
$$;

create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles; sid text := coalesce(auth.jwt() ->> 'session_id', ''); need text;
begin
  select * into p from public.profiles where id = new.user_id;
  if p.role::text = 'student' and new.topic_id < 600 and p.approved_at is null then
    raise exception 'CHEM_APPROVE: аккаунт ещё не одобрен администратором';
  end if;
  if new.topic_id between 1 and 5 and public.sec_locked(p.id, 'A') then raise exception 'Раздел временно закрыт'; end if;
  need := case when new.topic_id between 6 and 63 then 'A'
               when new.topic_id between 201 and 299 then 'C'
               when new.topic_id between 301 and 399 then 'B'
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

create or replace function public.acad_reader() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.role::text in ('admin', 'teacher', 'manager') or public.chem_has(p.id, 'E')
                   from public.profiles p where p.id = auth.uid()), false) $$;

-- что открыто текущему пользователю
create or replace function public.my_access() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p public.profiles; t public.group_trials;
begin
  select * into p from public.profiles where id = auth.uid();
  if not found then return null; end if;
  select * into t from public.group_trials where group_id = p.group_id;
  return jsonb_build_object(
    'approved', p.approved_at is not null or p.role::text <> 'student',
    'tg', p.tg_chat_id is not null,
    'trial', case when t.group_id is null then null else jsonb_build_object('until', t.until, 'secs', to_jsonb(t.secs)) end,
    'locks', case when p.role::text <> 'student' then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('secs', to_jsonb(l.secs), 'until', l.until))
               from public.section_locks l where l.lifted_at is null and (l.until is null or (now() at time zone 'Asia/Tashkent')::date <= l.until)
                and (l.group_id is null or l.group_id = p.group_id)), '[]'::jsonb) end,
    'period', (select jsonb_build_object('paid_on', x.paid_on, 'starts_on', x.starts_on, 'ends_at', x.ends_at, 'amount', x.amount, 'method', x.method)
                 from public.tuition_payments x where x.user_id = p.id and x.deleted_at is null and x.ends_at > now() - interval '30 days'
                 order by (x.starts_on <= (now() at time zone 'Asia/Tashkent')::date and x.ends_at > now()) desc, x.ends_at desc limit 1),
    'subs', coalesce((select jsonb_agg(jsonb_build_object('sec', x.sec, 'starts_at', x.starts_at, 'until', x.ends_at) order by x.sec)
                        from (select s.sec, min(s.starts_at) starts_at, max(s.ends_at) ends_at from public.subscriptions s
                               where s.user_id = p.id and s.canceled_at is null and s.ends_at > now() - interval '60 days' group by s.sec) x), '[]'::jsonb));
end $$;
grant execute on function public.my_access() to authenticated;

-- 4. действия администратора и менеджера
create or replace function public.bill_need_staff() returns void language plpgsql stable as $$
begin if not public.bill_staff() then raise exception 'BILL_STAFF: только администратор или менеджер'; end if; end $$;
create or replace function public.bill_secname(s text) returns text language sql immutable as $$
  select case s when 'A' then 'Общая химия' when 'B' then 'Органическая химия' when 'C' then 'Неорганическая химия' when 'D' then 'Раздел D' when 'E' then 'Педагогическая химия' else s end $$;
create or replace function public.bill_nm(p uuid) returns text language sql stable security definer set search_path = public as $$
  select trim(coalesce(first_name, '') || ' ' || coalesce(last_name, '')) from public.profiles where id = p $$;
create or replace function public.bill_d(t timestamptz) returns text language sql immutable as $$ select to_char(t at time zone 'Asia/Tashkent', 'DD.MM.YYYY') $$;

create or replace function public.approve_student(p_user uuid, p_on boolean default true) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.bill_need_staff();
  perform set_config('cheminy.bill_ok', '1', true);
  update public.profiles set approved_at = case when p_on then coalesce(approved_at, now()) end, approved_by = case when p_on then auth.uid() end
   where id = p_user and role::text = 'student';
  if not found then raise exception 'Ученик не найден'; end if;
  insert into public.billing_log(actor, user_id, action) values (auth.uid(), p_user, case when p_on then 'approve' else 'unapprove' end);
  if p_on then insert into public.notify_queue(to_user, text) values (p_user, 'Ваш аккаунт Cheminy одобрен. Учебные разделы открыты.'); end if;
end $$;

-- менеджер, как и администратор, подтверждает телефон вручную (когда ученик просит ручное подтверждение)
create or replace function public.can_manage_phone() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and (p.role::text in ('admin', 'manager')
    or (p.role::text = 'teacher' and (p.teacher_all or exists (select 1 from public.teacher_groups g where g.teacher_id = p.id)))));
$$;

create or replace function public.mgr_set_group(p_user uuid, p_group uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.bill_need_staff();
  if p_group is not null and not exists (select 1 from public.groups where id = p_group) then raise exception 'Группа не найдена'; end if;
  perform set_config('cheminy.bill_ok', '1', true);
  update public.profiles set group_id = p_group, approved_at = case when p_group is null then approved_at else coalesce(approved_at, now()) end,
         approved_by = case when p_group is null or approved_at is not null then approved_by else auth.uid() end
   where id = p_user and role::text = 'student';
  if not found then raise exception 'Ученик не найден'; end if;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), p_user, 'group', jsonb_build_object('group', p_group));
end $$;

-- действующий (или ближайший будущий) период оплаты ученика
create or replace function public.bill_period(p_user uuid) returns public.tuition_payments
language sql stable security definer set search_path = public as $$
  select * from public.tuition_payments where user_id = p_user and deleted_at is null and ends_at > now()
   order by (starts_on <= (now() at time zone 'Asia/Tashkent')::date) desc, starts_on asc limit 1 $$;
create or replace function public.bill_start_ts(d date) returns timestamptz language sql immutable as $$ select (d::timestamp at time zone 'Asia/Tashkent') $$;
create or replace function public.bill_end_ts(d date) returns timestamptz language sql immutable as $$ select ((d + 30)::timestamp at time zone 'Asia/Tashkent') $$;
create or replace function public.bill_last(t timestamptz) returns text language sql immutable as $$ select to_char((t - interval '1 second') at time zone 'Asia/Tashkent', 'DD.MM.YYYY') $$;
create or replace function public.bill_sum(n int) returns text language sql immutable as $$ select replace(to_char(n, 'FM999,999,999'), ',', ' ') || ' сум' $$;

-- оплата обучения за месяц: задаёт период доступа — 30 дней с даты начала
create or replace function public.tuition_add(p_user uuid, p_start date, p_amount int, p_method text default 'cash', p_note text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare i uuid; st date := coalesce(p_start, (now() at time zone 'Asia/Tashkent')::date);
begin
  perform public.bill_need_staff();
  if not exists (select 1 from public.profiles where id = p_user and role::text = 'student') then raise exception 'Ученик не найден'; end if;
  if p_amount is null or p_amount < 0 then raise exception 'Укажите сумму (0 — бесплатно)'; end if;
  insert into public.tuition_payments(user_id, starts_on, ends_at, amount, method, note, created_by)
    values (p_user, st, public.bill_end_ts(st), p_amount, case when p_method in ('cash', 'card', 'transfer', 'uzum', 'other') then p_method else 'other' end,
            nullif(trim(coalesce(p_note, '')), ''), auth.uid()) returning id into i;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), p_user, 'tuition_add', jsonb_build_object('id', i, 'amount', p_amount, 'start', st));
  insert into public.notify_queue(to_role, text) values ('staff', '🧾 ' || public.bill_nm(auth.uid()) || ' отметил(а) оплату: ' || public.bill_nm(p_user) || ' — ' || public.bill_sum(p_amount) ||
    ', период ' || to_char(st, 'DD.MM.YYYY') || ' – ' || public.bill_last(public.bill_end_ts(st)) || '.');
  insert into public.notify_queue(to_user, text) values (p_user, '🧾 Оплата отмечена: ' || public.bill_sum(p_amount) || ', период ' || to_char(st, 'DD.MM.YYYY') || ' – ' || public.bill_last(public.bill_end_ts(st)) || '.');
  return i;
end $$;

-- исправить оплату: дату начала, сумму, способ, комментарий; разделы этого периода сдвигаются вместе с ним
create or replace function public.tuition_update(p_id uuid, p_start date, p_amount int, p_method text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare t public.tuition_payments; en timestamptz;
begin
  perform public.bill_need_staff();
  select * into t from public.tuition_payments where id = p_id and deleted_at is null;
  if not found then raise exception 'Запись не найдена'; end if;
  if p_amount is null or p_amount < 0 then raise exception 'Укажите сумму (0 — бесплатно)'; end if;
  en := public.bill_end_ts(coalesce(p_start, t.starts_on));
  update public.tuition_payments set starts_on = coalesce(p_start, starts_on), ends_at = en, amount = p_amount,
         method = case when p_method in ('cash', 'card', 'transfer', 'uzum', 'other') then p_method else method end, note = nullif(trim(coalesce(p_note, '')), ''),
         updated_by = auth.uid(), updated_at = now(),
         warned_5d = case when en = t.ends_at then warned_5d end, warned_3d = case when en = t.ends_at then warned_3d end,
         warned_1d = case when en = t.ends_at then warned_1d end, warned_end = case when en = t.ends_at then warned_end end
   where id = p_id;
  update public.subscriptions set ends_at = en, starts_at = least(starts_at, en) where tuition_id = p_id and canceled_at is null;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), t.user_id, 'tuition_update', jsonb_build_object('id', p_id, 'old', to_jsonb(t), 'amount', p_amount, 'start', p_start));
end $$;

create or replace function public.tuition_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  if public.bill_role() <> 'admin' then raise exception 'Удалить оплату может только администратор'; end if;
  update public.tuition_payments set deleted_at = now() where id = p_id and deleted_at is null returning user_id into u;
  if u is null then raise exception 'Запись не найдена'; end if;
  update public.subscriptions set canceled_at = now() where tuition_id = p_id and canceled_at is null;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), u, 'tuition_delete', jsonb_build_object('id', p_id));
end $$;

-- заказ разделов: деньги за разделы идут картой на счёт владельца (Uzum Bank — после подключения).
-- Менеджер выбирает разделы → заказ → оплата картой у банка → банк сообщает сайту → доступ открывается сам.
-- Пока в settings нет pay_provider (банк не подключён), заказ создать нельзя.
-- Цена — за оставшиеся дни периода обучения: цена раздела / 30 × дни (не больше цены раздела).
create table if not exists public.section_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tuition_id uuid references public.tuition_payments(id) on delete set null,
  secs text[] not null,
  days int not null,
  per int not null,
  total int not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'canceled')),
  provider text not null default 'manual',
  ext_id text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  confirmed_by uuid references public.profiles(id) on delete set null
);
create index if not exists section_orders_user on public.section_orders (user_id, created_at desc);
alter table public.section_orders enable row level security;
drop policy if exists section_orders_read on public.section_orders;
create policy section_orders_read on public.section_orders for select to authenticated using (public.bill_staff());

create or replace function public.order_create(p_user uuid, p_secs text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.tuition_payments; arr text[] := public.chem_secs(p_secs); need text[] := '{}'; s text; st timestamptz; days int; price int; per int; i uuid;
begin
  perform public.bill_need_staff();
  if not exists (select 1 from public.settings where key = 'pay_provider' and coalesce(value #>> '{}', '') <> '') then
    raise exception 'BILL_NOPAY: онлайн-оплата картой ещё не подключена';
  end if;
  if cardinality(arr) = 0 then raise exception 'Выберите раздел'; end if;
  t := public.bill_period(p_user);
  if t.id is null then raise exception 'BILL_NOPERIOD: сначала отметьте оплату обучения'; end if;
  foreach s in array arr loop
    if not exists (select 1 from public.subscriptions where user_id = p_user and sec = s and canceled_at is null and ends_at >= t.ends_at) then need := need || s; end if;
  end loop;
  if cardinality(need) = 0 then raise exception 'Эти разделы уже открыты до конца периода'; end if;
  select coalesce((value #>> '{}')::int, 60000) into price from public.settings where key = 'section_price';
  price := coalesce(price, 60000);
  st := greatest(now(), public.bill_start_ts(t.starts_on));
  days := greatest(1, least(30, ceil(extract(epoch from (t.ends_at - st)) / 86400.0)::int));
  per := round(price * days / 30.0)::int;
  insert into public.section_orders(user_id, tuition_id, secs, days, per, total, created_by)
    values (p_user, t.id, need, days, per, per * cardinality(need), auth.uid()) returning id into i;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), p_user, 'order_create', jsonb_build_object('id', i, 'secs', to_jsonb(need), 'total', per * cardinality(need)));
  insert into public.notify_queue(to_role, text) values ('admin', '🛒 Заказ ждёт оплаты: ' || public.bill_nm(p_user) || ' — ' ||
    (select string_agg(public.bill_secname(x), ', ') from unnest(need) x) || ', ' || public.bill_sum(per * cardinality(need)) || ' (' || days || ' дн.). Оформил(а): ' || public.bill_nm(auth.uid()) || '.');
  return jsonb_build_object('id', i, 'total', per * cardinality(need), 'days', days, 'per', per, 'secs', to_jsonb(need));
end $$;

-- оплата получена: открыть разделы до конца периода. Вызывает только сервер (обработчик Uzum Bank) — вручную подтверждать не нужно
create or replace function public.order_pay(p_id uuid, p_provider text default 'manual', p_ext text default null) returns void
language plpgsql security definer set search_path = public as $$
declare o public.section_orders; t public.tuition_payments; s text; lines text := '';
begin
  select * into o from public.section_orders where id = p_id for update;
  if not found or o.status <> 'pending' then raise exception 'Заказ не найден или уже обработан'; end if;
  select * into t from public.tuition_payments where id = o.tuition_id and deleted_at is null;
  if t.id is null or t.ends_at <= now() then raise exception 'Период оплаты этого заказа уже закончился'; end if;
  foreach s in array o.secs loop
    if exists (select 1 from public.subscriptions where user_id = o.user_id and sec = s and canceled_at is null and ends_at >= t.ends_at) then continue; end if;
    insert into public.subscriptions(user_id, sec, starts_at, ends_at, amount, source, tuition_id, method, note, created_by)
      values (o.user_id, s, greatest(now(), public.bill_start_ts(t.starts_on)), t.ends_at, o.per, case when p_provider = 'uzum' then 'uzum' else 'admin' end, t.id, 'card', 'заказ ' || left(o.id::text, 8), coalesce(auth.uid(), o.created_by));
    lines := lines || E'\n• ' || public.bill_secname(s);
  end loop;
  update public.section_orders set status = 'paid', paid_at = now(), confirmed_by = auth.uid(), provider = coalesce(p_provider, 'manual'), ext_id = p_ext where id = p_id;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), o.user_id, 'order_pay', jsonb_build_object('id', p_id, 'provider', p_provider));
  insert into public.notify_queue(to_role, text) values ('staff', '💳 Оплачено ' || public.bill_sum(o.total) || ': ' || public.bill_nm(o.user_id) || ', доступ до ' || public.bill_last(t.ends_at) || ':' || lines);
  insert into public.notify_queue(to_user, text) values (o.user_id, '✅ Открыт доступ до ' || public.bill_last(t.ends_at) || ':' || lines);
end $$;
create or replace function public.order_cancel(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.bill_need_staff();
  update public.section_orders set status = 'canceled' where id = p_id and status = 'pending' and (created_by = auth.uid() or public.bill_role() = 'admin');
  if not found then raise exception 'Отменить можно только свой неоплаченный заказ'; end if;
end $$;

create or replace function public.sub_cancel(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  if public.bill_role() <> 'admin' then raise exception 'Отменить оплату может только администратор'; end if;
  update public.subscriptions set canceled_at = now() where id = p_id and canceled_at is null returning user_id into u;
  if u is null then raise exception 'Запись не найдена'; end if;
  insert into public.billing_log(actor, user_id, action, detail) values (auth.uid(), u, 'sub_cancel', jsonb_build_object('id', p_id));
end $$;

create or replace function public.trial_set(p_group uuid, p_until date, p_secs text default 'ABCE') returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.bill_role() <> 'admin' then raise exception 'Пробный доступ задаёт только администратор'; end if;
  if p_until is null then delete from public.group_trials where group_id = p_group;
  else insert into public.group_trials(group_id, secs, until, set_by) values (p_group, public.chem_secs(p_secs), p_until, auth.uid())
       on conflict (group_id) do update set secs = excluded.secs, until = excluded.until, set_by = excluded.set_by, set_at = now();
  end if;
  insert into public.billing_log(actor, action, detail) values (auth.uid(), 'trial', jsonb_build_object('group', p_group, 'until', p_until, 'secs', p_secs));
end $$;

-- закрыть разделы для выбранных групп (пустой список — для всех) и открыть обратно
create or replace function public.lock_set(p_groups uuid[], p_secs text, p_until date default null, p_note text default null) returns int
language plpgsql security definer set search_path = public as $$
declare arr text[] := public.chem_secs(p_secs); n int := 0; g uuid;
begin
  if public.bill_role() <> 'admin' then raise exception 'Закрывать разделы может только администратор'; end if;
  if cardinality(arr) = 0 then raise exception 'Выберите раздел'; end if;
  if p_groups is null or cardinality(p_groups) = 0 then
    insert into public.section_locks(group_id, secs, until, note, created_by) values (null, arr, p_until, nullif(trim(coalesce(p_note, '')), ''), auth.uid()); n := 1;
  else
    foreach g in array p_groups loop
      insert into public.section_locks(group_id, secs, until, note, created_by) values (g, arr, p_until, nullif(trim(coalesce(p_note, '')), ''), auth.uid()); n := n + 1;
    end loop;
  end if;
  insert into public.billing_log(actor, action, detail) values (auth.uid(), 'lock', jsonb_build_object('groups', to_jsonb(p_groups), 'secs', to_jsonb(arr), 'until', p_until));
  return n;
end $$;
create or replace function public.lock_lift(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.bill_role() <> 'admin' then raise exception 'Открывать разделы может только администратор'; end if;
  update public.section_locks set lifted_at = now(), lifted_by = auth.uid() where (p_id is null or id = p_id) and lifted_at is null;
  insert into public.billing_log(actor, action, detail) values (auth.uid(), 'unlock', jsonb_build_object('id', p_id));
end $$;

create or replace function public.set_section_price(p_price int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.bill_role() <> 'admin' then raise exception 'Цену меняет только администратор'; end if;
  if p_price is null or p_price < 0 or p_price > 10000000 then raise exception 'Неверная цена'; end if;
  insert into public.settings(key, value) values ('section_price', to_jsonb(p_price)) on conflict (key) do update set value = excluded.value;
end $$;

-- назначить или снять менеджера по почте (человек должен быть зарегистрирован)
create or replace function public.set_manager(p_email text, p_on boolean default true) returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if public.bill_role() <> 'admin' then raise exception 'Только администратор'; end if;
  execute format('update public.profiles set role = %L%s, group_id = null where lower(email) = lower(trim(%L)) and role::text in (''student'', ''manager'', ''parent'')',
    case when p_on then 'manager' else 'student' end,
    case when exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.typname = 'user_role' and n.nspname = 'public') then '::public.user_role' else '' end, p_email);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Пользователь с почтой % не найден (или это учитель/администратор)', trim(p_email); end if;
  insert into public.billing_log(actor, action, detail) values (auth.uid(), 'manager', jsonb_build_object('email', p_email, 'on', p_on));
  return 'ok';
end $$;

-- всё, что нужно странице «Оплаты» и менеджеру (ученики, родители, группы, оплаты, прогресс)
create or replace function public.bill_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.bill_need_staff();
  return jsonb_build_object(
    'profiles', coalesce((select jsonb_agg(to_jsonb(p) - 'tg_chat_id') from public.profiles p where p.role::text in ('student', 'parent', 'manager') or p.id = auth.uid()), '[]'::jsonb),
    'groups', coalesce((select jsonb_agg(to_jsonb(g)) from public.groups g), '[]'::jsonb),
    'links', coalesce((select jsonb_agg(to_jsonb(l)) from public.parent_links l), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(to_jsonb(r)) from public.topic_reads r), '[]'::jsonb),
    'results', coalesce((select jsonb_agg(x) from (select jsonb_build_object('id', t.id, 'user_id', t.user_id, 'topic_id', t.topic_id, 'score', t.score, 'total', t.total, 'created_at', t.created_at) x
                          from public.test_results t order by t.created_at desc limit 3000) y), '[]'::jsonb),
    'subs', coalesce((select jsonb_agg(to_jsonb(s) order by s.ends_at desc) from public.subscriptions s where s.ends_at > now() - interval '120 days'), '[]'::jsonb),
    'tuition', coalesce((select jsonb_agg(to_jsonb(t) order by t.starts_on desc) from public.tuition_payments t where t.deleted_at is null and t.ends_at > now() - interval '13 months'), '[]'::jsonb),
    'trials', coalesce((select jsonb_agg(to_jsonb(t)) from public.group_trials t), '[]'::jsonb),
    'locks', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from public.section_locks l where l.lifted_at is null and (l.until is null or (now() at time zone 'Asia/Tashkent')::date <= l.until)), '[]'::jsonb),
    'pay', exists (select 1 from public.settings where key = 'pay_provider' and coalesce(value #>> '{}', '') <> ''),
    'deliveries', coalesce((select jsonb_agg(to_jsonb(d) order by d.id desc) from (select * from public.notify_deliveries where user_id is not null and created_at > now() - interval '60 days' order by id desc limit 3000) d), '[]'::jsonb),
    'orders', coalesce((select jsonb_agg(to_jsonb(o) order by o.created_at desc) from public.section_orders o where o.created_at > now() - interval '120 days'), '[]'::jsonb),
    'notes', coalesce((select jsonb_agg(to_jsonb(n) order by n.created_at desc) from public.student_notes n where n.deleted_at is null), '[]'::jsonb),
    'price', coalesce((select (value #>> '{}')::int from public.settings where key = 'section_price'), 60000),
    'tg', (select tg_chat_id is not null from public.profiles where id = auth.uid()));
end $$;

-- 5. активность: начало сессии, время на страницах (каждую минуту), выход
create or replace function public.act_session(p_device text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare i uuid;
begin
  if auth.uid() is null then return null; end if;
  -- перезагрузка страницы в течение 10 минут — тот же вход, а не новый
  select id into i from public.activity_sessions where user_id = auth.uid() and ended_at is null and last_at > now() - interval '10 minutes'
     and coalesce(device, '') = left(coalesce(p_device, ''), 60) order by last_at desc limit 1;
  if i is not null then update public.activity_sessions set last_at = now() where id = i; return i; end if;
  -- старые незакрытые входы закрываем временем последнего действия (вкладку просто закрыли)
  update public.activity_sessions set ended_at = last_at where user_id = auth.uid() and ended_at is null;
  insert into public.activity_sessions(user_id, device) values (auth.uid(), left(coalesce(p_device, ''), 60)) returning id into i;
  delete from public.activity_sessions where user_id = auth.uid() and started_at < now() - interval '180 days';
  return i;
end $$;
create or replace function public.act_push(p_session uuid, p_items jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare it jsonb; s int; tot int := 0; d date := (now() at time zone 'Asia/Tashkent')::date;
begin
  if auth.uid() is null then return; end if;
  for it in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    s := least(greatest(coalesce((it->>'s')::int, 0), 0), 120);
    if s = 0 or coalesce(it->>'page', '') = '' then continue; end if;
    tot := tot + s; exit when tot > 600;
    insert into public.page_time(user_id, day, page, sec, topic_id, seconds) values (auth.uid(), d, left(it->>'page', 80), left(it->>'sec', 2), nullif(it->>'tid', '')::int, s)
      on conflict (user_id, day, page) do update set seconds = page_time.seconds + excluded.seconds, last_at = now();
  end loop;
  update public.activity_sessions set last_at = now(), active_sec = active_sec + least(tot, 600) where id = p_session and user_id = auth.uid();
  if random() < 0.01 then delete from public.page_time where user_id = auth.uid() and day < current_date - 180; end if;
end $$;
create or replace function public.act_end(p_session uuid) returns void
language sql security definer set search_path = public as $$
  update public.activity_sessions set ended_at = now(), last_at = now() where id = p_session and user_id = auth.uid() and ended_at is null $$;
create or replace function public.act_event(p_session uuid, p_page text) returns void
language plpgsql security definer set search_path = public as $$
declare l public.activity_events;
begin
  if auth.uid() is null or coalesce(p_page, '') = '' then return; end if;
  select * into l from public.activity_events where user_id = auth.uid() order by at desc limit 1;
  if found and l.page = left(p_page, 80) and l.at > now() - interval '10 minutes' then return; end if;
  -- быстро перешёл дальше (меньше 2 секунд) — заменяем прошлую запись, чтобы не засорять хронологию
  if found and l.at > now() - interval '2 seconds' then update public.activity_events set page = left(p_page, 80), at = now() where id = l.id; return; end if;
  insert into public.activity_events(user_id, session_id, page) values (auth.uid(), p_session, left(p_page, 80));
  update public.activity_sessions set last_at = now() where id = p_session and user_id = auth.uid() and ended_at is null;
  if random() < 0.02 then delete from public.activity_events where user_id = auth.uid() and at < now() - interval '60 days'; end if;
end $$;
create or replace function public.act_get(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.act_can_see(p_user) then raise exception 'Нет доступа'; end if;
  return jsonb_build_object(
    'sessions', coalesce((select jsonb_agg(to_jsonb(s) order by s.started_at desc) from (select * from public.activity_sessions where user_id = p_user order by started_at desc limit 30) s), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('at', at, 'page', page, 'session_id', session_id) order by at desc) from (select * from public.activity_events where user_id = p_user and at > now() - interval '14 days' order by at desc limit 400) ev), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(x order by (x->>'seconds')::int desc) from (
        select jsonb_build_object('page', page, 'sec', max(sec), 'topic_id', max(topic_id), 'seconds', sum(seconds), 'last_at', max(last_at)) x
          from public.page_time where user_id = p_user and day > current_date - 30 group by page order by sum(seconds) desc limit 60) y), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'seconds', t) order by day) from (
        select day, sum(seconds) t from public.page_time where user_id = p_user and day > current_date - 14 group by day) z), '[]'::jsonb));
end $$;

-- 6. Telegram: привязка для сотрудников, запоминание чата при подтверждении телефона, очередь сообщений
create or replace function public.tg_link_start() returns jsonb
language plpgsql security definer set search_path = public as $$
declare tok text := 'L' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 22);
begin
  if auth.uid() is null then raise exception 'Войдите в аккаунт'; end if;
  delete from public.tg_links where user_id = auth.uid() or expires_at < now();
  insert into public.tg_links(token, user_id, expires_at) values (tok, auth.uid(), now() + interval '15 minutes');
  -- имя бота: из настройки tg_bot или из функции phone_start (там его уже вписали при настройке телефона)
  return jsonb_build_object('token', tok, 'bot', coalesce((select value #>> '{}' from public.settings where key = 'tg_bot'),
    (select substring(p.prosrc from '''bot'',\s*''([A-Za-z0-9_]+)''') from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'phone_start' limit 1), 'cheminy_bot'));
end $$;
create or replace function public.bot_link(p_token text, p_tg bigint) returns text
language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  select user_id into u from public.tg_links where token = p_token and expires_at > now();
  if u is null then return null; end if;
  perform set_config('cheminy.bill_ok', '1', true);
  update public.profiles set tg_chat_id = p_tg where id = u;
  delete from public.tg_links where token = p_token;
  return coalesce(nullif(public.bill_nm(u), ''), 'ok');
end $$;

-- подтверждение телефона (как в phone.sql) + бот запоминает чат ученика для напоминаний
create or replace function public.phone_confirm(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare v public.phone_verifications;
begin
  select * into v from public.phone_verifications where user_id = auth.uid();
  if not found or v.code is null then raise exception 'Сначала запросите код'; end if;
  if v.expires_at < now() then raise exception 'Код устарел. Запросите новый'; end if;
  if v.tries >= 5 then raise exception 'Слишком много попыток. Запросите новый код'; end if;
  if v.code <> trim(p_code) then update public.phone_verifications set tries = tries + 1 where user_id = v.user_id; raise exception 'Неверный код'; end if;
  perform set_config('cheminy.phone_ok', '1', true);
  perform set_config('cheminy.bill_ok', '1', true);
  update public.profiles set phone = v.phone, phone_verified_at = now(), phone_manual = null, phone_pending = null, tg_chat_id = coalesce(v.tg_id, tg_chat_id) where id = v.user_id;
  delete from public.phone_verifications where user_id = v.user_id;
  -- номер подтверждён через бота — значит, Telegram подключён сам; сообщаем об этом в боте
  if v.tg_id is not null then
    insert into public.notify_queue(to_user, text, about) values (v.user_id, '✅ Номер подтверждён, Telegram подключён к Cheminy. Сюда будут приходить напоминания об оплате и важные сообщения.', v.user_id);
  end if;
end $$;

-- нарушения в тесте → сообщение администратору и менеджеру
create or replace function public.notify_test_strikes() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; l int;
begin
  begin n := (new.detail #>> '{proc,strikes}')::int; l := coalesce((new.detail #>> '{proc,limit}')::int, 3); exception when others then return new; end;
  if n is not null and n >= 2 then
    insert into public.notify_queue(to_role, text) values ('staff', '⚠️ ' || public.bill_nm(new.user_id) || ': тест ' || new.topic_id || ', нарушения ' || n || ' из ' || l ||
      case when n >= l then ' — тест завершён автоматически' else '' end || '. Результат: ' || new.score || ' / ' || new.total || '.');
  end if;
  return new;
end $$;
drop trigger if exists test_results_notify on public.test_results;
create trigger test_results_notify after insert on public.test_results for each row execute function public.notify_test_strikes();

-- доставка каждого сообщения каждому получателю: отправлено ли, прочитано ли (кнопка «✅ Прочитал(а)» в боте)
create table if not exists public.notify_deliveries (
  id bigserial primary key,
  queue_id bigint,
  user_id uuid references public.profiles(id) on delete cascade,
  about uuid,
  chat bigint,
  text text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  error text,
  acked_at timestamptz
);
create index if not exists notify_deliveries_user on public.notify_deliveries (user_id, id desc);
create index if not exists notify_deliveries_about on public.notify_deliveries (about, id desc);
alter table public.notify_deliveries enable row level security;
drop policy if exists notify_deliveries_read on public.notify_deliveries;
create policy notify_deliveries_read on public.notify_deliveries for select to authenticated using (public.bill_staff() or user_id = auth.uid());
alter table public.notify_queue add column if not exists about uuid;

-- бот забирает сообщения (раз в 10 минут); перед этим добавляются напоминания за 5, 3 и 1 день и в день окончания периода —
-- ученику, его родителям (подтверждённая связь) и администратору с менеджером
create or replace function public.bill_remind(p_user uuid, p_text text, p_staff text) returns void
language sql security definer set search_path = public as $$
  insert into public.notify_queue(to_user, text, about) values (p_user, p_text, p_user);
  insert into public.notify_queue(to_user, text, about) select l.parent_id, '👨‍👩‍👧 ' || public.bill_nm(p_user) || ': ' || p_text, p_user from public.parent_links l where l.student_id = p_user and l.status = 'approved';
  insert into public.notify_queue(to_role, text, about) values ('staff', p_staff, p_user);
$$;
-- регистрация, одобрение и перевод в другую группу: сообщения ученику и копия администратору и менеджеру
create or replace function public.notify_profile() returns trigger
language plpgsql security definer set search_path = public as $$
declare nm text; g text;
begin
  if new.role::text <> 'student' then return new; end if;
  nm := coalesce(nullif(trim(coalesce(new.first_name, '') || ' ' || coalesce(new.last_name, '')), ''), new.email);
  if tg_op = 'INSERT' then
    insert into public.notify_queue(to_role, text, about) values ('staff', '🆕 Новая регистрация: ' || nm || '. Ждёт одобрения на сайте.', new.id);
    return new;
  end if;
  select name into g from public.groups where id = new.group_id;
  if old.approved_at is null and new.approved_at is not null then
    insert into public.notify_queue(to_user, text, about) values (new.id, '✅ Ваша регистрация одобрена' || coalesce('. Группа: ' || g, '') || '. Можно заниматься на сайте.', new.id);
    insert into public.notify_queue(to_role, text, about) values ('staff', '✅ ' || nm || ' одобрен(а)' || coalesce(', группа ' || g, '') || coalesce('. Одобрил(а): ' || nullif(public.bill_nm(new.approved_by), ''), '') || '.', new.id);
  elsif old.approved_at is not null and new.group_id is not null and new.group_id is distinct from old.group_id then
    insert into public.notify_queue(to_user, text, about) values (new.id, '👥 Вы переведены в группу ' || coalesce(g, '—') || '.', new.id);
    insert into public.notify_queue(to_role, text, about) values ('staff', '👥 ' || nm || ' переведён(а) в группу ' || coalesce(g, '—') || '.', new.id);
  end if;
  return new;
exception when others then return new;   -- уведомление никогда не мешает регистрации и одобрению
end $$;
drop trigger if exists profiles_notify on public.profiles;
create trigger profiles_notify after insert or update of approved_at, group_id on public.profiles for each row execute function public.notify_profile();

create or replace function public.notify_take(p_limit int default 100) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r record; out jsonb := '[]'::jsonb; q record; d numeric; secs text; info text; head text; nm text;
begin
  -- напоминания по периоду оплаты: за 5, 3 и 1 день и в день окончания (берётся последний период каждого ученика)
  for r in select distinct on (t.user_id) t.* from public.tuition_payments t join public.profiles p on p.id = t.user_id
            where t.deleted_at is null and p.role::text = 'student' and t.ends_at > now() - interval '7 days' order by t.user_id, t.ends_at desc loop
    d := extract(epoch from (r.ends_at - now())) / 86400.0;
    head := null;
    if d <= 0 then if r.warned_end is null then head := '🔒 Период оплаты закончился, доступ закрыт.'; update public.tuition_payments set warned_end = now(), warned_1d = coalesce(warned_1d, now()), warned_3d = coalesce(warned_3d, now()), warned_5d = coalesce(warned_5d, now()) where id = r.id; end if;
    elsif d <= 1 then if r.warned_1d is null then head := '⏰ Остался 1 день.'; update public.tuition_payments set warned_1d = now(), warned_3d = coalesce(warned_3d, now()), warned_5d = coalesce(warned_5d, now()) where id = r.id; end if;
    elsif d <= 3 then if r.warned_3d is null then head := '⏰ Осталось ' || ceil(d)::int || ' дн.'; update public.tuition_payments set warned_3d = now(), warned_5d = coalesce(warned_5d, now()) where id = r.id; end if;
    elsif d <= 5 then if r.warned_5d is null then head := '📅 Осталось ' || ceil(d)::int || ' дн.'; update public.tuition_payments set warned_5d = now() where id = r.id; end if;
    end if;
    if head is null then continue; end if;
    select string_agg(public.bill_secname(x.sec), ', ' order by x.sec) into secs from (select distinct sec from public.subscriptions where tuition_id = r.id and canceled_at is null) x;
    info := ' Оплата ' || to_char(r.paid_on, 'DD.MM.YYYY') || ': ' || public.bill_sum(r.amount) || ', период ' || to_char(r.starts_on, 'DD.MM.YYYY') || ' – ' || public.bill_last(r.ends_at) || '.' ||
            case when secs is null then '' else ' Разделы: ' || secs || '.' end;
    nm := public.bill_nm(r.user_id);
    perform public.bill_remind(r.user_id, head || info || case when d > 0 then ' Чтобы продлить, обратитесь к менеджеру.' else '' end, head || ' ' || nm || '.' || info);
  end loop;
  -- раздаём каждому получателю отдельную доставку; у кого нет Telegram — доставка сразу с ошибкой «бот не запущен»
  for q in select * from public.notify_queue where sent_at is null order by id limit greatest(1, least(coalesce(p_limit, 100), 500)) loop
    insert into public.notify_deliveries(queue_id, user_id, about, chat, text, error, sent_at)
      select q.id, p.id, coalesce(q.about, q.to_user), p.tg_chat_id, q.text,
             case when p.tg_chat_id is null then 'no_telegram' end, case when p.tg_chat_id is null then now() end
        from public.profiles p
       where (q.to_user is not null and p.id = q.to_user)
          or (q.to_role = 'admin' and p.role::text = 'admin') or (q.to_role = 'manager' and p.role::text = 'manager')
          or (q.to_role = 'staff' and p.role::text in ('admin', 'manager'));
    update public.notify_queue set sent_at = now() where id = q.id;
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('d', d.id, 'chat', d.chat, 'text', d.text) order by d.id), '[]'::jsonb) into out
    from public.notify_deliveries d where d.sent_at is null and d.error is null and d.chat is not null and d.created_at > now() - interval '2 days';
  update public.notify_deliveries set sent_at = now() where sent_at is null and error is null and chat is not null;
  delete from public.notify_deliveries where created_at < now() - interval '120 days';
  delete from public.notify_queue where sent_at < now() - interval '30 days';
  return out;
end $$;

-- бот сообщает, что не смог доставить (например, человек не запускал бота или заблокировал его)
create or replace function public.notify_report(p_items jsonb) returns void
language sql security definer set search_path = public as $$
  update public.notify_deliveries d set error = left(x->>'err', 200)
    from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) x where d.id = (x->>'d')::bigint and coalesce(x->>'err', '') <> '' $$;
-- человек нажал «✅ Прочитал(а)» под сообщением
create or replace function public.bot_ack(p_id bigint, p_tg bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.notify_deliveries set acked_at = coalesce(acked_at, now()) where id = p_id and chat = p_tg;
  return found;
end $$;

-- 6б. заметки об ученике (видят только администратор и менеджер)
create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  text text not null check (char_length(text) between 1 and 2000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists student_notes_user on public.student_notes (user_id, created_at desc);
alter table public.student_notes enable row level security;
drop policy if exists student_notes_read on public.student_notes;
create policy student_notes_read on public.student_notes for select to authenticated using (public.bill_staff() and deleted_at is null);
create or replace function public.note_add(p_user uuid, p_text text) returns uuid
language plpgsql security definer set search_path = public as $$
declare i uuid;
begin
  perform public.bill_need_staff();
  if coalesce(trim(p_text), '') = '' then raise exception 'Напишите текст заметки'; end if;
  insert into public.student_notes(user_id, author_id, text) values (p_user, auth.uid(), left(trim(p_text), 2000)) returning id into i;
  return i;
end $$;
create or replace function public.note_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.bill_need_staff();
  update public.student_notes set deleted_at = now() where id = p_id and deleted_at is null and (author_id = auth.uid() or public.bill_role() = 'admin');
  if not found then raise exception 'Удалить можно только свою заметку'; end if;
end $$;

-- 7. права на функции
revoke all on function public.notify_take(int) from public, anon, authenticated;
revoke all on function public.bot_link(text, bigint) from public, anon, authenticated;
revoke all on function public.order_pay(uuid, text, text) from public, anon, authenticated;
grant execute on function public.order_pay(uuid, text, text) to service_role;
grant execute on function public.notify_take(int) to service_role;
revoke all on function public.notify_report(jsonb) from public, anon, authenticated;
revoke all on function public.bot_ack(bigint, bigint) from public, anon, authenticated;
grant execute on function public.notify_report(jsonb), public.bot_ack(bigint, bigint) to service_role;
grant execute on function public.bot_link(text, bigint) to service_role;
grant execute on function public.approve_student(uuid, boolean), public.mgr_set_group(uuid, uuid), public.order_create(uuid, text), public.order_cancel(uuid),
  public.sub_cancel(uuid), public.tuition_add(uuid, date, int, text, text), public.tuition_update(uuid, date, int, text, text), public.tuition_delete(uuid), public.trial_set(uuid, date, text),
  public.set_section_price(int), public.set_manager(text, boolean), public.lock_set(uuid[], text, date, text), public.lock_lift(uuid), public.bill_overview(), public.act_session(text), public.act_push(uuid, jsonb),
  public.act_end(uuid), public.act_event(uuid, text), public.act_get(uuid), public.tg_link_start(), public.phone_confirm(text), public.note_add(uuid, text), public.note_delete(uuid) to authenticated;

notify pgrst, 'reload schema';
