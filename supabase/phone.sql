-- Телефон ученика: подтверждение кодом из Telegram-бота (или вручную учителем или администратором),
-- права учителя на добавление учеников в группы. Запускать после остальных файлов.

alter table public.profiles
  add column if not exists phone text,
  add column if not exists phone_verified_at timestamptz,
  add column if not exists phone_manual timestamptz,   -- ученик просит ручное подтверждение
  add column if not exists phone_pending text,         -- номер, который ждёт ручного подтверждения
  add column if not exists phone_by uuid;              -- кто подтвердил вручную
create unique index if not exists profiles_phone_uq on public.profiles(phone) where phone_verified_at is not null;

-- номер приводится к виду +998XXXXXXXXX
create or replace function public.norm_phone(p text) returns text language sql immutable as $$
  select case
    when d ~ '^\d{9}$' then '+998' || d
    when d ~ '^998\d{9}$' then '+' || d
    else null end
  from (select regexp_replace(coalesce(p, ''), '[^\d]', '', 'g') as d) x;
$$;

-- поля телефона нельзя менять напрямую: только через функции ниже
create or replace function public.guard_phone_cols() returns trigger language plpgsql as $$
begin
  if (new.phone is distinct from old.phone or new.phone_verified_at is distinct from old.phone_verified_at
      or new.phone_manual is distinct from old.phone_manual or new.phone_pending is distinct from old.phone_pending
      or new.phone_by is distinct from old.phone_by)
     and coalesce(current_setting('cheminy.phone_ok', true), '') <> '1' then
    raise exception 'Телефон меняется только через подтверждение';
  end if;
  return new;
end $$;
drop trigger if exists guard_phone on public.profiles;
create trigger guard_phone before update on public.profiles for each row execute function public.guard_phone_cols();

-- ожидающие подтверждения: ключ из ссылки на бота, потом код
create table if not exists public.phone_verifications (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text not null,
  token text not null unique,
  tg_id bigint,
  code text,
  expires_at timestamptz not null,
  tries int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.phone_verifications enable row level security;   -- политик нет: читают только функции

-- кто может подтверждать вручную и назначать группы
create or replace function public.can_manage_phone() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and (p.role = 'admin'
    or (p.role = 'teacher' and (p.teacher_all or exists (select 1 from public.teacher_groups g where g.teacher_id = p.id)))));
$$;

-- учитель видит новых учеников без группы (только просмотр)
drop policy if exists profiles_teacher_new on public.profiles;
create policy profiles_teacher_new on public.profiles for select to authenticated
  using (role = 'student' and group_id is null and public.my_role() = 'teacher');   -- через security definer, иначе бесконечная рекурсия политик

-- 1. ученик вводит номер и получает ссылку на бота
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

-- 2. бот (только service_role): ссылка открыта, находим номер
create or replace function public.bot_claim(p_token text, p_tg bigint) returns text language plpgsql security definer set search_path = public as $$
declare v public.phone_verifications;
begin
  select * into v from public.phone_verifications where token = p_token and expires_at > now();
  if not found then return null; end if;
  update public.phone_verifications set tg_id = p_tg where user_id = v.user_id;
  return v.phone;
end $$;
-- 3. бот: человек поделился своим номером; если он совпал, выдаём код
create or replace function public.bot_contact(p_tg bigint, p_phone text) returns text language plpgsql security definer set search_path = public as $$
declare v public.phone_verifications; c text;
begin
  select * into v from public.phone_verifications where tg_id = p_tg and expires_at > now() order by created_at desc limit 1;
  if not found or v.phone <> public.norm_phone(p_phone) then return null; end if;
  c := lpad((floor(random() * 1000000))::int::text, 6, '0');
  update public.phone_verifications set code = c, tries = 0, expires_at = now() + interval '5 minutes' where user_id = v.user_id;
  return c;
end $$;
revoke all on function public.bot_claim(text, bigint) from public, anon, authenticated;
revoke all on function public.bot_contact(bigint, text) from public, anon, authenticated;
grant execute on function public.bot_claim(text, bigint) to service_role;
grant execute on function public.bot_contact(bigint, text) to service_role;

-- 4. ученик вводит код с сайта
create or replace function public.phone_confirm(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare v public.phone_verifications;
begin
  select * into v from public.phone_verifications where user_id = auth.uid();
  if not found or v.code is null then raise exception 'Сначала запросите код'; end if;
  if v.expires_at < now() then raise exception 'Код устарел. Запросите новый'; end if;
  if v.tries >= 5 then raise exception 'Слишком много попыток. Запросите новый код'; end if;
  if v.code <> trim(p_code) then update public.phone_verifications set tries = tries + 1 where user_id = v.user_id; raise exception 'Неверный код'; end if;
  perform set_config('cheminy.phone_ok', '1', true);
  update public.profiles set phone = v.phone, phone_verified_at = now(), phone_manual = null, phone_pending = null where id = v.user_id;
  delete from public.phone_verifications where user_id = v.user_id;
end $$;
grant execute on function public.phone_confirm(text) to authenticated;

-- 5. ручное подтверждение: ученик просит, учитель с правами или администратор решает
create or replace function public.phone_manual(p_phone text) returns void language plpgsql security definer set search_path = public as $$
declare ph text := public.norm_phone(p_phone);
begin
  if auth.uid() is null then raise exception 'Войдите в аккаунт'; end if;
  if ph is null then raise exception 'Введите номер в формате +998 XX XXX XX XX'; end if;
  if exists (select 1 from public.profiles where phone = ph and phone_verified_at is not null and id <> auth.uid()) then raise exception 'Этот номер уже привязан к другому аккаунту'; end if;
  perform set_config('cheminy.phone_ok', '1', true);
  update public.profiles set phone_pending = ph, phone_manual = now() where id = auth.uid();
end $$;
grant execute on function public.phone_manual(text) to authenticated;

create or replace function public.phone_approve(p_user uuid, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.can_manage_phone() then raise exception 'Нет доступа'; end if;
  perform set_config('cheminy.phone_ok', '1', true);
  if p_ok then
    update public.profiles set phone = phone_pending, phone_verified_at = now(), phone_by = auth.uid(), phone_manual = null, phone_pending = null where id = p_user and phone_pending is not null;
  else
    update public.profiles set phone_manual = null, phone_pending = null where id = p_user;
  end if;
end $$;
grant execute on function public.phone_approve(uuid, boolean) to authenticated;

-- 6. добавить ученика в группу: администратор в любую, учитель только в свои группы (права даёт администратор)
create or replace function public.assign_group(p_student uuid, p_group uuid) returns void language plpgsql security definer set search_path = public as $$
declare me public.profiles; s public.profiles;
begin
  select * into me from public.profiles where id = auth.uid();
  select * into s from public.profiles where id = p_student and role = 'student';
  if not found then raise exception 'Ученик не найден'; end if;
  if me.role = 'teacher' then
    if not (me.teacher_all or (p_group is not null and exists (select 1 from public.teacher_groups g where g.teacher_id = me.id and g.group_id = p_group))) then raise exception 'У вас нет прав на эту группу. Права даёт администратор.'; end if;
    if s.group_id is not null and not (me.teacher_all or exists (select 1 from public.teacher_groups g where g.teacher_id = me.id and g.group_id = s.group_id)) then raise exception 'У вас нет прав на эту группу. Права даёт администратор.'; end if;
  elsif me.role <> 'admin' then raise exception 'Нет доступа';
  end if;
  update public.profiles set group_id = p_group where id = p_student;
end $$;
grant execute on function public.assign_group(uuid, uuid) to authenticated;
