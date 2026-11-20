-- Исправление входа: политика profiles_teacher_new обращалась к profiles из самой политики
-- (бесконечная рекурсия), из-за чего любой запрос к profiles падал и вход возвращал на главную.
drop policy if exists profiles_teacher_new on public.profiles;
create policy profiles_teacher_new on public.profiles for select to authenticated
  using (role = 'student' and group_id is null and public.my_role() = 'teacher');
