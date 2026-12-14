-- Раздел E «Академическая химия»: чтение и «Проверь себя» (1–2), «Вопрос недели» и статьи учителей с проверкой администратора (3).
-- Статья n хранится как topic_id = 400 + n (401–499).
-- Supabase → SQL Editor → вставить весь текст → Run. Можно запускать повторно.

-- 1. разрешённые номера тем: A 1–63, C 201–299, B 301–399, E 401–499, история 601–1199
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
alter table public.test_results add constraint test_results_topic_ok check (topic_id between 1 and 63 or topic_id between 201 and 299 or topic_id between 301 and 399 or topic_id between 401 and 499 or topic_id between 601 and 1199);
alter table public.topic_reads add constraint topic_reads_topic_ok check (topic_id between 1 and 63 or topic_id between 201 and 299 or topic_id between 301 and 399 or topic_id between 401 and 499 or topic_id between 601 and 1199);

-- 2. замок: нужный раздел + своё устройство. 6–63 — A, 201–299 — C, 301–399 — B, 401–499 — E.
create or replace function public.require_chem_access() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles; sid text := coalesce(auth.jwt() ->> 'session_id', ''); need text;
begin
  need := case when new.topic_id between 6 and 63 then 'A'
               when new.topic_id between 201 and 299 then 'C'
               when new.topic_id between 301 and 399 then 'B'
               when new.topic_id between 401 and 499 then 'E' end;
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

-- 3. «Вопрос недели» (обсуждение) и «Пространство учителей» (статьи учителей с проверкой администратора)
create or replace function public.acad_role() returns text
language sql stable security definer set search_path = public as $$
  select p.role::text from public.profiles p where p.id = auth.uid() $$;
create or replace function public.acad_reader() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.role::text in ('admin', 'teacher') or 'E' = any(coalesce(p.chem_access, '{}'))
                   from public.profiles p where p.id = auth.uid()), false) $$;

create table if not exists public.acad_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author text not null default '',
  blk text not null default 'phys' check (blk in ('phys', 'inorg', 'org', 'anal')),
  title text not null check (char_length(title) between 5 and 200),
  dek text not null default '' check (char_length(dek) <= 600),
  body text not null check (char_length(body) between 50 and 40000),
  sources text not null default '' check (char_length(sources) <= 4000),
  status text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'rejected')),
  review_note text not null default '' check (char_length(review_note) <= 2000),
  reviewed_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.acad_comments (
  id uuid primary key default gen_random_uuid(),
  week int not null check (week between 0 and 100000),
  user_id uuid not null references public.profiles(id) on delete cascade,
  author text not null default '',
  author_role text not null default '',
  body text not null check (char_length(body) between 10 and 2000),
  hidden boolean not null default false,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists acad_comments_week on public.acad_comments(week, created_at);
create index if not exists acad_posts_status on public.acad_posts(status, published_at desc);

-- статьи: автор и его имя — из профиля; публикует и пишет отзыв только администратор
create or replace function public.acad_posts_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := public.acad_role(); nm text;
begin
  if tg_op = 'INSERT' then new.author_id := auth.uid(); end if;
  if tg_op = 'UPDATE' then new.author_id := old.author_id; new.created_at := old.created_at; end if;
  select trim(coalesce(first_name, '') || ' ' || coalesce(last_name, '')) into nm from public.profiles where id = new.author_id;
  new.author := coalesce(nm, '');
  new.updated_at := now();
  if r is distinct from 'admin' then
    if new.status not in ('draft', 'pending') then raise exception 'Публикует статью только администратор'; end if;
    new.review_note := case when tg_op = 'UPDATE' then old.review_note else '' end;
    new.reviewed_by := case when tg_op = 'UPDATE' then old.reviewed_by else null end;
    new.published_at := null;
  else
    if new.status = 'approved' and (tg_op = 'INSERT' or old.status <> 'approved') then new.published_at := now(); new.reviewed_by := auth.uid(); end if;
    if new.status = 'rejected' then new.reviewed_by := auth.uid(); new.published_at := null; end if;
    if new.status in ('draft', 'pending') then new.published_at := null; end if;
  end if;
  return new;
end $$;
drop trigger if exists acad_posts_guard on public.acad_posts;
create trigger acad_posts_guard before insert or update on public.acad_posts for each row execute function public.acad_posts_guard();

-- комментарии: имя и роль — из профиля; ученик пишет со своего устройства и не чаще 5 раз в неделю
create or replace function public.acad_comments_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.profiles; sid text := coalesce(auth.jwt() ->> 'session_id', '');
begin
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id; new.week := old.week; new.body := old.body; new.author := old.author; new.author_role := old.author_role; new.created_at := old.created_at;
    return new;
  end if;
  select * into p from public.profiles where id = auth.uid();
  new.user_id := auth.uid(); new.hidden := false; new.pinned := false; new.created_at := now();
  new.author := trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')); new.author_role := coalesce(p.role::text, '');
  if p.role::text = 'student' and not exists (
       select 1 from public.user_devices d where d.user_id = p.id and sid <> '' and sid = any(d.session_ids)) then
    raise exception 'CHEM_DEVICE: аккаунт привязан к другому устройству';
  end if;
  if (select count(*) from public.acad_comments c where c.user_id = p.id and c.week = new.week) >= 5 then
    raise exception 'Не больше 5 ответов в неделю';
  end if;
  return new;
end $$;
drop trigger if exists acad_comments_guard on public.acad_comments;
create trigger acad_comments_guard before insert or update on public.acad_comments for each row execute function public.acad_comments_guard();

alter table public.acad_posts enable row level security;
alter table public.acad_comments enable row level security;
grant select, insert, update, delete on public.acad_posts, public.acad_comments to authenticated;

drop policy if exists ap_select on public.acad_posts;
create policy ap_select on public.acad_posts for select to authenticated
  using ((status = 'approved' and public.acad_reader()) or author_id = auth.uid() or public.acad_role() = 'admin');
drop policy if exists ap_insert on public.acad_posts;
create policy ap_insert on public.acad_posts for insert to authenticated
  with check (public.acad_role() in ('teacher', 'admin'));
drop policy if exists ap_update_own on public.acad_posts;
create policy ap_update_own on public.acad_posts for update to authenticated
  using (author_id = auth.uid() and status <> 'approved') with check (author_id = auth.uid());
drop policy if exists ap_update_admin on public.acad_posts;
create policy ap_update_admin on public.acad_posts for update to authenticated
  using (public.acad_role() = 'admin') with check (public.acad_role() = 'admin');
drop policy if exists ap_delete on public.acad_posts;
create policy ap_delete on public.acad_posts for delete to authenticated
  using ((author_id = auth.uid() and status <> 'approved') or public.acad_role() = 'admin');

drop policy if exists ac_select on public.acad_comments;
create policy ac_select on public.acad_comments for select to authenticated
  using (public.acad_reader() and (not hidden or user_id = auth.uid() or public.acad_role() in ('teacher', 'admin')));
drop policy if exists ac_insert on public.acad_comments;
create policy ac_insert on public.acad_comments for insert to authenticated
  with check (public.acad_reader());
drop policy if exists ac_update on public.acad_comments;
create policy ac_update on public.acad_comments for update to authenticated
  using (public.acad_role() in ('teacher', 'admin')) with check (public.acad_role() in ('teacher', 'admin'));
drop policy if exists ac_delete on public.acad_comments;
create policy ac_delete on public.acad_comments for delete to authenticated
  using (user_id = auth.uid() or public.acad_role() = 'admin');

notify pgrst, 'reload schema';

