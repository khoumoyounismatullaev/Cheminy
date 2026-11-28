/* Инструкция по сайту для раздела «Информация»: вопросы и ответы по каждому разделу.
   HELP(роль) возвращает разделы [{ h, items: [[вопрос, ответ], …] }] на текущем языке. Тексты сразу на трёх языках. */
I18N.data(function () {
  var P = I18N.pick;
  function q(ru, uz, en) { return { ru: ru, uz: uz, en: en }; }
  function sec(h, items) { return { h: P(h), items: items.map(function (x) { return [P(x[0]), P(x[1])]; }) }; }

  var NAV = sec(q('Как пользоваться сайтом', 'Saytdan qanday foydalanish', 'Getting around the site'), [
    [q('Где меню с разделами?', 'Boʻlimlar menyusi qayerda?', 'Where is the menu?'),
     q('На телефоне и планшете нажмите кнопку ☰ в правом верхнем углу: слева выедет список разделов. На ноутбуке и компьютере разделы всегда видны слева.', 'Telefon va planshetda yuqori oʻng burchakdagi ☰ tugmasini bosing: chapdan boʻlimlar roʻyxati chiqadi. Noutbuk va kompyuterda boʻlimlar doim chap tomonda koʻrinadi.', 'On a phone or tablet, tap ☰ in the top right corner and the list of sections slides out from the left. On a laptop or computer the sections are always on the left.')],
    [q('Как вернуться назад?', 'Qanday qilib orqaga qaytiladi?', 'How do I go back?'),
     q('Наверху каждой страницы, кроме главной, есть стрелка «Назад». Она возвращает туда, откуда вы пришли.', 'Bosh sahifadan tashqari har bir sahifaning yuqorisida «Orqaga» strelkasi bor. U sizni qayerdan kelgan boʻlsangiz, oʻsha yerga qaytaradi.', 'Every page except the home page has a “Back” arrow at the top. It takes you to where you came from.')],
    [q('Как сменить язык?', 'Tilni qanday oʻzgartirish mumkin?', 'How do I change the language?'),
     q('Нажмите UZ, RU или EN: на телефоне они в верхней панели, на ноутбуке внизу левого меню. Язык меняется сразу, страница не перезагружается, а введённый текст сохраняется.', 'UZ, RU yoki EN tugmasini bosing: telefonda ular yuqori panelda, noutbukda chap menyuning pastida. Til darhol oʻzgaradi, sahifa qayta yuklanmaydi, yozilgan matn saqlanib qoladi.', 'Tap UZ, RU or EN: on a phone they are in the top bar, on a laptop at the bottom of the left menu. The language changes at once, the page does not reload and anything you typed stays.')]
  ]);

  var STUDY = [
    sec(q('Главная', 'Bosh sahifa', 'Home'), [
      [q('Что показывает главная страница?', 'Bosh sahifa nimani koʻrsatadi?', 'What does the home page show?'),
       q('Сколько тем прочитано и тестов пройдено, средний результат, последний вход и ваши достижения. Кнопка «Продолжить» ведёт к следующему шагу.', 'Nechta mavzu oʻqilgani va test topshirilgani, oʻrtacha natija, oxirgi kirish va yutuqlaringiz. «Davom etish» tugmasi keyingi qadamga olib boradi.', 'How many topics you have read and tests you have passed, your average, your last visit and your achievements. “Continue” takes you to the next step.')],
      [q('Что такое код для родителя?', 'Ota-ona uchun kod nima?', 'What is the parent code?'),
       q('Это ваш личный код. Родитель вводит его при регистрации, и после подтверждения учителем или администратором видит ваши успехи.', 'Bu sizning shaxsiy kodingiz. Ota-ona uni roʻyxatdan oʻtishda kiritadi va oʻqituvchi yoki administrator tasdiqlagandan keyin yutuqlaringizni koʻradi.', 'It is your personal code. A parent enters it when registering and, once a teacher or the administrator approves, sees your progress.')]
    ]),
    sec(q('Темы', 'Mavzular', 'Topics'), [
      [q('Как устроена тема?', 'Mavzu qanday tuzilgan?', 'How is a topic organised?'),
       q('В каждой теме шесть частей: определения, объяснение, примеры, изображения, вывод и дополнительно. Кнопки над текстом сразу переносят к нужной части.', 'Har bir mavzuda olti qism bor: taʼriflar, tushuntirish, misollar, rasmlar, xulosa va qoʻshimcha. Matn ustidagi tugmalar kerakli qismga darhol olib boradi.', 'Each topic has six parts: definitions, explanation, examples, pictures, summary and extra. The buttons above the text jump straight to a part.')],
      [q('Как смотреть 3D-модели?', '3D modellarni qanday koʻrish mumkin?', 'How do I use the 3D models?'),
       q('Нажмите «Показать 3D-модель» под блоком или «Показать все 3D-модели» вверху. Модель вращается пальцем или мышью, кнопки «+» и «−» приближают её.', 'Blok ostidagi «3D modelni koʻrsatish» yoki yuqoridagi «Barcha 3D modellarni koʻrsatish» tugmasini bosing. Model barmoq yoki sichqoncha bilan aylantiriladi, «+» va «−» tugmalari yaqinlashtiradi.', 'Tap “Show 3D model” under a block, or “Show all 3D models” at the top. Turn the model with a finger or the mouse; “+” and “−” zoom in and out.')],
      [q('Как отметить тему прочитанной?', 'Mavzuni oʻqilgan deb qanday belgilash mumkin?', 'How do I mark a topic as read?'),
       q('Долистайте до конца, побудьте на странице не меньше 45 секунд и верно ответьте на два контрольных вопроса внизу. Тогда кнопка «Отметить прочитанной» станет доступна. Тест по теме открывается только после чтения.', 'Oxirigacha varaqlang, sahifada kamida 45 soniya turing va pastdagi ikkita nazorat savoliga toʻgʻri javob bering. Shunda «Oʻqilgan deb belgilash» tugmasi faollashadi. Mavzu testi faqat oʻqilgandan keyin ochiladi.', 'Scroll to the end, stay on the page for at least 45 seconds and answer the two check questions at the bottom correctly. Then “Mark as read” becomes available. The topic test opens only after reading.')]
    ]),
    sec(q('Тесты', 'Testlar', 'Tests'), [
      [q('Что в тесте?', 'Testda nima bor?', 'What is in a test?'),
       q('35 вопросов: 10 лёгких, 10 средних, 10 сложных и 5 открытых, всего 77 баллов. Время ограничено, таймер вверху не останавливается, даже если закрыть страницу.', '35 ta savol: 10 ta oson, 10 ta oʻrtacha, 10 ta qiyin va 5 ta ochiq, jami 77 ball. Vaqt cheklangan, yuqoridagi taymer sahifani yopsangiz ham toʻxtamaydi.', '35 questions: 10 easy, 10 medium, 10 hard and 5 open, 77 points in total. Time is limited, and the timer at the top keeps running even if you close the page.')],
      [q('Как проходить тест?', 'Testdan qanday oʻtiladi?', 'How do I take a test?'),
       q('На экране один вопрос. Выберите ответ или впишите его, затем нажмите «Дальше». Кнопкой «Назад» можно вернуться и изменить ответ. Меню сайта во время теста скрыто, чтобы ничего не отвлекало.', 'Ekranda bitta savol. Javobni tanlang yoki yozing, soʻng «Keyingi»ni bosing. «Orqaga» tugmasi bilan qaytib, javobni oʻzgartirish mumkin. Test vaqtida sayt menyusi yashiriladi, hech narsa chalgʻitmasligi uchun.', 'One question per screen. Choose or type an answer, then tap “Next”. “Back” lets you return and change an answer. The site menu is hidden during a test so nothing distracts you.')],
      [q('Как завершить тест?', 'Testni qanday yakunlash mumkin?', 'How do I finish a test?'),
       q('Нажмите «Завершить тест». Если остались вопросы без ответа, сайт скажет сколько и предложит перейти к первому из них.', '«Testni yakunlash»ni bosing. Javobsiz savollar qolgan boʻlsa, sayt nechtaligini aytadi va birinchisiga oʻtishni taklif qiladi.', 'Tap “Finish the test”. If some questions are unanswered, the site tells you how many and offers to go to the first one.')],
      [q('Можно ли выходить со страницы теста?', 'Test sahifasidan chiqish mumkinmi?', 'Can I leave the test page?'),
       q('Нет. Первый выход — предупреждение, после второго тест завершится сам и засчитаются уже данные ответы.', 'Yoʻq. Birinchi chiqish — ogohlantirish, ikkinchisidan keyin test oʻzi yakunlanadi va berilgan javoblar hisoblanadi.', 'No. The first time is a warning; after the second the test ends by itself and counts the answers you gave.')],
      [q('Где разбор ошибок?', 'Xatolar tahlili qayerda?', 'Where can I see my mistakes?'),
       q('Сразу после теста открывается результат и разбор: верный ответ, ваш ответ и объяснение. Все попытки сохраняются на странице теста. Квадратики в разборе показывают цветом: зелёный — верно, жёлтый — частично, красный — ошибка.', 'Testdan keyin darhol natija va tahlil ochiladi: toʻgʻri javob, sizning javobingiz va tushuntirish. Barcha urinishlar test sahifasida saqlanadi. Tahlildagi kvadratchalar rangi: yashil — toʻgʻri, sariq — qisman, qizil — xato.', 'Right after the test you see your result and a review: the correct answer, your answer and an explanation. All attempts are saved on the test page. In the review, green means correct, yellow partly correct, red wrong.')]
    ]),
    sec(q('Экзамены и журнал', 'Imtihonlar va jurnal', 'Exams and the gradebook'), [
      [q('Как проходит экзамен?', 'Imtihon qanday oʻtadi?', 'How does an exam work?'),
       q('Экзамен назначает учитель. В назначенное время откройте его в разделе «Экзамены» и ждите: он начнётся у всех одновременно. Экзамен идёт в полноэкранном режиме, выходить и переключаться нельзя, учитель видит нарушения.', 'Imtihonni oʻqituvchi belgilaydi. Belgilangan vaqtda uni «Imtihonlar» boʻlimida oching va kuting: u hammada bir vaqtda boshlanadi. Imtihon toʻliq ekran rejimida oʻtadi, chiqish va boshqa oynaga oʻtish mumkin emas, oʻqituvchi qoidabuzarliklarni koʻradi.', 'Your teacher schedules the exam. At the set time, open it in “Exams” and wait: it starts for everyone at once. The exam runs full screen; leaving or switching is not allowed and the teacher sees violations.')],
      [q('Когда будет результат?', 'Natija qachon boʻladi?', 'When will I get my result?'),
       q('После того как учитель проверит работы и опубликует результаты. Они появятся в «Экзаменах» и в «Журнале».', 'Oʻqituvchi ishlarni tekshirib, natijalarni eʼlon qilgandan keyin. Ular «Imtihonlar» va «Jurnal»da paydo boʻladi.', 'After the teacher checks the work and publishes the results. They appear in “Exams” and in the “Gradebook”.')],
      [q('Что означают цвета в журнале?', 'Jurnaldagi ranglar nimani anglatadi?', 'What do the colours in the gradebook mean?'),
       q('От 86% зелёный, от 66% жёлтый, от 30% красный, ниже 30% серый.', '86% dan yashil, 66% dan sariq, 30% dan qizil, 30% dan past kulrang.', '86% and above green, from 66% yellow, from 30% red, below 30% grey.')]
    ]),
    sec(q('Группа и сообщения', 'Guruh va xabarlar', 'Group and messages'), [
      [q('Что есть в разделе «Группа»?', '«Guruh» boʻlimida nima bor?', 'What is in “Group”?'),
       q('Список участников, кто сейчас на сайте, и общий чат группы. Там же кнопка «Написать учителю». На неуместное сообщение можно пожаловаться.', 'Ishtirokchilar roʻyxati, hozir saytda kimlar borligi va guruhning umumiy chati. U yerda «Oʻqituvchiga yozish» tugmasi ham bor. Nojoʻya xabar ustidan shikoyat qilish mumkin.', 'The member list, who is online now and the group chat. There is also a “Write to the teacher” button. You can report an inappropriate message.')],
      [q('Где личные переписки?', 'Shaxsiy yozishmalar qayerda?', 'Where are private chats?'),
       q('В «Сообщениях». Число новых сообщений видно рядом с разделом и на кнопке меню на телефоне.', '«Xabarlar»da. Yangi xabarlar soni boʻlim yonida va telefondagi menyu tugmasida koʻrinadi.', 'In “Messages”. The number of new messages is shown next to the section and on the menu button on a phone.')]
    ]),
    sec(q('Календарь', 'Kalendar', 'Calendar'), [
      [q('Что в календаре?', 'Kalendarda nima bor?', 'What is in the calendar?'),
       q('Вверху часы с секундами и сегодняшняя дата. Ниже текущий месяц: стрелки листают месяцы, а нажатие на название месяца открывает список всех месяцев. Кнопка «Сегодня» возвращает к текущему дню.', 'Yuqorida soniyali soat va bugungi sana. Pastda joriy oy: strelkalar oylarni varaqlaydi, oy nomini bossangiz, barcha oylar roʻyxati ochiladi. «Bugun» tugmasi joriy kunga qaytaradi.', 'At the top, a clock with seconds and today’s date. Below, the current month: arrows move between months and tapping the month name opens a list of all months. “Today” brings you back.')],
      [q('Как поставить цель?', 'Maqsadni qanday qoʻyish mumkin?', 'How do I set a goal?'),
       q('Выберите день, напишите цель, при желании укажите время и включите таймер обратного отсчёта. Таймер идёт для одной цели и виден в меню. Выполненную цель отметьте галочкой. «Ближайшие цели» показывают, что впереди.', 'Kunni tanlang, maqsadni yozing, xohlasangiz vaqtni koʻrsating va teskari hisoblash taymerini yoqing. Taymer bitta maqsad uchun ishlaydi va menyuda koʻrinadi. Bajarilgan maqsadga belgi qoʻying. «Yaqin maqsadlar» oldinda nima borligini koʻrsatadi.', 'Pick a day, write the goal, optionally set a time and turn on the countdown timer. The timer runs for one goal and shows in the menu. Tick a goal when it is done. “Upcoming goals” shows what is ahead.')]
    ])
  ];

  var PROFILE = sec(q('Профиль', 'Profil', 'Profile'), [
    [q('Что можно сделать в профиле?', 'Profilda nima qilish mumkin?', 'What can I do in my profile?'),
     q('Выбрать аватар, посмотреть свои данные, подтвердить телефон, сменить пароль, решить, показывать ли «онлайн», включить музыку и связаться с администратором. Там же цитаты о знании и учёбе.', 'Avatar tanlash, maʼlumotlaringizni koʻrish, telefonni tasdiqlash, parolni almashtirish, «onlayn»ni koʻrsatish-koʻrsatmaslikni hal qilish, musiqani yoqish va administrator bilan bogʻlanish. U yerda bilim va oʻqish haqida iqtiboslar ham bor.', 'Choose an avatar, see your details, confirm your phone, change your password, decide whether to show “online”, turn on music and contact the administrator. There are also quotes about knowledge and learning.')],
    [q('Как изменить имя или почту?', 'Ism yoki pochtani qanday oʻzgartirish mumkin?', 'How do I change my name or email?'),
     q('Нажмите «Изменить» в карточке «Мои данные». Запрос уходит администратору, менять данные можно раз в 3 дня. Новая почта подтверждается письмом.', '«Maʼlumotlarim» kartasida «Oʻzgartirish»ni bosing. Soʻrov administratorga yuboriladi, maʼlumotlarni 3 kunda bir marta oʻzgartirish mumkin. Yangi pochta xat orqali tasdiqlanadi.', 'Tap “Change” in “My details”. The request goes to the administrator; you can change details once every 3 days. A new email is confirmed by a letter.')],
    [q('Как подтвердить телефон?', 'Telefonni qanday tasdiqlash mumkin?', 'How do I confirm my phone?'),
     q('Нажмите «Добавить телефон», введите номер и откройте нашего бота в Telegram: он пришлёт 6-значный код. Если Telegram нет, выберите «Подтвердить вручную».', '«Telefon qoʻshish»ni bosing, raqamni kiriting va Telegramdagi botimizni oching: u 6 xonali kod yuboradi. Telegram boʻlmasa, «Qoʻlda tasdiqlash»ni tanlang.', 'Tap “Add phone”, enter the number and open our Telegram bot: it sends a 6-digit code. Without Telegram, choose “Confirm manually”.')],
    [q('Как включить музыку?', 'Musiqani qanday yoqish mumkin?', 'How do I turn on music?'),
     q('Вставьте ссылку YouTube или выберите готовый вариант. Плеер появится внизу: пауза, следующий трек, громкость. Стрелкой его можно свернуть в маленькую полоску у края экрана и передвигать. Во время тестов и экзаменов плеер скрыт и заблокирован.', 'YouTube havolasini qoʻying yoki tayyor variantni tanlang. Pleyer pastda paydo boʻladi: pauza, keyingi trek, ovoz. Strelka bilan uni ekran chetidagi kichik chiziqqa yigʻish va surish mumkin. Test va imtihonlarda pleyer yashiriladi va bloklanadi.', 'Paste a YouTube link or pick a ready option. The player appears at the bottom: pause, next track, volume. The arrow folds it into a thin tab at the screen edge that you can drag. During tests and exams the player is hidden and locked.')],
    [q('Как написать администратору?', 'Administratorga qanday yozish mumkin?', 'How do I contact the administrator?'),
     q('В профиле, в разделе «Связь с администратором»: чат на сайте, письмо на почту и форма для идей. Идеи участников выносятся на голосование.', 'Profilning «Administrator bilan aloqa» boʻlimida: saytdagi chat, pochtaga xat va gʻoyalar shakli. Ishtirokchilarning gʻoyalari ovozga qoʻyiladi.', 'In your profile, under “Contact the administrator”: an on-site chat, email and a form for ideas. Ideas from members are put to a vote.')],
    [q('Как выйти из аккаунта?', 'Akkauntdan qanday chiqish mumkin?', 'How do I log out?'),
     q('Красная кнопка «Выйти из аккаунта» в самом низу профиля. Пока вы не вышли, сайт помнит вас на этом устройстве.', 'Profilning eng pastidagi qizil «Akkauntdan chiqish» tugmasi. Chiqmaguningizcha sayt sizni shu qurilmada eslab qoladi.', 'The red “Log out” button at the very bottom of your profile. Until you log out, the site remembers you on this device.')]
  ]);

  var PARENT = [
    sec(q('Главная', 'Bosh sahifa', 'Home'), [
      [q('Что я вижу на главной?', 'Bosh sahifada nimani koʻraman?', 'What do I see on the home page?'),
       q('Карточку ребёнка: сколько тем прочитано, сколько тестов пройдено и средний результат. Нажмите на неё — откроется страница ребёнка со всеми темами, тестами и их разбором. Ниже — советы, как помочь ребёнку учиться: пирамида обучения, таксономия Блума и немного истории химии.', 'Farzandingiz kartasi: nechta mavzu oʻqilgan, nechta test topshirilgan va oʻrtacha natija. Uni bosing — farzandingizning barcha mavzulari, testlari va tahlili bilan sahifasi ochiladi. Pastda — farzandingizga oʻqishda qanday yordam berish boʻyicha maslahatlar: oʻqish piramidasi, Blum taksonomiyasi va kimyo tarixidan bir oz.', 'Your child’s card: topics read, tests passed and the average. Tap it to open your child’s page with all topics, tests and reviews. Below are tips on helping your child learn: the learning pyramid, Bloom’s taxonomy and a little chemistry history.')],
      [q('Как добавить ребёнка?', 'Farzandni qanday qoʻshish mumkin?', 'How do I add a child?'),
       q('Введите код ребёнка из его профиля в карточке «Добавить ребёнка по коду». Доступ откроется после подтверждения учителем или администратором.', 'Farzandingiz profilidagi kodni «Kod orqali farzand qoʻshish» kartasiga kiriting. Kirish oʻqituvchi yoki administrator tasdiqlagandan keyin ochiladi.', 'Enter the code from your child’s profile in “Add a child by code”. Access opens once a teacher or the administrator approves.')]
    ]),
    sec(q('Экзамены, журнал и календарь', 'Imtihonlar, jurnal va kalendar', 'Exams, gradebook and calendar'), [
      [q('Где оценки ребёнка?', 'Farzandimning baholari qayerda?', 'Where are my child’s marks?'),
       q('В «Экзаменах» и «Журнале», когда учитель опубликует результаты. Проценты окрашены: зелёный — хорошо, жёлтый — средне, красный и серый — нужна помощь.', 'Oʻqituvchi natijalarni eʼlon qilganda «Imtihonlar» va «Jurnal»da. Foizlar rangli: yashil — yaxshi, sariq — oʻrtacha, qizil va kulrang — yordam kerak.', 'In “Exams” and the “Gradebook” once the teacher publishes results. Percentages are coloured: green good, yellow average, red and grey need help.')],
      [q('Что в календаре?', 'Kalendarda nima bor?', 'What is in the calendar?'),
       q('Цели, которые ставит себе ребёнок, и сколько до них осталось. Вы только смотрите, изменить их может сам ребёнок.', 'Farzandingiz oʻziga qoʻygan maqsadlar va ularga qancha qolgani. Siz faqat koʻrasiz, ularni farzandning oʻzi oʻzgartira oladi.', 'The goals your child sets and how much time is left. You can only view them; your child edits them.')]
    ]),
    sec(q('Сообщения', 'Xabarlar', 'Messages'), [
      [q('Как написать учителю?', 'Oʻqituvchiga qanday yozish mumkin?', 'How do I write to the teacher?'),
       q('Откройте «Сообщения» и выберите «Написать учителю». Ответ придёт туда же.', '«Xabarlar»ni oching va «Oʻqituvchiga yozish»ni tanlang. Javob oʻsha yerga keladi.', 'Open “Messages” and choose “Write to the teacher”. The reply arrives in the same place.')]
    ])
  ];

  var STAFF = [
    sec(q('Ученики, родители и запросы', 'Oʻquvchilar, ota-onalar va soʻrovlar', 'Students, parents and requests'), [
      [q('Как добавить нового ученика в группу?', 'Yangi oʻquvchini guruhga qanday qoʻshish mumkin?', 'How do I add a new student to a group?'),
       q('В разделе «Ученики» вверху есть список новых учеников без группы. Выберите группу и нажмите «Добавить в группу». Там же видно, подтвердил ли ученик телефон, и можно подтвердить номер вручную.', '«Oʻquvchilar» boʻlimining yuqorisida guruhsiz yangi oʻquvchilar roʻyxati bor. Guruhni tanlang va «Guruhga qoʻshish»ni bosing. U yerda oʻquvchi telefonni tasdiqlagani koʻrinadi va raqamni qoʻlda tasdiqlash mumkin.', 'At the top of “Students” is a list of new students without a group. Choose a group and tap “Add to group”. You can also see whether the phone is confirmed and confirm it manually.')],
      [q('Как найти ученика и посмотреть его успехи?', 'Oʻquvchini qanday topish va yutuqlarini koʻrish mumkin?', 'How do I find a student and see progress?'),
       q('Используйте поиск и фильтры над таблицей, затем «Открыть». Вы увидите кабинет ученика так, как видит он сам, и все его тесты с разбором.', 'Jadval ustidagi qidiruv va filtrlardan foydalaning, soʻng «Ochish»ni bosing. Oʻquvchi kabinetini u oʻzi koʻrgandek va barcha testlarini tahlil bilan koʻrasiz.', 'Use the search and filters above the table, then “Open”. You see the student’s page as they do, with all tests and reviews.')],
      [q('Как подтвердить родителя?', 'Ota-onani qanday tasdiqlash mumkin?', 'How do I approve a parent?'),
       q('В «Запросах родителей» нажмите «Подтвердить» или «Отклонить». Подтверждённую связь можно отозвать там же.', '«Ota-onalar soʻrovlari»da «Tasdiqlash» yoki «Rad etish»ni bosing. Tasdiqlangan bogʻlanishni oʻsha yerda bekor qilish mumkin.', 'In “Parent requests”, tap “Approve” or “Reject”. An approved link can be revoked there too.')]
    ]),
    sec(q('Экзамены и журнал', 'Imtihonlar va jurnal', 'Exams and the gradebook'), [
      [q('Как создать экзамен?', 'Imtihonni qanday yaratish mumkin?', 'How do I create an exam?'),
       q('«Экзамены» → «Создать экзамен». Укажите группу, язык, название, дату, время, минуты на решение, при желании ссылку на PDF с вопросами, и ключ ответов на закрытые и открытые вопросы.', '«Imtihonlar» → «Imtihon yaratish». Guruh, til, nom, sana, vaqt, yechish uchun daqiqalar, xohlasangiz savollar PDF havolasi va yopiq hamda ochiq savollar javob kalitini kiriting.', '“Exams” → “Create exam”. Set the group, language, title, date, time, minutes, optionally a link to a PDF with questions, and the answer key for closed and open questions.')],
      [q('Как провести экзамен?', 'Imtihonni qanday oʻtkazish mumkin?', 'How do I run an exam?'),
       q('Откройте перекличку: снимите галочку у отсутствующих и сохраните. Затем нажмите «Начать»: экзамен стартует у всех одновременно. Онлайн-монитор показывает, кто что решил, и все нарушения.', 'Yoʻqlamani oching: kelmaganlardan belgini olib tashlang va saqlang. Soʻng «Boshlash»ni bosing: imtihon hammada bir vaqtda boshlanadi. Onlayn-monitor kim nima yechganini va barcha qoidabuzarliklarni koʻrsatadi.', 'Open the roll call: untick absent students and save. Then press “Start”: the exam begins for everyone at once. The live monitor shows progress and every violation.')],
      [q('Как проверить и опубликовать результаты?', 'Natijalarni qanday tekshirish va eʼlon qilish mumkin?', 'How do I check and publish results?'),
       q('В результатах экзамена откройте «Разбор» каждой работы, при необходимости исправьте оценку вручную или измените ключ и нажмите «Перепроверить все работы». После публикации ученики и родители увидят результаты, а в журнале появятся проценты.', 'Imtihon natijalarida har bir ishning «Tahlil»ini oching, kerak boʻlsa bahoni qoʻlda tuzating yoki kalitni oʻzgartirib «Barcha ishlarni qayta tekshirish»ni bosing. Eʼlon qilingandan keyin oʻquvchilar va ota-onalar natijalarni koʻradi, jurnalda foizlar paydo boʻladi.', 'In the exam results, open “Review” for each paper, adjust marks by hand if needed or change the key and press “Re-check all papers”. Once published, students and parents see the results and the gradebook shows percentages.')]
    ]),
    sec(q('Группа и сообщения', 'Guruh va xabarlar', 'Group and messages'), [
      [q('Как следить за чатом группы?', 'Guruh chatini qanday kuzatish mumkin?', 'How do I moderate the group chat?'),
       q('В «Группе» можно удалить неуместное сообщение и отключить ученика от чата или снова разрешить ему писать. Жалобы учеников помечены красным.', '«Guruh»da nojoʻya xabarni oʻchirish va oʻquvchini chatdan uzish yoki qayta yozishga ruxsat berish mumkin. Oʻquvchilar shikoyatlari qizil bilan belgilangan.', 'In “Group” you can delete an inappropriate message and mute a student or allow them to write again. Student reports are marked in red.')],
      [q('Как написать ученику или родителю?', 'Oʻquvchi yoki ota-onaga qanday yozish mumkin?', 'How do I write to a student or parent?'),
       q('Из «Сообщений» или кнопкой «Написать» у человека в списке. Переписка сохраняется в «Сообщениях».', '«Xabarlar»dan yoki roʻyxatdagi odam yonidagi «Yozish» tugmasi bilan. Yozishma «Xabarlar»da saqlanadi.', 'From “Messages” or with the “Write” button next to a person in a list. The conversation stays in “Messages”.')]
    ])
  ];

  var ADMIN = sec(q('Только для администратора', 'Faqat administrator uchun', 'Administrator only'), [
    [q('Группы и учителя', 'Guruhlar va oʻqituvchilar', 'Groups and teachers'),
     q('В «Группах» создайте группу и смотрите её состав. В «Учителях» добавьте учителя по почте и выберите группы, к которым у него будет доступ: он станет учителем, когда зарегистрируется с этой почтой.', '«Guruhlar»da guruh yarating va uning tarkibini koʻring. «Oʻqituvchilar»da oʻqituvchini pochta orqali qoʻshing va unga ochiladigan guruhlarni tanlang: u shu pochta bilan roʻyxatdan oʻtganda oʻqituvchi boʻladi.', 'In “Groups”, create a group and see its members. In “Teachers”, add a teacher by email and choose their groups: they become a teacher when they register with that email.')],
    [q('Запросы на изменение данных', 'Maʼlumotlarni oʻzgartirish soʻrovlari', 'Requests to change details'),
     q('Видно, что именно человек хочет изменить. Нажмите «Одобрить» или «Отклонить». Новую почту человек подтверждает сам письмом.', 'Odam nimani oʻzgartirmoqchi ekani koʻrinadi. «Maʼqullash» yoki «Rad etish»ni bosing. Yangi pochtani odam oʻzi xat orqali tasdiqlaydi.', 'You see exactly what the person wants to change. Tap “Approve” or “Reject”. The person confirms a new email themselves.')],
    [q('Сообщения и идеи, музыка, настройки тестов', 'Xabarlar va gʻoyalar, musiqa, test sozlamalari', 'Messages and ideas, music, test settings'),
     q('В «Сообщениях и идеях» читайте обращения и выносите идеи на голосование. В «Музыке пользователей» можно убрать неуместную ссылку. В «Настройках тестов» задаётся время на тест.', '«Xabarlar va gʻoyalar»da murojaatlarni oʻqing va gʻoyalarni ovozga qoʻying. «Foydalanuvchilar musiqasi»da nojoʻya havolani olib tashlash mumkin. «Test sozlamalari»da test vaqti belgilanadi.', 'In “Messages and ideas”, read messages and put ideas to a vote. In “User music”, remove an inappropriate link. “Test settings” sets the time per test.')]
  ]);

  window.HELP = function (role) {
    if (role === 'student') return [NAV].concat(STUDY, [PROFILE]);
    if (role === 'parent') return [NAV].concat(PARENT, [PROFILE]);
    return [NAV].concat(STAFF, role === 'admin' ? [ADMIN] : [], [STUDY[5], PROFILE]);
  };
});
