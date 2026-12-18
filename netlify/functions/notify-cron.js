/* Раз в 10 минут: забирает из базы сообщения (напоминания об оплате, оплаты, нарушения в тестах) и отправляет их в Telegram.
   Под каждым сообщением кнопка «✅ Прочитал(а)»: так видно, что человек его увидел. Если доставить нельзя (человек не запускал бота
   или заблокировал его), это записывается, и администратор с менеджером видят «не доставлено».
   Переменные окружения те же, что у telegram-bot: TELEGRAM_BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_KEY. Нужен supabase/billing.sql. */
/* кнопки под сообщением: «Прочитал(а)» или, для наличных, «Получил(а) / Не получил(а)» (только администратору) */
function keyboard(m) {
  if (m.kind === 'cash' && m.ref) {
    const L = { ru: ['✅ Получил(а) деньги', '❌ Не получил(а)'], uz: ['✅ Pulni oldim', '❌ Olmadim'], en: ['✅ Money received', '❌ Not received'] }[m.l] || ['✅ Получил(а) деньги', '❌ Не получил(а)'];
    return [[{ text: L[0], callback_data: 'cash:1:' + m.ref }], [{ text: L[1], callback_data: 'cash:0:' + m.ref }]];
  }
  return [[{ text: ({ uz: '✅ Oʻqidim', en: '✅ I have read it' })[m.l] || '✅ Прочитал(а)', callback_data: 'ack:' + m.d }]];
}
const SB = (fn, args) => fetch(process.env.SUPABASE_URL + '/rest/v1/rpc/' + fn, {
  method: 'POST', headers: { 'content-type': 'application/json', apikey: process.env.SUPABASE_SERVICE_KEY, authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_KEY }, body: JSON.stringify(args)
});
async function send(m) {
  const r = await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: m.chat, text: m.text, disable_web_page_preview: true, reply_markup: { inline_keyboard: keyboard(m) } })
  });
  if (r.ok) return null;
  let j = {}; try { j = await r.json(); } catch (e) {}
  return String(j.description || ('HTTP ' + r.status)).slice(0, 200);
}
exports.handler = async () => {
  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) { console.error('notify-cron: missing env'); return { statusCode: 200, body: 'no env' }; }
  let list = [];
  try {
    const r = await SB('notify_take', { p_limit: 100 });
    if (!r.ok) { console.error('notify_take ' + r.status + ' ' + (await r.text()).slice(0, 200)); return { statusCode: 200, body: 'rpc error' }; }
    list = await r.json();
  } catch (e) { console.error('notify-cron: ' + e.message); return { statusCode: 200, body: 'error' }; }
  const bad = []; let sent = 0;
  for (const m of list || []) {
    let err = null; try { err = await send(m); } catch (e) { err = e.message; }
    if (err) bad.push({ d: m.d, err: err }); else sent++;
    await new Promise(res => setTimeout(res, 40));
  }
  if (bad.length) { try { await SB('notify_report', { p_items: bad }); } catch (e) { console.error('notify_report: ' + e.message); } }
  return { statusCode: 200, body: 'sent ' + sent + ', failed ' + bad.length };
};
