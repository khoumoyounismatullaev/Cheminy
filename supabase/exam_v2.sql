-- Экзамены, версия 2: вопросы пишутся прямо на сайте (без PDF), на одном или нескольких языках,
-- у каждого вопроса свои баллы, учитель может исправить проверку и поставить любые баллы.
-- Запускать один раз в SQL Editor Supabase после exams.sql, exam_live.sql и exam_watch.sql.
-- Старые экзамены (с PDF) продолжают работать: для них всё считается как раньше, по 1 баллу.

-- 1. Новые поля экзамена (видны группе, но содержат только тип вопроса, число вариантов и баллы, без текста)
alter table public.exams add column if not exists qmeta jsonb;                 -- [{"t":"c","n":4,"p":1},{"t":"o","p":2},...] по порядку вопросов
alter table public.exams add column if not exists langs text[];                -- {ru,uz}
alter table public.exams add column if not exists shuffle_q boolean not null default false;
alter table public.exams add column if not exists shuffle_o boolean not null default false;

-- 2. Тексты вопросов: отдельная таблица, читать только через функцию ниже
create table if not exists public.exam_questions (
  exam_id uuid primary key references public.exams(id) on delete cascade,
  items jsonb not null default '[]'   -- [{"q":{"ru":"…","uz":"…"},"o":[{"ru":"…","uz":"…"},…]},…]
);
alter table public.exam_questions enable row level security;
drop policy if exists eq_all on public.exam_questions;
create policy eq_all on public.exam_questions for all to authenticated
  using (exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)))
  with check (exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)));

-- ученик получает вопросы только когда экзамен идёт (или уже прошёл) и он не отмечен отсутствующим
create or replace function public.exam_questions_get(p_exam uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.exams; me public.profiles;
begin
  select * into e from public.exams where id = p_exam; select * into me from public.profiles where id = auth.uid();
  if e.id is null or me.id is null then raise exception 'Нет доступа'; end if;
  if not public.can_manage_group(e.group_id) then
    if me.role <> 'student' or me.group_id is distinct from e.group_id or e.status not in ('live', 'ended')
       or exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id) then raise exception 'Нет доступа'; end if;
  end if;
  return coalesce((select items from public.exam_questions where exam_id = p_exam), '[]'::jsonb);
end $$;
grant execute on function public.exam_questions_get(uuid) to authenticated;

-- 3. Баллы могут быть дробными (1,5 из 3)
alter table public.exam_attempts alter column score type numeric using score::numeric;
alter table public.exam_attempts alter column total type numeric using total::numeric;

-- 4. Баллы и номер вопроса по его месту среди закрытых (c) или открытых (o)
create or replace function public.exam_pts(e public.exams, kind text, j int) returns numeric
language sql immutable as $$
  select coalesce((select greatest(0, (x.v->>'p')::numeric) from (
      select v, row_number() over (order by ord) - 1 as rn from jsonb_array_elements(coalesce(e.qmeta, '[]'::jsonb)) with ordinality t(v, ord) where v->>'t' = kind) x
    where x.rn = j), 1)
$$;
create or replace function public.exam_qnum(e public.exams, kind text, j int) returns int
language sql immutable as $$
  select coalesce((select x.ord::int from (
      select ord, row_number() over (order by ord) - 1 as rn from jsonb_array_elements(coalesce(e.qmeta, '[]'::jsonb)) with ordinality t(v, ord) where v->>'t' = kind) x
    where x.rn = j), case when kind = 'c' then j + 1 else e.n_closed + j + 1 end)
$$;

-- 5. Проверка одной работы: {"score":…, "total":…, "detail":[…]}
create or replace function public.exam_grade(e public.exams, k public.exam_keys, p jsonb) returns jsonb
language plpgsql stable set search_path = public as $$
declare i int; got text; ok boolean; pt numeric; sc numeric := 0; tot numeric := 0; det jsonb := '[]';
begin
  for i in 0 .. e.n_closed - 1 loop
    got := upper(coalesce(p->'c'->>i, '')); ok := got <> '' and got = upper(coalesce(k.closed->>i, ''));
    pt := public.exam_pts(e, 'c', i); tot := tot + pt; if ok then sc := sc + pt; end if;
    det := det || jsonb_build_array(jsonb_build_object('k','c','n',i+1,'q',public.exam_qnum(e,'c',i),'given',got,'correct',k.closed->>i,'ok',ok,'p',pt,'got',case when ok then pt else 0 end));
  end loop;
  for i in 0 .. e.n_open - 1 loop
    got := public.exam_norm(p->'o'->>i);
    ok := got <> '' and exists (select 1 from jsonb_array_elements_text(coalesce(k.open->i, '[]'::jsonb)) a where public.exam_norm(a) = got);
    pt := public.exam_pts(e, 'o', i); tot := tot + pt; if ok then sc := sc + pt; end if;
    det := det || jsonb_build_array(jsonb_build_object('k','o','n',i+1,'q',public.exam_qnum(e,'o',i),'given',p->'o'->>i,'correct',k.open->i->>0,'ok',ok,'p',pt,'got',case when ok then pt else 0 end));
  end loop;
  return jsonb_build_object('score', sc, 'total', tot, 'detail', det);
