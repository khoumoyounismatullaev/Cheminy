-- Строгий режим: экзамены и тесты без интернета.
-- Запустить один раз в Supabase → SQL Editor (после exam_live.sql, exam_v2.sql и tests.sql). Повторный запуск безопасен.

-- 1. Экзамен без интернета: флаг у экзамена
alter table public.exams add column if not exists offline boolean not null default false;

-- 2. Офлайн-экзамену сервер даёт 10 минут после окончания, чтобы ученики включили интернет и отправили ответы
--    (обычному экзамену — 1 минута, как раньше). Новые ответы после окончания времени сайт не принимает: таймер ведёт сервер.
create or replace function public.exam_tick() returns void
language sql security definer set search_path = public as $$
  update public.exams set status = 'ended'
  where status = 'live' and now() > public.exam_ends(exams) + case when offline then interval '10 minutes' else interval '1 minute' end
$$;

-- 3. Тесты без интернета: настройка администратора (по умолчанию включено)
insert into public.settings (key, value) values ('test_offline', 'true') on conflict do nothing;
create or replace function public.set_test_offline(p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Только администратор'; end if;
  insert into public.settings (key, value) values ('test_offline', to_jsonb(coalesce(p_on, true)))
    on conflict (key) do update set value = excluded.value;
end $$;
grant execute on function public.set_test_offline(boolean) to authenticated;

-- Экзамен: 1-е и 2-е нарушение — предупреждения, на 3-м работа завершается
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
              case when p_answers is null or e.status <> 'live' then null else now() end, coalesce(p_strikes,0) >= 3)
      on conflict (exam_id, user_id) do update set last_seen = now(), answered = excluded.answered,
        strikes = greatest(exam_live.strikes, excluded.strikes), state = excluded.state, fs = excluded.fs,
        terminated = exam_live.terminated or greatest(exam_live.strikes, excluded.strikes) >= 3,
        answers = case when p_answers is null or e.status <> 'live' then exam_live.answers else excluded.answers end,
        answers_at = case when p_answers is null or e.status <> 'live' then exam_live.answers_at else now() end;
  end if;
  select * into l from public.exam_live where exam_id = p_exam and user_id = me.id;
  return jsonb_build_object('status', e.status, 'ends_at', case when e.started_at is null then null else public.exam_ends(e) end, 'now', now(),
    'terminated', coalesce(l.terminated, false), 'strikes', coalesce(l.strikes, 0),
    'absent', exists (select 1 from public.exam_absent a where a.exam_id = p_exam and a.user_id = me.id));
end $$;
grant execute on function public.exam_ping(uuid, int, int, text, boolean, jsonb) to authenticated;

notify pgrst, 'reload schema';
