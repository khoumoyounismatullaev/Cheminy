-- Исправление: gen_random_bytes недоступна из public, используем gen_random_uuid
create or replace function public.phone_start(p_phone text) returns jsonb language plpgsql security definer set search_path = public as $$
declare ph text := public.norm_phone(p_phone); tok text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 24);
begin
  if auth.uid() is null then raise exception 'Войдите в аккаунт'; end if;
  if ph is null then raise exception 'Введите номер в формате +998 XX XXX XX XX'; end if;
  if exists (select 1 from public.profiles where phone = ph and phone_verified_at is not null and id <> auth.uid()) then raise exception 'Этот номер уже привязан к другому аккаунту'; end if;
  insert into public.phone_verifications(user_id, phone, token, expires_at) values (auth.uid(), ph, tok, now() + interval '15 minutes')
    on conflict (user_id) do update set phone = excluded.phone, token = excluded.token, tg_id = null, code = null, tries = 0, expires_at = excluded.expires_at;
  return jsonb_build_object('phone', ph, 'token', tok, 'bot', 'cheminy_bot');   -- замените на имя вашего бота
end $$;
grant execute on function public.phone_start(text) to authenticated;
