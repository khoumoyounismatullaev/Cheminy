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
    'Вернуться к тесту': ['Testga qaytish', 'Back to the test']
  };
  var keys = Object.keys(T);
  I18N.add('uz', keys, keys.map(function (k) { return T[k][0]; }));
  I18N.add('en', keys, keys.map(function (k) { return T[k][1]; }));
})();
