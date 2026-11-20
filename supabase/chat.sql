-- Раздел «Группа»: участники, статус «Онлайн» и чат группы. Запускать после exams.sql (нужны can_manage_group и can_see_group).
alter table public.profiles add column if not exists hide_online boolean not null default false;

create or replace function public.set_hide_online(p_hide boolean)
returns void language sql security definer set search_path = public as $$
  update public.profiles set hide_online = coalesce(p_hide, false) where id = auth.uid();
$$;
grant execute on function public.set_hide_online(boolean) to authenticated;

-- участник чата: ученик этой группы, её учитель или администратор (родители в чат не допускаются)
create or replace function public.chat_member(gid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.can_manage_group(gid)
    or exists (select 1 from public.profiles s where s.id = auth.uid() and s.role = 'student' and s.group_id = gid)
$$;

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  author text not null, author_role text not null, avatar text,
  text text not null check (char_length(text) between 1 and 500),
  reported boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_g on public.chat_messages (group_id, created_at desc);
create table if not exists public.chat_mutes (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (group_id, user_id)
);
alter table public.chat_messages enable row level security;
alter table public.chat_mutes enable row level security;
drop policy if exists cm_select on public.chat_messages;
create policy cm_select on public.chat_messages for select to authenticated using (public.chat_member(group_id));
drop policy if exists cm_delete on public.chat_messages;
create policy cm_delete on public.chat_messages for delete to authenticated using (user_id = auth.uid() or public.can_manage_group(group_id));
drop policy if exists mu_select on public.chat_mutes;
create policy mu_select on public.chat_mutes for select to authenticated using (public.chat_member(group_id));
drop policy if exists mu_write on public.chat_mutes;
create policy mu_write on public.chat_mutes for all to authenticated using (public.can_manage_group(group_id)) with check (public.can_manage_group(group_id));

-- отправка: имя и роль берутся из аккаунта, ссылки запрещены, отключённый ученик писать не может
create or replace function public.send_message(p_group uuid, p_text text)
returns void language plpgsql security definer set search_path = public as $$
declare me public.profiles; t text := trim(coalesce(p_text, ''));
begin
  select * into me from public.profiles where id = auth.uid();
  if not public.chat_member(p_group) then raise exception 'Нет доступа'; end if;
  if t = '' or char_length(t) > 500 then raise exception 'Сообщение должно быть от 1 до 500 знаков'; end if;
  if t ~* '(https?:|www\.|\w\.(com|ru|uz|org|net)\b)' then raise exception 'Ссылки в чате отправлять нельзя'; end if;
  if exists (select 1 from public.chat_mutes where group_id = p_group and user_id = me.id) then raise exception 'Вам временно нельзя писать в чат'; end if;
  if exists (select 1 from public.chat_messages where user_id = me.id and created_at > now() - interval '2 seconds') then raise exception 'Не так быстро'; end if;
  insert into public.chat_messages(group_id, user_id, author, author_role, avatar, text)
    values (p_group, me.id, trim(coalesce(me.first_name,'') || ' ' || coalesce(me.last_name,'')), me.role, me.avatar, t);
end $$;
grant execute on function public.send_message(uuid, text) to authenticated;

create or replace function public.report_message(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.chat_messages set reported = true
  where id = p_id and public.chat_member(group_id);
$$;
grant execute on function public.report_message(uuid) to authenticated;

-- участники группы: ученики и учителя; статус «Онлайн» скрыт, если человек его отключил
create or replace function public.group_members(p_group uuid)
returns table(id uuid, name text, role text, avatar text, last_seen timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')), p.role, p.avatar,
         case when p.hide_online then null else p.last_seen end
  from public.profiles p
  where public.chat_member(p_group) and (
    (p.role = 'student' and p.group_id = p_group)
    or (p.role = 'teacher' and (p.teacher_all or exists (select 1 from public.teacher_groups tg where tg.teacher_id = p.id and tg.group_id = p_group))))
$$;
grant execute on function public.group_members(uuid) to authenticated;
