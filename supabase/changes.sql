-- Запросы на изменение имени, фамилии и почты. Раз в 3 дня. Решает администратор.
create table if not exists public.profile_changes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  old_first text, old_last text, old_email text,
  new_first text not null check (char_length(new_first) between 1 and 60),
  new_last text not null check (char_length(new_last) between 1 and 60),
  new_email text not null check (char_length(new_email) between 5 and 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'done')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.profile_changes enable row level security;
drop policy if exists pc_select on public.profile_changes;
create policy pc_select on public.profile_changes for select to authenticated using (user_id = auth.uid() or public.is_admin());

create or replace function public.request_profile_change(p_first text, p_last text, p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare me public.profiles; last_at timestamptz;
begin
  select * into me from public.profiles where id = auth.uid();
  select max(created_at) into last_at from public.profile_changes where user_id = me.id and status <> 'rejected';
  if last_at is not null and last_at > now() - interval '3 days' then raise exception 'Изменять данные можно раз в 3 дня'; end if;
  if exists (select 1 from public.profile_changes where user_id = me.id and status = 'pending') then raise exception 'Предыдущий запрос ещё не рассмотрен'; end if;
  insert into public.profile_changes(user_id, old_first, old_last, old_email, new_first, new_last, new_email)
    values (me.id, me.first_name, me.last_name, me.email, trim(p_first), trim(p_last), lower(trim(p_email)));
end $$;
grant execute on function public.request_profile_change(text, text, text) to authenticated;

-- решение администратора: имя и фамилия применяются сразу; почта применяется после подтверждения письмом (делает сам человек на сайте)
create or replace function public.decide_profile_change(p_id uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare c public.profile_changes;
begin
  if not public.is_admin() then raise exception 'Нет доступа'; end if;
  select * into c from public.profile_changes where id = p_id and status = 'pending';
  if not found then raise exception 'Запрос не найден'; end if;
  if p_approve then
    update public.profiles set first_name = c.new_first, last_name = c.new_last where id = c.user_id;
    update public.profile_changes set status = case when c.new_email is distinct from c.old_email then 'approved' else 'done' end, decided_at = now() where id = p_id;
  else
    update public.profile_changes set status = 'rejected', decided_at = now() where id = p_id;
  end if;
end $$;
grant execute on function public.decide_profile_change(uuid, boolean) to authenticated;

-- после письма с подтверждением человек закрывает запрос (почта в профиле обновится при входе)
create or replace function public.finish_profile_change(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.profile_changes set status = 'done' where id = p_id and user_id = auth.uid() and status = 'approved';
$$;
grant execute on function public.finish_profile_change(uuid) to authenticated;
