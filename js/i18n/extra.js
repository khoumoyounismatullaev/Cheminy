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
