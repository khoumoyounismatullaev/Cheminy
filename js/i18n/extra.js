/* Переводы новых фраз интерфейса (меню на телефоне, связь с администратором в профиле, классический тест). Ключ: русская фраза. */
(function () {
  var T = {
    'Меню': ['Menyu', 'Menu'],
    'Откройте «Профиль», раздел «Связь с администратором»: там можно написать, пожаловаться или предложить идею.': [
      '«Profil»ni oching, «Administrator bilan aloqa» boʻlimi: u yerda yozish, shikoyat qilish yoki gʻoya taklif qilish mumkin.',
      'Open “Profile”, section “Contact the administrator”: there you can write, complain or suggest an idea.'],
    'Переписок пока нет. Напишите учителю из раздела «Группа» или администратору из «Профиля» (раздел «Связь с администратором»).': [
      'Hozircha yozishmalar yoʻq. «Guruh» boʻlimidan oʻqituvchiga yoki «Profil»dan («Administrator bilan aloqa» boʻlimi) administratorga yozing.',
      'No conversations yet. Write to the teacher from the “Group” section or to the administrator from “Profile” (section “Contact the administrator”).'],
    'Вопросы идут по одному, с 1-го до 35-го. Кнопками «Назад» и «Дальше» можно вернуться к любому вопросу и изменить ответ до завершения.': [
      'Savollar birma-bir, 1-dan 35-gacha keladi. «Orqaga» va «Keyingi» tugmalari bilan istalgan savolga qaytib, yakunlagunga qadar javobni oʻzgartirish mumkin.',
      'Questions come one at a time, from 1 to 35. Use “Back” and “Next” to return to any question and change your answer until you finish.'],
    'Завершить тест?': ['Testni yakunlaysizmi?', 'Finish the test?'],
    'К вопросу без ответа': ['Javobsiz savolga oʻtish', 'Go to an unanswered question'],
    'Вернуться к тесту': ['Testga qaytish', 'Back to the test'],
    /* календарь */
    'Выберите день в календаре и запишите цель. Можно указать время и включить таймер обратного отсчёта.': [
      'Kalendarda kunni tanlang va maqsadni yozing. Vaqtni koʻrsatish va teskari hisoblash taymerini yoqish mumkin.',
      'Pick a day in the calendar and write down a goal. You can set a time and turn on a countdown timer.'],
    'Прошлый месяц': ['Oʻtgan oy', 'Previous month'],
    'Следующий месяц': ['Keyingi oy', 'Next month'],
    'Выбрать месяц': ['Oyni tanlash', 'Choose a month'],
    'Ближайшие цели': ['Yaqin maqsadlar', 'Upcoming goals'],
    'Пока нет запланированных целей.': ['Hozircha rejalashtirilgan maqsadlar yoʻq.', 'No goals planned yet.'],
    'Выбранный день': ['Tanlangan kun', 'Selected day'],
    'Этот день уже прошёл. Цель можно записать, но таймер для неё не нужен.': [
      'Bu kun oʻtib ketgan. Maqsadni yozish mumkin, lekin unga taymer kerak emas.',
      'This day has already passed. You can still write a goal, but it needs no timer.'],
    'Цель': ['Maqsad', 'Goal'],
    'Включить таймер обратного отсчёта': ['Teskari hisoblash taymerini yoqish', 'Turn on the countdown timer'],
    'Таймер виден в меню и рядом с целью. Он идёт только для одной цели. Если время не указано, отсчёт идёт до конца дня.': [
      'Taymer menyuda va maqsad yonida koʻrinadi. U faqat bitta maqsad uchun ishlaydi. Vaqt koʻrsatilmasa, hisob kun oxirigacha boradi.',
      'The timer is shown in the menu and next to the goal. It runs for one goal only. If no time is set, it counts down to the end of the day.'],
    'Цель добавлена, таймер включён': ['Maqsad qoʻshildi, taymer yoqildi', 'Goal added, timer on'],
    'выполнено': ['bajarildi', 'done'],
    'время вышло': ['vaqt tugadi', 'time is up'],
    'осталось %s': ['%s qoldi', '%s left'],
    /* родитель */
    '«Химия» — конспекты и тесты по общей химии для учеников лицея. Ученик читает темы и проходит тесты, а вы после подтверждения видите его прогресс и результаты.': [
      '«Kimyo» — litsey oʻquvchilari uchun umumiy kimyodan konspektlar va testlar. Oʻquvchi mavzularni oʻqiydi va testlar topshiradi, siz esa tasdiqlangach uning rivojlanishi va natijalarini koʻrasiz.',
      '“Chemistry” offers notes and tests in general chemistry for lyceum students. The student reads topics and takes tests, and after approval you can see their progress and results.'],
    'Открыть успехи': ['Yutuqlarni ochish', 'Open progress'],
    'Нажмите на карточку ребёнка, чтобы увидеть его темы, тесты, экзамены и календарь. Ниже — о том, как помочь ребёнку учиться.': [
      'Farzandingizning mavzulari, testlari, imtihonlari va kalendarini koʻrish uchun uning kartasini bosing. Quyida — farzandingizga oʻqishda qanday yordam berish haqida.',
      'Tap your child’s card to see their topics, tests, exams and calendar. Below — how to help your child learn.'],
    /* разделы профиля */
    'Аят и толкование Руми': ['Oyat va Rumiy talqini', 'The verse and Rumi’s reading'],
    'Мысль дня об учёбе: Коран и Руми': ['Kun fikri: Qurʼon va Rumiy ilm haqida', 'Thought of the day: the Qur’an and Rumi on learning'],
    'запрос отправлен': ['soʻrov yuborildi', 'request sent'],
    'ждём подтверждения': ['tasdiqlash kutilmoqda', 'waiting for confirmation'],
    'не добавлен': ['qoʻshilmagan', 'not added'],
    'скрыт': ['yashirin', 'hidden'],
    'показывается': ['koʻrsatiladi', 'shown'],
    'играет': ['ijro etilmoqda', 'playing'],
    'на паузе': ['pauzada', 'paused'],
    'ссылка сохранена': ['havola saqlangan', 'link saved'],
    'выключена': ['oʻchirilgan', 'off'],
    'чат, почта, идеи': ['chat, pochta, gʻoyalar', 'chat, email, ideas'],
    /* информация и профиль */
    'О сайте': ['Sayt haqida', 'About the site'],
    'Инструкция по сайту: что есть в каждом разделе и как им пользоваться. Нажмите на вопрос, чтобы увидеть ответ.': [
      'Sayt boʻyicha qoʻllanma: har bir boʻlimda nima bor va undan qanday foydalanish. Javobni koʻrish uchun savolni bosing.',
      'A guide to the site: what each section has and how to use it. Tap a question to see the answer.'],
    'Знание и учёба: Коран и Руми': ['Ilm va oʻqish: Qurʼon va Rumiy', 'Knowledge and learning: the Qur’an and Rumi'],
    'Переводы смысловые. Персидский текст сверен с изданием «Маснави» на ganjoor.net.': [
      'Tarjimalar maʼnoviy. Forscha matn ganjoor.net saytidagi «Masnaviy» nashri bilan solishtirilgan.',
      'Translations give the meaning. The Persian text was checked against the Masnavi edition on ganjoor.net.'],
    /* музыкальный плеер */
    'Показать плеер': ['Pleyerni koʻrsatish', 'Show the player'],
    'Без звука': ['Ovozsiz', 'Mute'],
    'Перетащите, чтобы передвинуть': ['Surish uchun torting', 'Drag to move'],
    'На iPhone и iPad громкость меняется кнопками устройства.': ['iPhone va iPad’da ovoz qurilma tugmalari bilan oʻzgartiriladi.', 'On iPhone and iPad, use the device buttons to change the volume.']
  };
  var keys = Object.keys(T);
  I18N.add('uz', keys, keys.map(function (k) { return T[k][0]; }));
  I18N.add('en', keys, keys.map(function (k) { return T[k][1]; }));
})();
