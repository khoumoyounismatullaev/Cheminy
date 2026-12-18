/* Telegram-бот подтверждения телефона. Работает на Netlify сам по себе, ноутбук включать не нужно.
   Telegram вызывает эту функцию (вебхук), когда кто-то пишет боту.
   Переменные окружения в Netlify: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY. Их нельзя класть в код сайта. */
const T = {
  ru: {
    hi: 'Здравствуйте! Нажмите кнопку ниже, чтобы поделиться номером: я проверю, что он ваш.', share: '📱 Поделиться номером',
    bad: 'Ссылка устарела. Вернитесь на сайт и нажмите «Получить код в Telegram» ещё раз.', start: 'Откройте бота по кнопке на сайте, чтобы получить код.',
    own: 'Можно поделиться только своим номером. Нажмите кнопку ниже.', nomatch: 'Этот номер не совпадает с введённым на сайте. Вернитесь на сайт и проверьте номер.',
    code: (c) => 'Ваш код: ' + c + '\nВведите его на сайте. Он действует 5 минут.\n\nПосле подтверждения сюда будут приходить напоминания об оплате и важные сообщения.',
    linked: (n) => 'Готово, ' + n + '! Сюда будут приходить напоминания об оплатах и важные сообщения.\n\n🌐 Сменить язык: /lang',
    langSet: 'Готово: язык — русский. Сообщения будут приходить на русском.',
    cash: { paid: '✅ Подтверждено: разделы открыты', rejected: '❌ Отклонено: разделы не открыты', already_paid: '✅ Уже подтверждено раньше', already_rejected: '❌ Уже отклонено раньше', canceled: 'Заказ отменён менеджером', not_admin: 'Подтверждать наличные может только администратор', err: 'Не получилось, попробуйте на сайте' }, read: '✅ Прочитано', hint: '\n\n🌐 Сменить язык: /lang'
  },
  uz: {
    hi: 'Assalomu alaykum! Raqamni ulashish uchun pastdagi tugmani bosing: uning sizniki ekanini tekshiraman.', share: '📱 Raqamni ulashish',
    bad: 'Havola eskirgan. Saytga qaytib, «Telegramda kod olish» tugmasini yana bosing.', start: 'Kod olish uchun saytdagi tugma orqali botni oching.',
    own: 'Faqat oʻz raqamingizni ulashish mumkin. Pastdagi tugmani bosing.', nomatch: 'Bu raqam saytda kiritilgan raqamga mos kelmadi. Saytga qaytib raqamni tekshiring.',
    code: (c) => 'Kodingiz: ' + c + '\nUni saytga kiriting. Kod 5 daqiqa amal qiladi.\n\nTasdiqlangandan keyin bu yerga toʻlov eslatmalari va muhim xabarlar keladi.',
    linked: (n) => 'Tayyor, ' + n + '! Bu yerga toʻlov eslatmalari va muhim xabarlar keladi.\n\n🌐 Tilni oʻzgartirish: /lang',
    langSet: 'Tayyor: til — oʻzbekcha. Xabarlar oʻzbek tilida keladi.',
    cash: { paid: '✅ Tasdiqlandi: boʻlimlar ochildi', rejected: '❌ Rad etildi: boʻlimlar ochilmadi', already_paid: '✅ Avval tasdiqlangan', already_rejected: '❌ Avval rad etilgan', canceled: 'Buyurtmani menejer bekor qilgan', not_admin: 'Naqd pulni faqat administrator tasdiqlaydi', err: 'Boʻlmadi, saytda urinib koʻring' }, read: '✅ Oʻqildi', hint: '\n\n🌐 Tilni oʻzgartirish: /lang'
  },
  en: {
    hi: 'Hello! Tap the button below to share your number: I will check that it is yours.', share: '📱 Share number',
    bad: 'The link has expired. Go back to the site and tap "Get a code in Telegram" again.', start: 'Open the bot with the button on the site to get a code.',
    own: 'You can only share your own number. Tap the button below.', nomatch: 'This number does not match the one entered on the site. Go back and check the number.',
    code: (c) => 'Your code: ' + c + '\nEnter it on the site. It is valid for 5 minutes.\n\nAfter confirmation, payment reminders and important messages will come here.',
    linked: (n) => 'Done, ' + n + '! Payment reminders and important messages will come here.\n\n🌐 Change language: /lang',
    langSet: 'Done: the language is English. Messages will come in English.',
    cash: { paid: '✅ Confirmed: sections opened', rejected: '❌ Rejected: sections not opened', already_paid: '✅ Already confirmed', already_rejected: '❌ Already rejected', canceled: 'The manager cancelled the order', not_admin: 'Only the administrator can confirm cash', err: 'Failed, please try on the site' }, read: '✅ Read', hint: '\n\n🌐 Change language: /lang'
  }
};
const lang = (u) => { const l = String((u && u.language_code) || '').slice(0, 2); return T[l] ? l : 'ru'; };
/* язык чата: выбранный в боте или на сайте, иначе язык Telegram */
async function chatLang(u) { try { const l = await rpc('bot_get_lang', { p_tg: u.id }); if (T[l]) return l; } catch (e) {} return lang(u); }
const PICK = { text: '🌐 Tilni tanlang / Выберите язык / Choose a language', reply_markup: { inline_keyboard: [[{ text: '🇺🇿 Oʻzbekcha', callback_data: 'lang:uz' }], [{ text: '🇷🇺 Русский', callback_data: 'lang:ru' }], [{ text: '🇬🇧 English', callback_data: 'lang:en' }]] } };

