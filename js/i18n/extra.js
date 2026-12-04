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
    /* музыкальный плеер */
    'Показать плеер': ['Pleyerni koʻrsatish', 'Show the player'],
    'Открытые вопросы стоят по-разному: 31-й 3 балла, 32-й 3 балла, 33-й 4 балла, 34-й 5 баллов, 35-й 5 баллов. В них несколько пунктов: полный балл за все верные пункты, за часть пунктов часть балла.': [
      'Ochiq savollar har xil baholanadi: 31-savol 3 ball, 32-savol 3 ball, 33-savol 4 ball, 34-savol 5 ball, 35-savol 5 ball. Ularda bir nechta band bor: hamma band toʻgʻri boʻlsa toʻliq ball, bir qismi toʻgʻri boʻlsa ballning bir qismi beriladi.',
      'Open questions are worth different points: question 31 gives 3 points, 32 gives 3, 33 gives 4, 34 gives 5 and 35 gives 5. Each has several parts: all parts correct give the full points, some parts give part of them.'],
    'Вопросы, на которые вы не ответили, не показываются в разборе:': ['Siz javob bermagan savollar tahlilda koʻrsatilmaydi:', 'Questions you did not answer are not shown in the review:'],
    'Вопросы, на которые ученик не ответил, не показываются в разборе:': ['Oʻquvchi javob bermagan savollar tahlilda koʻrsatilmaydi:', 'Questions the student did not answer are not shown in the review:'],
    /* онлайн-наблюдение за ответами на экзамене */
    'Ответы сохраняются на этом устройстве. По окончании времени экзамен сдаётся сам. Выходить из полного экрана и переключаться нельзя. Учитель, администратор и ваши родители видят ваши ответы в реальном времени.': [
      'Javoblar shu qurilmada saqlanadi. Vaqt tugagach, imtihon oʻzi topshiriladi. Toʻliq ekrandan chiqish va boshqa oynaga oʻtish mumkin emas. Oʻqituvchi, administrator va ota-onangiz javoblaringizni real vaqtda koʻradi.',
      'Answers are saved on this device. When time runs out, the exam is submitted automatically. Leaving full screen or switching away is not allowed. The teacher, the administrator and your parents see your answers in real time.'],
    'Ответы учеников в реальном времени': ['Oʻquvchilar javoblari real vaqtda', 'Students’ answers in real time'],
    'Зелёный — верно, красный — неверно по ключу. Нажмите на имя, чтобы открыть ответы ученика.': ['Yashil — kalit boʻyicha toʻgʻri, qizil — notoʻgʻri. Oʻquvchi javoblarini ochish uchun ismini bosing.', 'Green is correct, red is wrong according to the key. Click a name to open that student’s answers.'],
    'Сдал(а) экзамен': ['Imtihonni topshirdi', 'Submitted the exam'],
    'Работа завершена учителем': ['Ish oʻqituvchi tomonidan yakunlandi', 'Ended by the teacher'],
    'Пишет сейчас': ['Hozir yozmoqda', 'Writing now'],
    'Не в сети': ['Tarmoqda emas', 'Offline'],
    'Наблюдение за экзаменом': ['Imtihonni kuzatish', 'Watching the exam'],
    'Ответы на экзамене': ['Imtihondagi javoblar', 'Exam answers'],
    'Вы видите ответы ребёнка в реальном времени: страница обновляется сама. Верные ответы и баллы будут видны после того, как учитель опубликует результаты.': [
      'Farzandingiz javoblarini real vaqtda koʻryapsiz: sahifa oʻzi yangilanadi. Toʻgʻri javoblar va ballar oʻqituvchi natijalarni eʼlon qilgandan keyin koʻrinadi.',
      'You see your child’s answers in real time: the page updates by itself. Correct answers and points will be visible after the teacher publishes the results.'],
    'пока нет ответа': ['hozircha javob yoʻq', 'no answer yet'],
    'Последнее изменение ответов:': ['Javoblar oxirgi marta oʻzgargan:', 'Answers last changed:'],
    'Следить за ответами': ['Javoblarni kuzatish', 'Watch answers'],
    'ответы видны в реальном времени': ['javoblar real vaqtda koʻrinadi', 'answers are visible in real time'],
    'Нажмите ▶, чтобы включить': ['Yoqish uchun ▶ ni bosing', 'Tap ▶ to start'],
    'Тема оформления': ['Mavzu (koʻrinish)', 'Theme'],
    'Светлая': ['Yorugʻ', 'Light'],
    'Тёмная': ['Qorongʻi', 'Dark'],
    'Как на устройстве': ['Qurilmadagidek', 'As on device'],
    '«Как на устройстве» — тема меняется вместе с настройкой телефона или компьютера. Выбор сохраняется на этом устройстве.': ['«Qurilmadagidek» — mavzu telefon yoki kompyuter sozlamasi bilan birga oʻzgaradi. Tanlov shu qurilmada saqlanadi.', '“As on device” follows your phone or computer setting. The choice is saved on this device.'],
    'Всего за тест': ['Test boʻyicha jami', 'The test is worth'],
    '80 баллов': ['80 ball', '80 points'],
    '35 вопросов: 10 лёгких (по 1 баллу), 10 средних (по 2), 10 сложных (по 3) и 5 открытых (31-й 3 балла, 32-й 3, 33-й 4, 34-й 5, 35-й 5). Всего 80 баллов.': [
      '35 savol: 10 oson (1 balldan), 10 oʻrtacha (2 balldan), 10 qiyin (3 balldan) va 5 ochiq (31-savol 3 ball, 32-savol 3, 33-savol 4, 34-savol 5, 35-savol 5). Jami 80 ball.',
      '35 questions: 10 easy (1 point each), 10 medium (2 each), 10 hard (3 each) and 5 open (question 31 gives 3 points, 32 gives 3, 33 gives 4, 34 gives 5, 35 gives 5). 80 points in total.'],
    'Без звука': ['Ovozsiz', 'Mute'],
    'Перетащите, чтобы передвинуть': ['Surish uchun torting', 'Drag to move'],
    'На iPhone и iPad громкость меняется кнопками устройства.': ['iPhone va iPad’da ovoz qurilma tugmalari bilan oʻzgartiriladi.', 'On iPhone and iPad, use the device buttons to change the volume.']
  };
  var keys = Object.keys(T);
  I18N.add('uz', keys, keys.map(function (k) { return T[k][0]; }));
  I18N.add('en', keys, keys.map(function (k) { return T[k][1]; }));
})();

