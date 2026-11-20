-- Аватар профиля: колонка и безопасная функция (пользователь меняет только свой аватар).
alter table public.profiles add column if not exists avatar text;

create or replace function public.set_avatar(p_avatar text)
returns void language sql security definer set search_path = public as $$
  update public.profiles set avatar = p_avatar
  where id = auth.uid() and p_avatar ~ '^[a-z0-9_]{1,30}$';
$$;
grant execute on function public.set_avatar(text) to authenticated;
