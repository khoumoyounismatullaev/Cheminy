-- Новый пароль ученику от администратора или учителя (кнопка «Задать новый пароль» в карточке ученика).
-- Supabase → SQL Editor → вставить весь текст → Run.
--
-- Старые пароли не видит никто: Supabase хранит только их хэш (bcrypt). Эта функция не читает пароль,
-- а записывает новый хэш. Администратор может менять пароль любому ученику,
-- учитель — только ученикам своих групп (или всем, если у него «все группы»).

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create or replace function public.staff_set_password(p_user uuid, p_pass text)
returns text language plpgsql security definer set search_path = public, extensions, auth as $$
declare me public.profiles; s public.profiles; n int;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or me.role::text not in ('admin', 'teacher') then raise exception 'PASS_DENY: только администратор или учитель'; end if;
  select * into s from public.profiles where id = p_user;
  if s.id is null or s.role::text <> 'student' then raise exception 'PASS_DENY: это не ученик'; end if;
  if me.role::text = 'teacher' and not (me.teacher_all or (s.group_id is not null and exists (
       select 1 from public.teacher_groups g where g.teacher_id = me.id and g.group_id = s.group_id))) then
    raise exception 'PASS_DENY: ученик не из ваших групп';
  end if;
  if p_pass is null or char_length(p_pass) < 8 or char_length(p_pass) > 72 then raise exception 'PASS_SHORT: от 8 до 72 символов'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_pass, extensions.gen_salt('bf')), updated_at = now()
   where id = p_user;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'PASS_DENY: аккаунт не найден'; end if;
  return 'ok';
end $$;

revoke all on function public.staff_set_password(uuid, text) from public, anon;
grant execute on function public.staff_set_password(uuid, text) to authenticated;

notify pgrst, 'reload schema';
