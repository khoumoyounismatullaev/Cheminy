-- Экзамены учителя и журнал. Запускать после supabase_setup.sql.
-- Ключ ответов лежит отдельно (exam_keys) и виден только учителю группы и администратору.
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  title text not null check (char_length(title) between 1 and 120),
  exam_date date not null,
  exam_time text check (exam_time is null or exam_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  minutes int not null default 70 check (minutes between 5 and 300),
  pdf_url text check (pdf_url is null or char_length(pdf_url) <= 500),
  n_closed int not null default 0 check (n_closed between 0 and 100),
  n_open int not null default 0 check (n_open between 0 and 50),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.exam_keys (
  exam_id uuid primary key references public.exams(id) on delete cascade,
  closed jsonb not null default '[]',   -- ["A","B",...]
  open jsonb not null default '[]'      -- [["вариант1","вариант2"],...]
);
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null,
  score int not null, total int not null,
  detail jsonb not null,                -- по пунктам: ответ, верно ли, эталон
  started_at timestamptz not null, finished_at timestamptz not null default now(),
  unique (exam_id, user_id)
);
alter table public.exams enable row level security;
alter table public.exam_keys enable row level security;
alter table public.exam_attempts enable row level security;

create or replace function public.can_manage_group(gid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or public.teacher_sees_group(gid)
$$;
create or replace function public.can_see_group(gid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.can_manage_group(gid)
    or exists (select 1 from public.profiles s where s.id = auth.uid() and s.group_id = gid)
    or exists (select 1 from public.parent_links l join public.profiles s on s.id = l.student_id
               where l.parent_id = auth.uid() and l.status = 'approved' and s.group_id = gid)
$$;

drop policy if exists exams_select on public.exams;
create policy exams_select on public.exams for select to authenticated using (public.can_see_group(group_id));
drop policy if exists exams_write on public.exams;
create policy exams_write on public.exams for all to authenticated
  using (public.can_manage_group(group_id)) with check (public.can_manage_group(group_id));
drop policy if exists keys_all on public.exam_keys;
create policy keys_all on public.exam_keys for all to authenticated
  using (exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)))
  with check (exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)));
-- попытки: персонал группы видит всё; ученик и родитель — только после публикации учителем (до неё видна лишь отметка «сдано», см. exam_status)
drop policy if exists att_select on public.exam_attempts;
create policy att_select on public.exam_attempts for select to authenticated using (
  exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id))
  or (public.can_view_student(user_id) and exists (select 1 from public.exams e where e.id = exam_id and e.published)));

-- кто сдал (без результата): ученик видит свою отметку, пока экзамен не опубликован
create or replace function public.exam_status() returns table(exam_id uuid, user_id uuid, finished_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.exam_id, a.user_id, a.finished_at from public.exam_attempts a
  where public.can_view_student(a.user_id)
$$;
grant execute on function public.exam_status() to authenticated;

-- журнал: только проценты опубликованных экзаменов, виден всей группе
create or replace function public.exam_journal() returns table(exam_id uuid, user_id uuid, pct numeric, name text, avatar text, group_id uuid)
language sql stable security definer set search_path = public as $$
  select a.exam_id, a.user_id, round(a.score * 100.0 / nullif(a.total, 0), 1),
         trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), p.avatar, e.group_id
  from public.exam_attempts a join public.exams e on e.id = a.exam_id join public.profiles p on p.id = a.user_id
  where e.published and public.can_see_group(e.group_id)
$$;
grant execute on function public.exam_journal() to authenticated;

create or replace function public.exam_norm(t text) returns text language sql immutable as $$
  select regexp_replace(replace(replace(lower(coalesce(t, '')), 'ё', 'е'), ',', '.'), '[\s−–—]+', '', 'g')
$$;

-- сдача экзамена: проверка на сервере, ключ ученику не отдаётся
create or replace function public.submit_exam(p_exam uuid, p_answers jsonb, p_started timestamptz)
returns uuid language plpgsql security definer set search_path = public as $$
declare e public.exams; k public.exam_keys; me public.profiles; i int; got text; acc jsonb; ok boolean;
        sc int := 0; tot int := 0; det jsonb := '[]'; id uuid;
