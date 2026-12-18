# Переезд на cheminy.uz

Сайт остаётся на Netlify. Меняется только адрес.

## 1. Netlify
Domain management → Add a domain → `cheminy.uz` → Verify → Add domain.
Netlify сам добавит и `www.cheminy.uz`. Основным (Primary) оставьте `cheminy.uz`.

## 2. sayt.uz (DNS домена)
Личный кабинет → домен cheminy.uz → DNS-записи:

| Тип   | Имя (хост) | Значение               |
|-------|------------|------------------------|
| A     | @          | 75.2.60.5              |
| CNAME | www        | cheminy.netlify.app    |

Старые A/AAAA-записи для `@` и `www` (если есть «заглушка» регистратора) удалите.
Записи расходятся от нескольких минут до 24 часов.

## 3. HTTPS
Когда Netlify увидит записи, в Domain management → HTTPS сертификат выпустится сам
(или нажмите «Verify DNS configuration» → «Provision certificate»).

## 4. Supabase
Authentication → URL Configuration:
- Site URL: `https://cheminy.uz`
- Redirect URLs: добавьте `https://cheminy.uz/**` и `https://www.cheminy.uz/**`
  (старый `https://cheminy.netlify.app/**` пока оставьте).

Без этого письма «сбросить пароль» будут вести на старый адрес.

## 5. Включить переезд
В `index.html` в скрипте переезда записать `NEW_HOME = 'https://cheminy.uz'` и опубликовать.
С этого момента старый адрес сам переносит на новый вместе с входом в аккаунт и ключом устройства
(ученикам не нужно заново входить и просить разрешить устройство).

## 6. Бот
Один раз открыть `https://cheminy.uz/.netlify/functions/telegram-bot?setup=1` — вебхук переедет на новый адрес.
Проверка: `https://cheminy.uz/.netlify/functions/telegram-bot?info=1` (в ответе `url` с cheminy.uz, без `last_error_message`).
