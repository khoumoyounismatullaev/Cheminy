-- Удаление пустой группы администратором (кнопка «Удалить группу» в «Группы»).
-- Запускать после supabase/billing.sql. Группу с учениками удалить нельзя — сначала их нужно убрать из группы.
-- Вместе с группой удаляются: привязка учителей к группе, её пробный доступ, закрытия разделов для неё,
-- чат и экзамены группы (по правилам базы «on delete cascade»).

create or replace function public.group_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare nm text;
begin
  if not public.bill_is_admin() then raise exception 'Удалять группы может только администратор'; end if;
  select name into nm from public.groups where id = p_id;
  if nm is null then raise exception 'Группа не найдена'; end if;
  if exists (select 1 from public.profiles where group_id = p_id and role::text = 'student') then
    raise exception 'В группе есть ученики — сначала уберите их из группы';
  end if;
  if to_regclass('public.teacher_groups') is not null then
    execute 'delete from public.teacher_groups where group_id = $1' using p_id;
  end if;
  delete from public.groups where id = p_id;
  insert into public.billing_log(actor, action, detail) values (auth.uid(), 'group_delete', jsonb_build_object('id', p_id, 'name', nm));
end $$;

revoke all on function public.group_delete(uuid) from public, anon;
grant execute on function public.group_delete(uuid) to authenticated;

notify pgrst, 'reload schema';