async function tg(method, body) {
  const r = await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/' + method, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}
async function rpc(fn, args) {
  const r = await fetch(process.env.SUPABASE_URL + '/rest/v1/rpc/' + fn, {
    method: 'POST', headers: { 'content-type': 'application/json', apikey: process.env.SUPABASE_SERVICE_KEY, authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_KEY }, body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error('rpc ' + fn + ' ' + r.status);
  return r.json();
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    const q = event.queryStringParameters || {};
    if (q.info === '1') {
      let wi, me; try { wi = await tg('getWebhookInfo', {}); me = await tg('getMe', {}); } catch (e) { wi = { error: e.message }; }
      const r = wi && wi.result ? { url: String(wi.result.url || '').replace(/\?.*$/, wi.result.url && wi.result.url.indexOf('?') > 0 ? '?k=***' : ''), allowed_updates: wi.result.allowed_updates, pending: wi.result.pending_update_count, last_error_date: wi.result.last_error_date && new Date(wi.result.last_error_date * 1000).toISOString(), last_error_message: wi.result.last_error_message } : wi;
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ webhook: r, bot: me && me.result ? { username: me.result.username } : me, now: new Date().toISOString() }) };
    }
    if (q.setup === '1') {
      const sec = String(process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
      const info = { TELEGRAM_BOT_TOKEN: !!process.env.TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET: !!sec, SUPABASE_URL: !!process.env.SUPABASE_URL, SUPABASE_SERVICE_KEY: !!process.env.SUPABASE_SERVICE_KEY };
      if (!info.TELEGRAM_BOT_TOKEN || !sec) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, problem: 'missing variable in Netlify', vars: info }) };
      const host = (event.headers || {}).host || 'cheminy.uz';
      let res; try { res = await tg('setWebhook', { url: 'https://' + host + '/.netlify/functions/telegram-bot?k=' + encodeURIComponent(sec), secret_token: sec, drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] }); } catch (e) { res = { error: e.message }; }
      let cmds; try { cmds = await tg('setMyCommands', { commands: [{ command: 'lang', description: '🌐 Til / Язык / Language' }] }); } catch (e) { cmds = { error: e.message }; }
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ telegram: res, commands: cmds, vars: info }) };
    }
    return { statusCode: 200, body: 'ok' };
  }
  const hdr = String((event.headers || {})['x-telegram-bot-api-secret-token'] || '').trim();
  const want = String(process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  const qk = String(((event.queryStringParameters || {}).k) || '').trim();
  if (!want || (hdr !== want && qk !== want)) {
    console.error('401: secret mismatch; env set=' + !!want + ' envLen=' + want.length + ' headerLen=' + hdr.length + ' queryLen=' + qk.length + ' headers=' + Object.keys(event.headers || {}).join(','));
    return { statusCode: 401, body: 'no' };
  }
  ['TELEGRAM_BOT_TOKEN', 'SUPABASE_URL', 'SUPABASE_SERVICE_KEY'].forEach(k => { if (!process.env[k]) console.error('missing env ' + k); });
  let upd; try { upd = JSON.parse(event.body); } catch (e) { return { statusCode: 200, body: 'ok' }; }
  /* кнопка «✅ Прочитал(а)» под напоминанием */
  const cq = upd.callback_query;
  if (cq && cq.data && /^lang:(ru|uz|en)$/.test(cq.data)) {
    const l = cq.data.slice(5);
    try { await rpc('bot_set_lang', { p_tg: cq.from.id, p_lang: l }); } catch (e) { console.error('lang: ' + e.message); }
    try {
      await tg('answerCallbackQuery', { callback_query_id: cq.id, text: '✅' });
      if (cq.message) await tg('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: T[l].langSet });
    } catch (e) { console.error('lang reply: ' + e.message); }
    return { statusCode: 200, body: 'ok' };
  }
  const cm = cq && cq.data && /^cash:([01]):([0-9a-f-]{36})$/.exec(cq.data);
  if (cm) {
    const lt = T[await chatLang(cq.from)];
    let r = 'err';
    try { r = await rpc('bot_cash_decide', { p_tg: cq.from.id, p_id: cm[2], p_ok: cm[1] === '1' }); } catch (e) { console.error('cash: ' + e.message); }
    const msg = lt.cash[r] || lt.cash.err;
    try {
      await tg('answerCallbackQuery', { callback_query_id: cq.id, text: msg, show_alert: r === 'not_admin' || r === 'err' });
      if (cq.message && r !== 'not_admin' && r !== 'err') await tg('editMessageReplyMarkup', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [[{ text: msg, callback_data: 'noop' }]] } });
    } catch (e) { console.error('cash reply: ' + e.message); }
    return { statusCode: 200, body: 'ok' };
  }
  if (cq && cq.data && cq.data.startsWith('ack:')) {
    let okAck = false; try { okAck = await rpc('bot_ack', { p_id: parseInt(cq.data.slice(4), 10), p_tg: cq.from.id }); } catch (e) { console.error('ack: ' + e.message); }
    try {
      await tg('answerCallbackQuery', { callback_query_id: cq.id, text: okAck ? '✅' : '—' });
      if (okAck && cq.message) { const lt = T[await chatLang(cq.from)]; await tg('editMessageReplyMarkup', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [[{ text: lt.read, callback_data: 'noop' }]] } }); }
    } catch (e) { console.error('ack reply: ' + e.message); }
    return { statusCode: 200, body: 'ok' };
  }
  if (cq) { try { await tg('answerCallbackQuery', { callback_query_id: cq.id }); } catch (e) {} return { statusCode: 200, body: 'ok' }; }
  const m = upd.message; if (!m || !m.from || m.chat.type !== 'private') return { statusCode: 200, body: 'ok' };
  const t = T[await chatLang(m.from)], chat = m.chat.id;
  try {
    if (m.text && /^\/(lang|language|til|til_tanlash|yazyk)\b/i.test(m.text)) { await tg('sendMessage', Object.assign({ chat_id: chat }, PICK)); return { statusCode: 200, body: 'ok' }; }
    if (m.text && m.text.startsWith('/start')) {
      const token = m.text.split(/\s+/)[1];
      if (!token) { await tg('sendMessage', { chat_id: chat, text: t.start + t.hint }); await tg('sendMessage', Object.assign({ chat_id: chat }, PICK)); return { statusCode: 200, body: 'ok' }; }
      /* «L…» — сотрудник (администратор, менеджер) подключает уведомления об оплатах */
      if (token[0] === 'L') {
        const who = await rpc('bot_link', { p_token: token, p_tg: m.from.id });
        await tg('sendMessage', { chat_id: chat, text: who ? t.linked(who) : t.bad });
        return { statusCode: 200, body: 'ok' };
      }
      const phone = await rpc('bot_claim', { p_token: token, p_tg: m.from.id });
      if (!phone) { await tg('sendMessage', { chat_id: chat, text: t.bad }); return { statusCode: 200, body: 'ok' }; }
      await tg('sendMessage', { chat_id: chat, text: t.hi, reply_markup: { keyboard: [[{ text: t.share, request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
    } else if (m.contact) {
      if (m.contact.user_id !== m.from.id) { await tg('sendMessage', { chat_id: chat, text: t.own }); return { statusCode: 200, body: 'ok' }; }
      const code = await rpc('bot_contact', { p_tg: m.from.id, p_phone: '+' + String(m.contact.phone_number).replace(/\D/g, '') });
      await tg('sendMessage', { chat_id: chat, text: code ? t.code(code) : t.nomatch, reply_markup: { remove_keyboard: true } });
    } else {
      await tg('sendMessage', { chat_id: chat, text: t.start + t.hint });
    }
  } catch (e) { console.error('bot error: ' + e.message); }
  return { statusCode: 200, body: 'ok' };
};