end $$;

create or replace function public.exam_sum(d jsonb) returns numeric language sql immutable as $$
  select coalesce(sum(coalesce((x->>'got')::numeric, case when (x->>'ok')::boolean then 1 else 0 end)), 0) from jsonb_array_elements(d) x
$$;

-- 6. Сдача (в прежней версии переменная id совпадала с колонкой id, и сдача падала с ошибкой «column reference id is ambiguous»)
create or replace function public.submit_exam(p_exam uuid, p_answers jsonb, p_started timestamptz)
returns uuid language plpgsql security definer set search_path = public as $$
declare e public.exams; k public.exam_keys; me public.profiles; g jsonb; v_id uuid;
begin
  perform public.exam_tick();
  select * into me from public.profiles where id = auth.uid();
  select * into e from public.exams where id = p_exam;
  if not found or me.role <> 'student' or me.group_id is distinct from e.group_id then raise exception 'Нет доступа'; end if;
  if e.status <> 'live' then raise exception 'Экзамен уже закрыт'; end if;
  if exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id) then raise exception 'Вы отмечены как отсутствующий'; end if;
  if exists (select 1 from public.exam_attempts where exam_id = p_exam and user_id = me.id) then raise exception 'Вы уже сдали этот экзамен'; end if;
  select * into k from public.exam_keys where exam_id = p_exam;
  g := public.exam_grade(e, k, p_answers);
  insert into public.exam_attempts(exam_id, user_id, answers, score, total, detail, started_at)
    values (p_exam, me.id, p_answers, (g->>'score')::numeric, (g->>'total')::numeric, g->'detail', coalesce(e.started_at, p_started, now())) returning exam_attempts.id into v_id;
  update public.exam_live set state = 'done' where exam_id = p_exam and user_id = me.id;
  return v_id;
end $$;
grant execute on function public.submit_exam(uuid, jsonb, timestamptz) to authenticated;

