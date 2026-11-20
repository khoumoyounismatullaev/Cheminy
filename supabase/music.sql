-- Музыка в профиле: ссылка YouTube хранится только у владельца профиля.
alter table public.profiles add column if not exists music_url text;

create or replace function public.set_music(p_url text)
returns void language sql security definer set search_path = public as $$
  update public.profiles set music_url = nullif(left(trim(p_url), 300), '')
  where id = auth.uid();
$$;
grant execute on function public.set_music(text) to authenticated;

-- Администратор может убрать неподходящую ссылку любого участника.
create or replace function public.admin_clear_music(p_user uuid)
returns void language sql security definer set search_path = public as $$
  update public.profiles set music_url = null
  where id = p_user and exists (select 1 from public.profiles a where a.id = auth.uid() and a.role = 'admin');
$$;
grant execute on function public.admin_clear_music(uuid) to authenticated;
