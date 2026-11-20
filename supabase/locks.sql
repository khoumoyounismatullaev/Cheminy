-- Замок на тестах: ученик не может сохранить результат теста по теме, которую не отметил прочитанной.
create or replace function public.require_topic_read() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.profiles p where p.id = new.user_id and p.role = 'student')
     and not exists (select 1 from public.topic_reads r where r.user_id = new.user_id and r.topic_id = new.topic_id and r.read_at is not null) then
    raise exception 'Сначала прочитайте тему %', new.topic_id;
  end if;
  return new;
end $$;
drop trigger if exists test_results_require_read on public.test_results;
create trigger test_results_require_read before insert on public.test_results
  for each row execute function public.require_topic_read();
