-- Онлайн-наблюдение за ответами во время экзамена: учитель, администратор и родитель видят,
-- что ученик выбирает и пишет. Запускать после exam_live.sql (один раз, в SQL Editor Supabase).

-- текущие ответы ученика (черновик до сдачи): {"c": ["A","",...], "o": ["текст",...]}
alter table public.exam_live add column if not exists answers jsonb not null default '{}'::jsonb;
alter table public.exam_live add column if not exists answers_at timestamptz;

-- ответы приводятся к безопасному виду: буквы A–E для закрытых, до 200 символов для открытых
create or replace function public.exam_clean_answers(e public.exams, p jsonb) returns jsonb
language sql immutable as $$
  select jsonb_build_object(
    'c', coalesce((select jsonb_agg(case when upper(coalesce(p->'c'->>i, '')) in ('A','B','C','D','E') then upper(p->'c'->>i) else '' end order by i)
                   from generate_series(0, e.n_closed - 1) i), '[]'::jsonb),
    'o', coalesce((select jsonb_agg(left(coalesce(p->'o'->>i, ''), 200) order by i)
                   from generate_series(0, e.n_open - 1) i), '[]'::jsonb))
$$;

-- ученик сообщает «я на месте» и (новое) свои текущие ответы
drop function if exists public.exam_ping(uuid, int, int, text, boolean);
create or replace function public.exam_ping(p_exam uuid, p_answered int, p_strikes int, p_state text, p_fs boolean, p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.exams; me public.profiles; l public.exam_live;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam; select * into me from public.profiles where id = auth.uid();
  if not found or me.id is null then raise exception 'Нет доступа'; end if;
  if me.role = 'student' and me.group_id = e.group_id then
    insert into public.exam_live(exam_id, user_id, last_seen, answered, strikes, state, fs, answers, answers_at)
      values (p_exam, me.id, now(), coalesce(p_answered,0), coalesce(p_strikes,0), p_state, coalesce(p_fs,false),
              case when p_answers is null or e.status <> 'live' then '{}'::jsonb else public.exam_clean_answers(e, p_answers) end,
              case when p_answers is null or e.status <> 'live' then null else now() end)
      on conflict (exam_id, user_id) do update set last_seen = now(), answered = excluded.answered, strikes = excluded.strikes, state = excluded.state, fs = excluded.fs,
        answers = case when p_answers is null or e.status <> 'live' then exam_live.answers else excluded.answers end,
        answers_at = case when p_answers is null or e.status <> 'live' then exam_live.answers_at else now() end;
  end if;
  select * into l from public.exam_live where exam_id = p_exam and user_id = me.id;
  return jsonb_build_object('status', e.status, 'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now(),
    'terminated', coalesce(l.terminated, false), 'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id));
end $$;

-- монитор учителя и администратора: то же, что раньше, плюс ответы каждого ученика и ключ (для подсветки верно/неверно)
create or replace function public.exam_live_state(p_exam uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  return jsonb_build_object(
    'exam', to_jsonb(e) || jsonb_build_object('ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now()),
    'key', (select jsonb_build_object('closed', k.closed, 'open', k.open) from public.exam_keys k where k.exam_id = p_exam),
    'rows', coalesce((select jsonb_agg(jsonb_build_object(
        'user_id', p.id, 'name', trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')), 'avatar', p.avatar,
        'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = p.id),
        'done', exists (select 1 from public.exam_attempts t where t.exam_id = p_exam and t.user_id = p.id),
        'online', l.last_seen is not null and l.last_seen > now() - interval '15 seconds', 'seen', l.last_seen,
        'answered', coalesce(l.answered, 0), 'strikes', coalesce(l.strikes, 0), 'fs', coalesce(l.fs, false), 'terminated', coalesce(l.terminated, false),
        'state', coalesce(l.state, ''), 'events', (select count(*) from public.exam_events v where v.exam_id = p_exam and v.user_id = p.id),
        'answers', coalesce((select t.answers from public.exam_attempts t where t.exam_id = p_exam and t.user_id = p.id), l.answers, '{}'::jsonb),
        'answers_at', l.answers_at))
      from public.profiles p left join public.exam_live l on l.exam_id = p_exam and l.user_id = p.id
      where p.role = 'student' and p.group_id = e.group_id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(x order by x.at desc) from (
        select v.id, v.exam_id, v.user_id, v.kind, v.detail, v.strike, v.at, trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')) as name
        from public.exam_events v join public.profiles p on p.id = v.user_id where v.exam_id = p_exam order by v.at desc limit 300) x), '[]'::jsonb));
end $$;

-- наблюдение за одним учеником: родитель (только своего подтверждённого ребёнка), учитель группы, администратор.
-- Ключ ответов сюда не входит: родитель видит только то, что выбрал или написал ребёнок.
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
      'extra_min', e.extra_min, 'lang', e.lang, 'exam_date', e.exam_date, 'started_at', e.started_at,
      'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now()),
    'student', jsonb_build_object('id', s.id, 'name', trim(coalesce(s.first_name,'') || ' ' || coalesce(s.last_name,'')), 'avatar', s.avatar),
    'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = p_user),
    'done', t.id is not null,
    'online', l.last_seen is not null and l.last_seen > now() - interval '15 seconds', 'seen', l.last_seen,
    'answered', coalesce(l.answered, 0), 'strikes', coalesce(l.strikes, 0), 'terminated', coalesce(l.terminated, false),
    'answers', coalesce(t.answers, l.answers, '{}'::jsonb), 'answers_at', l.answers_at);
end $$;

grant execute on function public.exam_ping(uuid, int, int, text, boolean, jsonb), public.exam_live_state(uuid), public.exam_watch(uuid, uuid) to authenticated;