begin
  select * into me from public.profiles where id = auth.uid();
  select * into e from public.exams where id = p_exam;
  if not found or me.role <> 'student' or me.group_id is distinct from e.group_id then raise exception 'Нет доступа'; end if;
  if e.published then raise exception 'Экзамен уже закрыт'; end if;
  if exists (select 1 from public.exam_attempts where exam_id = p_exam and user_id = me.id) then raise exception 'Вы уже сдали этот экзамен'; end if;
  select * into k from public.exam_keys where exam_id = p_exam;
  for i in 0 .. e.n_closed - 1 loop
    got := upper(coalesce(p_answers->'c'->>i, '')); ok := got <> '' and got = upper(k.closed->>i);
    tot := tot + 1; if ok then sc := sc + 1; end if;
    det := det || jsonb_build_array(jsonb_build_object('k','c','n',i+1,'given',got,'correct',k.closed->>i,'ok',ok));
  end loop;
  for i in 0 .. e.n_open - 1 loop
    got := public.exam_norm(p_answers->'o'->>i);
    ok := got <> '' and exists (select 1 from jsonb_array_elements_text(k.open->i) a where public.exam_norm(a) = got);
    tot := tot + 1; if ok then sc := sc + 1; end if;
    det := det || jsonb_build_array(jsonb_build_object('k','o','n',i+1,'given',p_answers->'o'->>i,'correct',k.open->i->>0,'ok',ok));
  end loop;
  insert into public.exam_attempts(exam_id, user_id, answers, score, total, detail, started_at)
    values (p_exam, me.id, p_answers, sc, tot, det, coalesce(p_started, now())) returning exam_attempts.id into id;
  return id;
end $$;
grant execute on function public.submit_exam(uuid, jsonb, timestamptz) to authenticated;

-- учитель может засчитать или снять пункт вручную
create or replace function public.set_exam_item(p_attempt uuid, p_index int, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare a public.exam_attempts; e public.exams; d jsonb; sc int;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  select * into e from public.exams where id = a.exam_id;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  d := jsonb_set(a.detail, array[p_index::text, 'ok'], to_jsonb(p_ok));
  select count(*) into sc from jsonb_array_elements(d) x where (x->>'ok')::boolean;
  update public.exam_attempts set detail = d, score = sc where id = p_attempt;
end $$;
grant execute on function public.set_exam_item(uuid, int, boolean) to authenticated;

-- перепроверка по текущему ключу (сбрасывает ручные правки): одной работы или всех работ экзамена
create or replace function public.regrade_exam(p_exam uuid, p_attempt uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare e public.exams; k public.exam_keys; a public.exam_attempts; i int; got text; ok boolean; sc int; det jsonb;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  select * into k from public.exam_keys where exam_id = p_exam;
  for a in select * from public.exam_attempts where exam_id = p_exam and (p_attempt is null or id = p_attempt) loop
    sc := 0; det := '[]';
    for i in 0 .. e.n_closed - 1 loop
      got := upper(coalesce(a.answers->'c'->>i, '')); ok := got <> '' and got = upper(k.closed->>i);
      if ok then sc := sc + 1; end if;
      det := det || jsonb_build_array(jsonb_build_object('k','c','n',i+1,'given',got,'correct',k.closed->>i,'ok',ok));
    end loop;
    for i in 0 .. e.n_open - 1 loop
      got := public.exam_norm(a.answers->'o'->>i);
      ok := got <> '' and exists (select 1 from jsonb_array_elements_text(k.open->i) x where public.exam_norm(x) = got);
      if ok then sc := sc + 1; end if;
      det := det || jsonb_build_array(jsonb_build_object('k','o','n',i+1,'given',a.answers->'o'->>i,'correct',k.open->i->>0,'ok',ok));
    end loop;
    update public.exam_attempts set detail = det, score = sc, total = e.n_closed + e.n_open where id = a.id;
  end loop;
end $$;
grant execute on function public.regrade_exam(uuid, uuid) to authenticated;
