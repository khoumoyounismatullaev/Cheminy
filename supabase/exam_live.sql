-- Экзамены: перекличка, одновременный старт, защита и онлайн-монитор. Запускать после exams.sql.
alter table public.exams add column if not exists lang text not null default 'ru' check (lang in ('uz','ru','en'));
alter table public.exams add column if not exists status text not null default 'draft' check (status in ('draft','scheduled','live','ended'));
alter table public.exams add column if not exists started_at timestamptz;
alter table public.exams add column if not exists extra_min int not null default 0 check (extra_min between 0 and 120);
alter table public.exams add column if not exists att_saved boolean not null default false;
update public.exams set status = 'ended' where published and status = 'draft';

-- кто отсутствует: учитель и админ видят всех, ученик (и родитель) только своих
create table if not exists public.exam_absent (
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (exam_id, user_id)
);
alter table public.exam_absent enable row level security;
drop policy if exists absent_select on public.exam_absent;
create policy absent_select on public.exam_absent for select to authenticated using (
  public.can_view_student(user_id)
  or exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)));

-- журнал событий защиты и онлайн-присутствие
create table if not exists public.exam_events (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (char_length(kind) <= 40),
  detail text check (detail is null or char_length(detail) <= 200),
  strike boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists exam_events_idx on public.exam_events(exam_id, at desc);
create table if not exists public.exam_live (
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_seen timestamptz, answered int not null default 0, strikes int not null default 0,
  state text, fs boolean not null default false, terminated boolean not null default false,
  primary key (exam_id, user_id)
);
alter table public.exam_events enable row level security;
alter table public.exam_live enable row level security;
drop policy if exists ev_select on public.exam_events;
create policy ev_select on public.exam_events for select to authenticated using (
  exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)));
drop policy if exists live_select on public.exam_live;
create policy live_select on public.exam_live for select to authenticated using (
  exists (select 1 from public.exams e where e.id = exam_id and public.can_manage_group(e.group_id)));
-- записывать в эти таблицы можно только через функции ниже

create or replace function public.exam_ends(e public.exams) returns timestamptz
language sql immutable as $$ select e.started_at + make_interval(mins => e.minutes + e.extra_min) $$;

-- автоматически закрывает экзамены, у которых вышло время (+1 минута на отправку)
create or replace function public.exam_tick() returns void
language sql security definer set search_path = public as $$
  update public.exams set status = 'ended' where status = 'live' and now() > public.exam_ends(exams) + interval '1 minute'
$$;

create or replace function public.announce_exam(p_exam uuid) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  if e.status <> 'draft' then raise exception 'Экзамен уже опубликован'; end if;
  delete from public.exam_absent where exam_id = p_exam;
  update public.exams set status = 'scheduled', att_saved = false where id = p_exam;
end $$;

