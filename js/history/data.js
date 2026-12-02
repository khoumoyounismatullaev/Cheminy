/* Раздел «История»: классы и параграфы.
   Параграфы добавляются по учебнику: { n: номер, title: название, ready: есть ли уже текст }.
   Пока текст не загружен, параграф показывается в списке со статусом «Материал готовится». */
window.HISTORY = {
  grades: [6, 7, 8, 9, 10, 11],
  book: { 10: 'История Узбекистана, 10 класс (2022)' },
  /* Содержание учебника: темы по порядку (без введения и словаря терминов). */
  contents: {
    10: [
      'Социально-политическое и экономическое положение в Бухарском эмирате, Кокандском и Хивинском ханствах накануне нападения Российской империи',
      'Поход Российской империи на Среднюю Азию и образование Туркестанского генерал-губернаторства',
      'Превращение Бухарского эмирата и Хивинского ханства в вассалов Российской империи',
      'Политико-административная система управления Туркестанским краем',
      'Национально-освободительное движение против Российской империи в Туркестане',
      'Начало Первой мировой войны и её влияние на Туркестан',
      'Начало восстания в Туркестане в 1916 году',
      'Бухарский эмират во второй половине XIX – начале XX вв.',
      'Хивинское ханство во второй половине XIX – начале XX вв.',
      'Каракалпаки и каракалпакская культура во второй половине XIX – начале XX века',
      'Движение джадидов в Туркестане',
      'Представители джадидского движения и их деятельность',
      'Наука и культура в Туркестане',
      'Туркестанский край в период между февралём и октябрём 1917 года',
      'Деятельность младобухарцев и ликвидация Бухарского эмирата',
      'Ликвидация Хивинского ханства',
      'Туркестанская автономия',
      'Создание системы управления советской власти в Туркестанском крае',
      'Вооружённые движения против советской власти в Туркестанской АССР, БНСР и ХНСР',
      'Национально-территориальное размежевание в республиках Средней Азии',
      'Образование Узбекской ССР',
      'Суть реформ, проведённых советской властью. Политика индустриализации и её результаты',
      'Культурная политика советской власти в Узбекистане',
      'Репрессивная политика советской власти в Узбекистане',
      'Узбекистан в годы Второй мировой войны',
      'Узбекистан в 1941–1945 годы',
      'Героизм и подвиги узбекистанцев на фронте',
      'Наука и культура Узбекистана на службе победы',
      'Развитие народного хозяйства Узбекистана в послевоенные годы',
      'Узбекистан в 1980–1990 гг.',
      'Усиление общественно-политической активности и стремления к независимости в Узбекистане'
    ]
  }
};
/* Готовые темы: файлы js/history/gNN/tN.js добавляют сюда объект темы. */
window.HTOPICS = [];
/* Файлы с темами и тестами класса: загружаются, только когда открывают этот класс (химия от них не тяжелеет).
   ready — сколько тем уже готово (показывается на странице выбора класса). */
window.HISTORY.ready = { 10: 26 };
window.HISTORY.ver = '20261202a';
window.HISTORY.files = { 10: ['g10/t1_uz.js', 'g10/t1_uz_text.js', 'g10/t1.js', 'g10/b1.js'] };
for (var hi = 2; hi <= window.HISTORY.ready[10]; hi++) window.HISTORY.files[10].push('g10/t' + hi + '.js', 'g10/b' + hi + '.js');

/* Узбекские подписи страниц тем истории */
(function () { var d = {"Готово тем:": "Tayyor mavzular:", "Двигайте карту пальцем": "Xaritani barmoq bilan suring", "Для информации": "Maʼlumot uchun", "Знаете ли вы?": "Bilasizmi?", "Карты": "Xaritalar", "Карты и схемы показывают то же, что написано в тексте.": "Xarita va sxemalar matnda yozilganini koʻrsatadi.", "Нажмите, чтобы увеличить": "Kattalashtirish uchun bosing", "Обдумайте": "Oʻylab koʻring", "Сейчас готов конспект темы. Вопросы теста добавим следующим шагом.": "Hozir mavzu konspekti tayyor. Test savollari keyingi bosqichda qoʻshiladi.", "Текст темы по учебнику": "Mavzu matni darslik asosida", "Текст учебника по абзацам (местами сокращён), к каждому — карта, схема или иллюстрация.": "Darslik matni xatboshilar boʻyicha (baʼzi joylari qisqartirilgan), har biriga — xarita, sxema yoki rasm.", "Темы и тексты берём из учебника": "Mavzular va matnlar darslikdan olingan", "Тест появится позже": "Test keyinroq paydo boʻladi", "Тесты по темам появятся позже.": "Mavzular boʻyicha testlar keyinroq paydo boʻladi.", "появятся здесь по мере готовности.": "tayyor boʻlishi bilan shu yerda paydo boʻladi.", "ТЕМА": "MAVZU", "ТЕСТ": "TEST", "из": "dan", "теста нет": "test yoʻq", "Банк вопросов готовится": "Savollar banki tayyorlanmoqda", "Список тем": "Mavzular roʻyxati", "История Узбекистана, 10 класс (2022)": "Oʻzbekiston tarixi, 10-sinf (2022)"}; I18N.add('uz', Object.keys(d), Object.keys(d).map(function (k) { return d[k]; })); })();
/* Переводы новых строк раздела (по умолчанию текст русский). */
(function () {
  var ru = ['История', 'Химия', 'Предмет', 'вы здесь', '6–11 классы', 'конспекты и тесты', 'Сменить предмет', 'Панель организатора', 'Выберите класс', 'класс', 'Классы', 'Темы', 'Тесты',
    'Темы пока не добавлены', 'Тем:', 'Материал готовится', 'Сначала прочитайте', 'Тест появится вместе с материалом', 'Текст параграфа, карты и иллюстрации появятся после загрузки учебника.',
    '← Все темы', 'Для этого класса темы пока не добавлены. Они появятся, когда загрузим учебник.', 'Тесты по параграфам открываются после прочтения темы.', 'кл.'];
  I18N.add('uz', ru, ['Tarix', 'Kimyo', 'Fan', 'siz shu yerdasiz', '6–11-sinflar', 'konspektlar va testlar', 'Fanni almashtirish', 'Tashkilotchi paneli', 'Sinfni tanlang', 'sinf', 'Sinflar', 'Mavzular', 'Testlar',
    'Mavzular hali qoʻshilmagan', 'Mavzular:', 'Material tayyorlanmoqda', 'Avval oʻqing', 'Test material bilan birga paydo boʻladi', 'Paragraf matni, xaritalar va rasmlar darslik yuklangandan keyin paydo boʻladi.',
    '← Barcha mavzular', 'Bu sinf uchun mavzular hali qoʻshilmagan. Ular darslik yuklangandan keyin paydo boʻladi.', 'Paragraflar boʻyicha testlar mavzu oʻqilgandan keyin ochiladi.', 'sinf']);
  I18N.add('en', ru, ['History', 'Chemistry', 'Subject', 'you are here', 'grades 6–11', 'notes and tests', 'Switch subject', 'Organizer panel', 'Choose a grade', 'grade', 'Grades', 'Topics', 'Tests',
    'No topics yet', 'Topics:', 'Material in preparation', 'Read first', 'The test will appear with the material', 'The paragraph text, maps and illustrations will appear once the textbook is uploaded.',
    '← All topics', 'No topics have been added for this grade yet. They will appear once the textbook is uploaded.', 'Paragraph tests open after the topic has been read.', 'gr.']);
})();
