/* Переводы на узбекский: раздел D, закрытие разделов в «Доступ к материалам». Ключ — русская строка, значение — перевод. */
(function () {
  var T = {
"Неверное кодовое слово": "Kod soʻz notoʻgʻri",
"Сначала запустите в Supabase файл supabase/lock_purge.sql.": "Avval Supabase’da supabase/lock_purge.sql faylini ishga tushiring.",
"Сначала запустите в Supabase обновлённый файл supabase/billing.sql.": "Avval Supabase’da yangilangan supabase/billing.sql faylini ishga tushiring.",
"Закрыто администратором": "Administrator yopgan",
"Открыть сейчас": "Hozir ochish",
"все ученики": "barcha oʻquvchilar",
"закрыто, пока вы не откроете": "siz ochmaguningizcha yopiq",
"Открыть закрытые": "Yopilganlarni ochish",
"Группам": "Guruhlarga",
"Отдельным ученикам": "Alohida oʻquvchilarga",
"Ученик: имя или почта": "Oʻquvchi: ismi yoki pochtasi",
"начните вводить…": "yoza boshlang…",
"Срок не выбран": "Muddat tanlanmagan",
"Кому:": "Kimga:",
"Разделы:": "Boʻlimlar:",
"учеников:": "oʻquvchilar:",
"Закрывается полностью, без срока.": "Butunlay, muddatsiz yopiladi.",
"Доступ к этим разделам будет убран, оплаченные подписки на них отменятся.": "Bu boʻlimlarga kirish olib tashlanadi, ular uchun toʻlangan obunalar bekor qilinadi.",
"Прочитанные темы и результаты тестов по этим разделам удалятся навсегда — вернуть их нельзя.": "Bu boʻlimlar boʻyicha oʻqilgan mavzular va test natijalari butunlay oʻchiriladi — ularni qaytarib boʻlmaydi.",
"Если нужно закрыть только на время, нажмите «Отмена» и выберите дату — тогда всё сохранится.": "Agar faqat vaqtincha yopish kerak boʻlsa, «Bekor qilish»ni bosing va sanani tanlang — shunda hammasi saqlanib qoladi.",
"Я прочитал(а) и уверен(а), что хочу закрыть": "Oʻqidim va yopishni xohlashimga ishonchim komil",
"Кодовое слово": "Kod soʻz",
"Закрыть и удалить данные": "Yopish va maʼlumotlarni oʻchirish",
"Добавьте учеников, которым закрыть разделы.": "Boʻlimlarni yopish kerak boʻlgan oʻquvchilarni qoʻshing.",
"Дата уже прошла — выберите сегодняшнюю или позже.": "Bu sana oʻtib ketgan — bugungi yoki keyingi sanani tanlang.",
"пока вы не откроете": "siz ochmaguningizcha",
"Введите имя или почту ученика.": "Oʻquvchining ismi yoki pochtasini kiriting.",
"Найдено несколько учеников — выберите из списка подсказок.": "Bir nechta oʻquvchi topildi — taklif qilingan roʻyxatdan tanlang.",
"вся группа": "butun guruh",
"Открыть раздел сейчас, не дожидаясь даты?": "Boʻlimni sanani kutmasdan hozir ochasizmi?",
"Откроется для:": "Kimga ochiladi:",
"Впишите кодовое слово.": "Kod soʻzni yozing.",
"Доступ закрыт, данные удалены. Учеников:": "Kirish yopildi, maʼlumotlar oʻchirildi. Oʻquvchilar:",
"Открыть доступ": "Kirishni ochish"
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x]; }));
})();