/* Переводы для новых пунктов списка тем и сворачиваемых рисунков (декабрь 2026). Ключ: русская фраза. */
(function () {
  var T = {
    'Показать рисунок': ['Rasmni koʻrsatish', 'Show picture'],
    'Скрыть рисунок': ['Rasmni yashirish', 'Hide picture'],
    'Показать все рисунки': ['Barcha rasmlarni koʻrsatish', 'Show all pictures'],
    'Скрыть все рисунки': ['Barcha rasmlarni yashirish', 'Hide all pictures'],
    'Готово: ': ['Tayyor: ', 'Ready: '],
    'готовится': ['tayyorlanmoqda', 'in progress'],
    'только тест': ['faqat test', 'test only'],
    'задачи из книги, только тест': ['kitobdagi masalalar, faqat test', 'problems from the book, test only'],
    'Комбинированные задачи': ['Aralash masalalar', 'Combined problems'],
    'Комбинированные вопросы': ['Aralash savollar', 'Combined questions'],
    'Раздел ': ['Boʻlim ', 'Section '],
    'Темы идут по книге «Оптима — Химия», раздел «Общая химия». Комбинированные разделы — это тесты из задач книги, без конспекта. Неготовые темы появятся по мере готовности.': [
      'Mavzular «Optima — Kimyo» kitobi, «Umumiy kimyo» boʻlimi tartibida. Aralash boʻlimlar kitobdagi masalalardan iborat testlar, konspektsiz. Tayyor boʻlmagan mavzular tayyor boʻlishi bilan paydo boʻladi.',
      'Topics follow the book “Optima — Chemistry”, section “General chemistry”. Combined sections are tests made of problems from the book, without notes. Topics not yet ready will appear as they are finished.']
  };
  var keys = Object.keys(T);
  I18N.add('uz', keys, keys.map(function (k) { return T[k][0]; }));
  I18N.add('en', keys, keys.map(function (k) { return T[k][1]; }));
})();
