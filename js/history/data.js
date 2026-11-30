/* Раздел «История»: классы и параграфы.
   Параграфы добавляются по учебнику: { n: номер, title: название, ready: есть ли уже текст }.
   Пока текст не загружен, параграф показывается в списке со статусом «Материал готовится». */
window.HISTORY = {
  grades: [6, 7, 8, 9, 10, 11],
  paras: {
    10: [
      { n: 1, title: 'Социальная и экономическая жизнь Бухарского, Хивинского и Кокандского ханств в XIX — начале XX века', ready: false }
    ]
  }
};

/* Переводы новых строк раздела (по умолчанию текст русский). */
(function () {
  var ru = ['История', 'Химия', 'Предмет', 'вы здесь', '6–11 классы', 'конспекты и тесты', 'Сменить предмет', 'Панель организатора', 'Выберите класс', 'класс', 'Классы', 'Темы', 'Тесты',
    'Темы пока не добавлены', 'Тем:', 'Материал готовится', 'Сначала прочитайте', 'Тест появится вместе с материалом', 'Текст параграфа, карты и иллюстрации появятся после загрузки учебника.',
    '← Все темы', 'Для этого класса темы пока не добавлены. Они появятся, когда загрузим учебник.', 'Тесты по параграфам открываются после прочтения темы.', 'кл.'];
  I18N.add('uz', ru, ['Tarix', 'Kimyo', 'Fan', 'siz shu yerdasiz', '6–11-sinflar', 'konspektlar va testlar', 'Fanni almashtirish', 'Tashkilotchi paneli', 'Sinfni tanlang', 'sinf', 'Sinflar', 'Mavzular', 'Testlar',
    'Mavzular hali qo‘shilmagan', 'Mavzular:', 'Material tayyorlanmoqda', 'Avval o‘qing', 'Test material bilan birga paydo bo‘ladi', 'Paragraf matni, xaritalar va rasmlar darslik yuklangandan keyin paydo bo‘ladi.',
    '← Barcha mavzular', 'Bu sinf uchun mavzular hali qo‘shilmagan. Ular darslik yuklangandan keyin paydo bo‘ladi.', 'Paragraflar bo‘yicha testlar mavzu o‘qilgandan keyin ochiladi.', 'sinf']);
  I18N.add('en', ru, ['History', 'Chemistry', 'Subject', 'you are here', 'grades 6–11', 'notes and tests', 'Switch subject', 'Organizer panel', 'Choose a grade', 'grade', 'Grades', 'Topics', 'Tests',
    'No topics yet', 'Topics:', 'Material in preparation', 'Read first', 'The test will appear with the material', 'The paragraph text, maps and illustrations will appear once the textbook is uploaded.',
    '← All topics', 'No topics have been added for this grade yet. They will appear once the textbook is uploaded.', 'Paragraph tests open after the topic has been read.', 'gr.']);
})();