create or replace function public.save_attendance(p_exam uuid, p_absent uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  if e.status not in ('scheduled','live') then raise exception 'Перекличку можно менять до конца экзамена'; end if;
  delete from public.exam_absent where exam_id = p_exam;
  insert into public.exam_absent(exam_id, user_id)
    select p_exam, p.id from public.profiles p where p.role = 'student' and p.group_id = e.group_id and p.id = any(coalesce(p_absent, '{}'));
  update public.exams set att_saved = true where id = p_exam;
end $$;

create or replace function public.start_exam(p_exam uuid) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  if e.status <> 'scheduled' then raise exception 'Экзамен нельзя начать'; end if;
  if not e.att_saved then raise exception 'Сначала сохраните перекличку'; end if;
  delete from public.exam_events where exam_id = p_exam; delete from public.exam_live where exam_id = p_exam;
  update public.exams set status = 'live', started_at = now(), extra_min = 0 where id = p_exam;
end $$;

create or replace function public.end_exam(p_exam uuid) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  if e.status <> 'live' then raise exception 'Экзамен не идёт'; end if;
  update public.exams set status = 'ended' where id = p_exam;
end $$;

create or replace function public.extend_exam(p_exam uuid, p_min int) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  if e.status <> 'live' then raise exception 'Экзамен не идёт'; end if;
  update public.exams set extra_min = least(120, greatest(0, extra_min + coalesce(p_min, 0))) where id = p_exam;
end $$;

create or replace function public.terminate_student(p_exam uuid, p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  insert into public.exam_live(exam_id, user_id, terminated) values (p_exam, p_user, true)
    on conflict (exam_id, user_id) do update set terminated = true;
end $$;

-- ученик сообщает «я на месте»; в ответ получает состояние экзамена и точное время сервера
create or replace function public.exam_ping(p_exam uuid, p_answered int, p_strikes int, p_state text, p_fs boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.exams; me public.profiles; l public.exam_live;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam; select * into me from public.profiles where id = auth.uid();
  if not found or me.id is null then raise exception 'Нет доступа'; end if;
  if me.role = 'student' and me.group_id = e.group_id then
    insert into public.exam_live(exam_id, user_id, last_seen, answered, strikes, state, fs)
      values (p_exam, me.id, now(), coalesce(p_answered,0), coalesce(p_strikes,0), p_state, coalesce(p_fs,false))
      on conflict (exam_id, user_id) do update set last_seen = now(), answered = excluded.answered, strikes = excluded.strikes, state = excluded.state, fs = excluded.fs;
  end if;
  select * into l from public.exam_live where exam_id = p_exam and user_id = me.id;
  return jsonb_build_object('status', e.status, 'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now(),
    'terminated', coalesce(l.terminated, false), 'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id));
end $$;

create or replace function public.exam_event(p_exam uuid, p_kind text, p_detail text, p_strike boolean) returns void
language plpgsql security definer set search_path = public as $$
declare e public.exams; me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid(); select * into e from public.exams where id = p_exam;
  if not found or me.role <> 'student' or me.group_id is distinct from e.group_id or e.status <> 'live' then return; end if;
  insert into public.exam_events(exam_id, user_id, kind, detail, strike) values (p_exam, me.id, left(p_kind, 40), left(p_detail, 200), coalesce(p_strike, false));
end $$;

-- состояние для монитора учителя и администратора
create or replace function public.exam_live_state(p_exam uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.exams;
begin
  perform public.exam_tick();
  select * into e from public.exams where id = p_exam;
  if not found or not public.can_manage_group(e.group_id) then raise exception 'Нет доступа'; end if;
  return jsonb_build_object(
    'exam', to_jsonb(e) || jsonb_build_object('ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now()),
    'rows', coalesce((select jsonb_agg(jsonb_build_object(
        'user_id', p.id, 'name', trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')), 'avatar', p.avatar,
        'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = p.id),
        'done', exists (select 1 from public.exam_attempts t where t.exam_id = p_exam and t.user_id = p.id),
        'online', l.last_seen is not null and l.last_seen > now() - interval '15 seconds', 'seen', l.last_seen,
        'answered', coalesce(l.answered, 0), 'strikes', coalesce(l.strikes, 0), 'fs', coalesce(l.fs, false), 'terminated', coalesce(l.terminated, false),
        'state', coalesce(l.state, ''), 'events', (select count(*) from public.exam_events v where v.exam_id = p_exam and v.user_id = p.id)))
      from public.profiles p left join public.exam_live l on l.exam_id = p_exam and l.user_id = p.id
      where p.role = 'student' and p.group_id = e.group_id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(x order by x.at desc) from (
        select v.id, v.exam_id, v.user_id, v.kind, v.detail, v.strike, v.at, trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')) as name
        from public.exam_events v join public.profiles p on p.id = v.user_id where v.exam_id = p_exam order by v.at desc limit 300) x), '[]'::jsonb));
end $$;

-- сдача: только пока экзамен идёт, не за отсутствующего; отсчёт времени ведёт сервер
create or replace function public.submit_exam(p_exam uuid, p_answers jsonb, p_started timestamptz)
returns uuid language plpgsql security definer set search_path = public as $$
declare e public.exams; k public.exam_keys; me public.profiles; i int; got text; ok boolean;
        sc int := 0; tot int := 0; det jsonb := '[]'; id uuid;
begin
  perform public.exam_tick();
  select * into me from public.profiles where id = auth.uid();
  select * into e from public.exams where id = p_exam;
  if not found or me.role <> 'student' or me.group_id is distinct from e.group_id then raise exception 'Нет доступа'; end if;
  if e.status <> 'live' then raise exception 'Экзамен уже закрыт'; end if;
  if exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id) then raise exception 'Вы отмечены как отсутствующий'; end if;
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
    values (p_exam, me.id, p_answers, sc, tot, det, coalesce(e.started_at, p_started, now())) returning exam_attempts.id into id;
  update public.exam_live set state = 'done' where exam_id = p_exam and user_id = me.id;
  return id;
end $$;

-- журнал: проценты опубликованных экзаменов; отсутствовавшие показываются с 0% и пометкой absent
drop function if exists public.exam_journal();
create or replace function public.exam_journal() returns table(exam_id uuid, user_id uuid, pct numeric, name text, avatar text, group_id uuid, absent boolean)
language sql stable security definer set search_path = public as $$
  select a.exam_id, a.user_id, round(a.score * 100.0 / nullif(a.total, 0), 1),
         trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), p.avatar, e.group_id, false
  from public.exam_attempts a join public.exams e on e.id = a.exam_id join public.profiles p on p.id = a.user_id
  where e.published and public.can_see_group(e.group_id)
  union all
  select x.exam_id, x.user_id, 0::numeric, trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), p.avatar, e.group_id, true
  from public.exam_absent x join public.exams e on e.id = x.exam_id join public.profiles p on p.id = x.user_id
  where e.published and public.can_see_group(e.group_id)
$$;
grant execute on function public.announce_exam(uuid), public.save_attendance(uuid, uuid[]), public.start_exam(uuid), public.end_exam(uuid),
  public.extend_exam(uuid, int), public.terminate_student(uuid, uuid), public.exam_ping(uuid, int, int, text, boolean),
  public.exam_event(uuid, text, text, boolean), public.exam_live_state(uuid), public.exam_journal() to authenticated;

-- ученики и родители не видят черновики экзаменов: только опубликованные учителем
drop policy if exists exams_select on public.exams;
create policy exams_select on public.exams for select to authenticated using (
  public.can_manage_group(group_id) or (public.can_see_group(group_id) and status <> 'draft'));
