-- Личные сообщения: ученик–учитель и любой человек–администратор. Запускать после chat.sql.
-- Видят переписку только её участники и администратор.
create table if not exists public.dm_threads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('admin', 'teacher')),
  user_id uuid not null references public.profiles(id) on delete cascade,   -- ученик (или тот, кто пишет администратору)
  peer_id uuid references public.profiles(id) on delete cascade,            -- учитель; для чата с администратором пусто
  last_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check ((kind = 'admin' and peer_id is null) or (kind = 'teacher' and peer_id is not null))
);
create unique index if not exists dm_threads_uq on public.dm_threads (kind, user_id, coalesce(peer_id, '00000000-0000-0000-0000-000000000000'::uuid));
create table if not exists public.dm_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.dm_threads(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  author text not null, author_role text not null,
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists dm_messages_t on public.dm_messages (thread_id, created_at);
alter table public.dm_threads enable row level security;
alter table public.dm_messages enable row level security;

create or replace function public.dm_member(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.dm_threads t where t.id = tid and (t.user_id = auth.uid() or t.peer_id = auth.uid()))
$$;
drop policy if exists dmt_select on public.dm_threads;
create policy dmt_select on public.dm_threads for select to authenticated using (public.dm_member(id));
drop policy if exists dmm_select on public.dm_messages;
create policy dmm_select on public.dm_messages for select to authenticated using (public.dm_member(thread_id));
drop policy if exists dmm_delete on public.dm_messages;
create policy dmm_delete on public.dm_messages for delete to authenticated using (sender_id = auth.uid() or public.is_admin());

-- открыть (или создать) переписку.
--  p_kind = 'admin': обычный человек открывает свою переписку с администратором (p_other пусто); администратор открывает переписку с человеком p_other.
--  p_kind = 'teacher': ученик открывает переписку со своим учителем p_other; учитель — с учеником p_other.
create or replace function public.dm_open(p_kind text, p_other uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare me public.profiles; o public.profiles; tid uuid; uid uuid; pid uuid;
begin
  select * into me from public.profiles where id = auth.uid();
  if p_kind = 'admin' then
    if me.role = 'admin' then uid := p_other; else uid := me.id; end if;
    if uid is null then raise exception 'Не указан собеседник'; end if;
    pid := null;
  elsif p_kind = 'teacher' then
    select * into o from public.profiles where id = p_other;
    if not found then raise exception 'Собеседник не найден'; end if;
    if me.role = 'student' and o.role = 'teacher' and (o.teacher_all or exists (select 1 from public.teacher_groups g where g.teacher_id = o.id and g.group_id = me.group_id)) then uid := me.id; pid := o.id;
    elsif me.role = 'teacher' and o.role = 'student' and public.teacher_sees_group(o.group_id) then uid := o.id; pid := me.id;
    else raise exception 'Нет доступа'; end if;
  else raise exception 'Неверный вид переписки'; end if;
  select id into tid from public.dm_threads where kind = p_kind and user_id = uid and peer_id is not distinct from pid;
  if tid is null then insert into public.dm_threads(kind, user_id, peer_id) values (p_kind, uid, pid) returning id into tid; end if;
  return tid;
end $$;
grant execute on function public.dm_open(text, uuid) to authenticated;

create or replace function public.dm_send(p_thread uuid, p_text text)
returns void language plpgsql security definer set search_path = public as $$
declare me public.profiles; t text := trim(coalesce(p_text, ''));
begin
  select * into me from public.profiles where id = auth.uid();
  if not public.dm_member(p_thread) then raise exception 'Нет доступа'; end if;
  if t = '' or char_length(t) > 1000 then raise exception 'Сообщение должно быть от 1 до 1000 знаков'; end if;
  if t ~* '(https?:|www\.|\w\.(com|ru|uz|org|net)\b)' and me.role <> 'admin' then raise exception 'Ссылки отправлять нельзя'; end if;
  if exists (select 1 from public.dm_messages where sender_id = me.id and created_at > now() - interval '1 second') then raise exception 'Не так быстро'; end if;
  insert into public.dm_messages(thread_id, sender_id, author, author_role, text)
    values (p_thread, me.id, trim(coalesce(me.first_name,'') || ' ' || coalesce(me.last_name,'')), me.role, t);
  update public.dm_threads set last_at = now() where id = p_thread;
end $$;
grant execute on function public.dm_send(uuid, text) to authenticated;

-- список переписок с именами и последним сообщением
create or replace function public.dm_threads_list()
returns table(id uuid, kind text, user_id uuid, peer_id uuid, user_name text, peer_name text, last_at timestamptz, last_text text, last_sender uuid)
language sql stable security definer set search_path = public as $$
  select t.id, t.kind, t.user_id, t.peer_id,
         trim(coalesce(u.first_name,'') || ' ' || coalesce(u.last_name,'')),
         trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')),
         t.last_at, m.text, m.sender_id
  from public.dm_threads t
  join public.profiles u on u.id = t.user_id
  left join public.profiles p on p.id = t.peer_id
  left join lateral (select text, sender_id from public.dm_messages x where x.thread_id = t.id order by created_at desc limit 1) m on true
  where public.dm_member(t.id)
  order by t.last_at desc
$$;
grant execute on function public.dm_threads_list() to authenticated;
