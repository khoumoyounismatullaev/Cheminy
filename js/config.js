/*
  Настройки подключения к Supabase.

  Пока здесь пусто, сайт работает в локальном режиме: данные хранятся только в этом браузере,
  настоящие аккаунты для всех пользователей появятся после подключения Supabase.

  Чтобы включить настоящую регистрацию, впиши два значения из Supabase:
  Project Settings -> API -> Project URL и ключ anon (public / publishable).
  Это публичные значения, они не секретные. Секретный ключ service_role сюда вставлять НЕЛЬЗЯ.
*/
window.CHEMINY_CONFIG = {
  SUPABASE_URL: 'https://fjmhsovxothcpryzwimb.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_L0GB5oQKMFlxZh2FFgzEww_AtLke7Pt'
};