-- 7. Перепроверка по текущему ключу (сбрасывает ручные правки)
create or replace function public.regrade_exam(p_exam uuid, p_attempt uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare e public.exams; k public.exam_keys; a public.exam_attempts; g jsonb;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  select * into k from public.exam_keys where exam_id = p_exam;
  for a in select * from public.exam_attempts where exam_id = p_exam and (p_attempt is null or id = p_attempt) loop
    g := public.exam_grade(e, k, a.answers);
    update public.exam_attempts set detail = g->'detail', score = (g->>'score')::numeric, total = (g->>'total')::numeric where id = a.id;
  end loop;
end $$;
grant execute on function public.regrade_exam(uuid, uuid) to authenticated;

-- 8. Ручное исправление: засчитать или снять пункт целиком
create or replace function public.set_exam_item(p_attempt uuid, p_index int, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare a public.exam_attempts; e public.exams; d jsonb; pt numeric;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  select * into e from public.exams where id = a.exam_id;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  pt := coalesce((a.detail->p_index->>'p')::numeric, 1);
  d := jsonb_set(jsonb_set(a.detail, array[p_index::text, 'ok'], to_jsonb(p_ok)), array[p_index::text, 'got'], to_jsonb(case when p_ok then pt else 0 end));
  update public.exam_attempts set detail = d, score = public.exam_sum(d) where id = p_attempt;
end $$;
grant execute on function public.set_exam_item(uuid, int, boolean) to authenticated;

-- … или поставить любые баллы от 0 до максимума вопроса
create or replace function public.set_exam_points(p_attempt uuid, p_index int, p_got numeric)
returns void language plpgsql security definer set search_path = public as $$
declare a public.exam_attempts; e public.exams; d jsonb; pt numeric; g numeric;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  select * into e from public.exams where id = a.exam_id;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  pt := coalesce((a.detail->p_index->>'p')::numeric, 1); g := least(pt, greatest(0, coalesce(p_got, 0)));
  d := jsonb_set(jsonb_set(a.detail, array[p_index::text, 'got'], to_jsonb(g)), array[p_index::text, 'ok'], to_jsonb(g > 0));
  update public.exam_attempts set detail = d, score = public.exam_sum(d) where id = p_attempt;
end $$;
grant execute on function public.set_exam_points(uuid, int, numeric) to authenticated;

-- 9. Черновые ответы: буквы A–Z (вариантов может быть больше пяти)
create or replace function public.exam_clean_answers(e public.exams, p jsonb) returns jsonb
language sql immutable as $$
  select jsonb_build_object(
    'c', coalesce((select jsonb_agg(case when upper(coalesce(p->'c'->>i, '')) ~ '^[A-Z]$' then upper(p->'c'->>i) else '' end order by i)
                   from generate_series(0, e.n_closed - 1) i), '[]'::jsonb),
    'o', coalesce((select jsonb_agg(left(coalesce(p->'o'->>i, ''), 200) order by i)
                   from generate_series(0, e.n_open - 1) i), '[]'::jsonb))
$$;

-- 10. «Я на месте»: число нарушений на сервере не уменьшается; на втором нарушении работа помечается завершённой
create or replace function public.exam_ping(p_exam uuid, p_answered int, p_strikes int, p_state text, p_fs boolean, p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.exams; me public.profiles; l public.exam_live;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam; select * into me from public.profiles where id = auth.uid();
  if not found or me.id is null then raise exception 'Нет доступа'; end if;
  if me.role = 'student' and me.group_id = e.group_id then
    insert into public.exam_live(exam_id, user_id, last_seen, answered, strikes, state, fs, answers, answers_at, terminated)
      values (p_exam, me.id, now(), coalesce(p_answered,0), coalesce(p_strikes,0), p_state, coalesce(p_fs,false),
              case when p_answers is null or e.status <> 'live' then '{}'::jsonb else public.exam_clean_answers(e, p_answers) end,
              case when p_answers is null or e.status <> 'live' then null else now() end, coalesce(p_strikes,0) >= 2)
      on conflict (exam_id, user_id) do update set last_seen = now(), answered = excluded.answered,
        strikes = greatest(exam_live.strikes, excluded.strikes), state = excluded.state, fs = excluded.fs,
        terminated = exam_live.terminated or greatest(exam_live.strikes, excluded.strikes) >= 2,
        answers = case when p_answers is null or e.status <> 'live' then exam_live.answers else excluded.answers end,
        answers_at = case when p_answers is null or e.status <> 'live' then exam_live.answers_at else now() end;
  end if;
  select * into l from public.exam_live where exam_id = p_exam and user_id = me.id;
  return jsonb_build_object('status', e.status, 'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now(),
    'terminated', coalesce(l.terminated, false), 'strikes', coalesce(l.strikes, 0),
    'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id));
end $$;
grant execute on function public.exam_ping(uuid, int, int, text, boolean, jsonb) to authenticated;

-- 11. Наблюдение за учеником: добавлены порядок вопросов и баллы (qmeta)
create or replace function public.exam_watch(p_exam uuid, p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.exams; s public.profiles; l public.exam_live; t public.exam_attempts;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam;
  select * into s from public.profiles where id = p_user;
  if e.id is null or s.id is null or s.role <> 'student' or s.group_id is distinct from e.group_id or e.status = 'draft'
     or not (public.can_manage_group(e.group_id) or public.can_view_student(p_user)) then raise exception 'Нет доступа'; end if;
  select * into l from public.exam_live where exam_id = p_exam and user_id = p_user;
  select * into t from public.exam_attempts where exam_id = p_exam and user_id = p_user;
  return jsonb_build_object(
    'exam', jsonb_build_object('id', e.id, 'title', e.title, 'status', e.status, 'n_closed', e.n_closed, 'n_open', e.n_open, 'minutes', e.minutes,
      'extra_min', e.extra_min, 'lang', e.lang, 'langs', e.langs, 'qmeta', e.qmeta, 'exam_date', e.exam_date, 'started_at', e.started_at,
      'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now()),
    'student', jsonb_build_object('id', s.id, 'name', trim(coalesce(s.first_name,'') || ' ' || coalesce(s.last_name,'')), 'avatar', s.avatar),
    'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = p_user),
    'done', t.id is not null,
    'online', l.last_seen is not null and l.last_seen > now() - interval '15 seconds', 'seen', l.last_seen,
    'answered', coalesce(l.answered, 0), 'strikes', coalesce(l.strikes, 0), 'terminated', coalesce(l.terminated, false),
    'answers', coalesce(t.answers, l.answers, '{}'::jsonb), 'answers_at', l.answers_at);
end $$;
grant execute on function public.exam_watch(uuid, uuid) to authenticated;
