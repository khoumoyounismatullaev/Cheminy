/* Переводы примеров к формулам с полным решением (ключ — русская строка) */
(function () {
  var T = {
    'Раздел виден в списке, но доступ к нему пока закрыт.': 'Boʻlim roʻyxatda koʻrinadi, lekin unga kirish hozircha yopiq.',
    'Эта тема видна в списке, но конспект и тест к ней пока закрыты.': 'Bu mavzu roʻyxatda koʻrinadi, lekin uning konspekti va testi hozircha yopiq.',
    'Пока ни у кого нет доступа. Всем, кого приняли, открыты: общая химия — темы 1–5, неорганика — 1–4, органика — 1–3 и педагогическая химия.': 'Hozircha hech kimda kirish yoʻq. Qabul qilinganlarning barchasiga ochiq: umumiy kimyo — 1–5-mavzular, anorganik — 1–4, organik — 1–3 va pedagogik kimyo.',
    'Формулы и таблицы': 'Formulalar va jadvallar',
    'Аккаунт создан. Бесплатные темы уже открыты — выберите раздел. Когда администратор добавит вас в группу, откроются группа, экзамены и журнал.': 'Akkaunt yaratildi. Bepul mavzular allaqachon ochiq — boʻlimni tanlang. Administrator sizni guruhga qoʻshganda guruh, imtihonlar va jurnal ochiladi.',
    'Подтвердите номер телефона и дождитесь одобрения администратора. Бесплатные темы уже открыты.': 'Telefon raqamingizni tasdiqlang va administrator tasdigʻini kuting. Bepul mavzular allaqachon ochiq.',
    'Администратор добавит вас в группу: откроются группа, экзамены и журнал': 'Administrator sizni guruhga qoʻshadi: guruh, imtihonlar va jurnal ochiladi',
    'Выбрать раздел': 'Boʻlimni tanlash',
    'Дано': 'Berilgan',
    'Решение': 'Yechish',
    'Ответ': 'Javob',
    'Показать решение': 'Yechimni koʻrsatish',
    'Скрыть решение': 'Yechimni yashirish',
    'За 20 секунд концентрация вещества уменьшилась с 0,8 моль/л до 0,2 моль/л. Найдите среднюю скорость реакции.': '20 sekund davomida modda konsentratsiyasi 0,8 mol/l dan 0,2 mol/l gacha kamaydi. Reaksiyaning oʻrtacha tezligini toping.',
    'концентрация в начале': 'boshlangʻich konsentratsiya',
    'концентрация в конце': 'oxirgi konsentratsiya',
    'время реакции': 'reaksiya vaqti',
    '20 с': '20 s',
    'моль/л': 'mol/l',
    'моль/(л·с)': 'mol/(l·s)',
    'Находим, на сколько изменилась концентрация: из начальной вычитаем конечную.': 'Konsentratsiya qanchaga oʻzgarganini topamiz: boshlangʻichidan oxirgisini ayiramiz.',
    'Делим изменение концентрации на время — это и есть средняя скорость.': 'Konsentratsiya oʻzgarishini vaqtga boʻlamiz — bu oʻrtacha tezlikdir.'
  };
  var k = Object.keys(T);
  I18N.add('uz', k, k.map(function (x) { return T[x]; }));
})();
