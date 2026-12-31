/* Раздел D — подготовка к национальному сертификату: тесты прошлых лет.
   Годы → варианты (по 36 вопросов) → вопросы с вариантами ответов. Решений и отметок «верно/неверно» нет (так решил учитель).
   Данные одного года лежат в js/cert/yYYYY.js и добавляются так:
     CERT.add(2004, 1, [ { q: 'текст вопроса', o: ['вариант A', 'вариант B', 'вариант C', 'вариант D'] }, … ]);
   Текст вопроса может содержать <sub>, <sup>, <br>, <b>, <i>. Перевод на узбекский — через словарь (__()), как у тем. */
(function () {
  /* подписи раздела на узбекском (сами вопросы пока только на русском) */
  if (window.I18N && I18N.add) I18N.add('uz',
    ['Подготовка к сертификату', 'Варианты 2004–2026 годов, сертификационные варианты.', 'Варианты 2004–2026 годов и сертификационные варианты. Выберите год, затем вариант.', 'Выберите вариант.',
     'Готово вариантов:', 'готовится', 'Вариант', 'вопросов', 'Этот вариант пока готовится.', 'Все варианты', 'Сертификат', 'нет вариантов', 'тем', 'Тема', 'Все темы', 'Выберите тему.', 'Пока вопросов нет.', 'Варианты по годам; 2019–2022 годы — полные сборники по темам. Выберите год.'],
    ['Sertifikatga tayyorgarlik', '2004–2026-yillar variantlari, sertifikat variantlari.', '2004–2026-yillar variantlari va sertifikat variantlari. Avval yilni, soʻng variantni tanlang.', 'Variantni tanlang.',
     'Tayyor variantlar:', 'tayyorlanmoqda', 'Variant', 'ta savol', 'Bu variant hali tayyorlanmoqda.', 'Barcha variantlar', 'Sertifikat', 'variant yoʻq', 'ta mavzu', 'Mavzu', 'Barcha mavzular', 'Mavzuni tanlang.', 'Hozircha savollar yoʻq.', 'Yillar boʻyicha variantlar; 2019–2022-yillar — mavzular boʻyicha toʻliq toʻplamlar. Yilni tanlang.']);
  /* названия тем сборников 2019–2022 на узбекском */
  if (window.I18N && I18N.add) I18N.add('uz', ["Основные химические понятия и законы", "Периодический закон и периодическая система. Состав атома", "Химические связи", "Химическая кинетика", "Растворы", "Теория электролитической диссоциации", "Гидролиз солей. Окислительно-восстановительные реакции", "Электролиз и происходящие при этом процессы", "Неорганические вещества и их классификация", "Неметаллы", "Металлы", "Введение в органическую химию. Насыщенные углеводороды", "Ненасыщенные углеводороды", "Кислородсодержащие органические соединения. Спирты, фенолы, альдегиды, кетоны и карбоновые кислоты", "Кислородсодержащие органические соединения. Простые и сложные эфиры, масла, мыло. Углеводы", "Азотсодержащие органические соединения", "Высокомолекулярные соединения, пластмассы, природный и синтетический каучук", "Основные понятия химии", "Основные химические понятия", "Периодический закон и периодическая система", "Химические связи. Виды кристаллических решёток", "Химические связи. Типы кристаллических решёток", "Кинетика химических реакций", "Теория электролитической диссоциации. Гидролиз солей", "Окислительно-восстановительные реакции", "Электролиз и процессы, происходящие при электролизе", "Электролиз и процессы, происходящие при нём", "Важнейшие классы неорганических соединений", "Металлы и неметаллы", "Основные понятия и законы органической химии. Насыщенные углеводороды", "Кислородсодержащие органические вещества. Спирты и фенолы. Альдегиды и кетоны", "Карбоновые кислоты. Простые и сложные эфиры. Углеводы", "Азотсодержащие органические вещества. Природные, синтетические и искусственные высокомолекулярные соединения", "Лабораторные работы"],
    ["Asosiy kimyoviy tushunchalar va qonunlar", "Davriy qonun va davriy sistema. Atom tarkibi", "Kimyoviy bogʻlanishlar", "Kimyoviy kinetika", "Eritmalar", "Elektrolitik dissotsilanish nazariyasi", "Tuzlar gidrolizi. Oksidlanish-qaytarilish reaksiyalari", "Elektroliz va bunda boradigan jarayonlar", "Anorganik moddalar va ularning sinflanishi", "Nometallar", "Metallar", "Organik kimyoga kirish. Toʻyingan uglevodorodlar", "Toʻyinmagan uglevodorodlar", "Kislorodli organik birikmalar. Spirtlar, fenollar, aldegidlar, ketonlar va karbon kislotalar", "Kislorodli organik birikmalar. Oddiy va murakkab efirlar, yogʻlar, sovun. Uglevodlar", "Azotli organik birikmalar", "Yuqori molekulyar birikmalar, plastmassalar, tabiiy va sintetik kauchuk", "Kimyoning asosiy tushunchalari", "Asosiy kimyoviy tushunchalar", "Davriy qonun va davriy sistema", "Kimyoviy bogʻlanishlar. Kristall panjara turlari", "Kimyoviy bogʻlanishlar. Kristall panjara turlari", "Kimyoviy reaksiyalar kinetikasi", "Elektrolitik dissotsilanish nazariyasi. Tuzlar gidrolizi", "Oksidlanish-qaytarilish reaksiyalari", "Elektroliz va elektroliz jarayonida boradigan jarayonlar", "Elektroliz va unda boradigan jarayonlar", "Anorganik birikmalarning muhim sinflari", "Metallar va nometallar", "Organik kimyoning asosiy tushunchalari va qonunlari. Toʻyingan uglevodorodlar", "Kislorodli organik moddalar. Spirtlar va fenollar. Aldegidlar va ketonlar", "Karbon kislotalar. Oddiy va murakkab efirlar. Uglevodlar", "Azotli organik moddalar. Tabiiy, sintetik va sunʼiy yuqori molekulyar birikmalar", "Laboratoriya ishlari"]);
  var C = window.CERT = { YEARS: (function () { var a = []; for (var y = 2004; y <= 2026; y++) a.push(y); return a; })(), VARIANTS: 5, data: {} };
  /* у вопроса может быть узбекский оригинал: uq — текст, uo — варианты; он попадает в словарь, и при UZ показывается он */
  /* meta: { t: 'название варианта или темы' } — у сборников 2020+ варианты идут по темам, у 2019 — только темы */
  C.titles = {}; C.kind = {};
  C.add = function (year, v, qs, meta) {
    (C.data[year] = C.data[year] || {})[v] = qs;
    if (meta && meta.t) (C.titles[year] = C.titles[year] || {})[v] = meta.t;
    if (!(window.I18N && I18N.add)) return;
    var k = [], u = [];
    qs.forEach(function (x) {
      if (x.uq) { k.push(x.q); u.push(x.uq); }
      (x.uo || []).forEach(function (o, j) { if (o && x.o[j] != null && o !== x.o[j]) { k.push(x.o[j]); u.push(o); } });
    });
    if (k.length) I18N.add('uz', k, u);
  };
  /* узбекский перевод вопросов: js/cert/uz/yГОД.js, по номерам вопросов варианта: [текст, [варианты ответов]], 0 — без перевода */
  C.uzAdd = function (year, v, arr) {
    var qs = (C.data[year] || {})[v]; if (!qs || !(window.I18N && I18N.add)) return;
    var k = [], u = [];
    arr.forEach(function (e, i) {
      var x = qs[i]; if (!x || !e) return;
      if (e[0] && !x.uq) { k.push(x.q); u.push(e[0]); }
      (e[1] || []).forEach(function (o, j) { if (o && x.o && x.o[j] != null) { k.push(x.o[j]); u.push(o); } });
    });
    if (k.length) I18N.add('uz', k, u);
  };
  C.variant = function (year, v) { return (C.data[year] || {})[v] || null; };
  /* номера вариантов (или тем) года по порядку; год-«сборник по темам» помечается C.topicsYear(2019) */
  C.list = function (year) { return Object.keys(C.data[year] || {}).map(Number).sort(function (a, b) { return a - b; }); };
  C.topicsYear = function (year) { C.kind[year] = 'topics'; };
  C.isTopics = function (year) { return C.kind[year] === 'topics'; };
  C.title = function (year, v) { return (C.titles[year] || {})[v] || ''; };
  C.name = function (year, v) { return C.isTopics(year) ? (__(C.title(year, v)) || __('Тема') + ' ' + v) : __('Вариант') + ' ' + v; };
  C.total = function (year) { return C.list(year).reduce(function (n, v) { return n + C.data[year][v].length; }, 0); };
  C.ready = function (year) { var d = C.data[year] || {}, n = 0; for (var v = 1; v <= C.VARIANTS; v++) if (d[v] && d[v].length) n++; return n; };
  var L = ['A', 'B', 'C', 'D', 'E'];
  var esc = function (s) { return String(s == null ? '' : s); };   /* тексты вопросов — свои данные сайта, в них разрешена разметка формул */
  /* короткая запись формул в данных: H_2SO_4 → H<sub>2</sub>SO<sub>4</sub>, CO_3^{2-} → …<sup>2−</sup>, _{n} и ^{…} — любые;
     «->» → стрелка, «<=>» → обратимая; [[+Zn]] — подпись над стрелкой схемы превращений */
  var fmt = C.fmt = function (t) {
    return String(t)
      .replace(/\[\[([^\]]+)\]\]/g, '<span class="cert-ar"><small>$1</small>⟶</span>')
      .replace(/<=>/g, '⇄').replace(/->/g, '→')
      .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/_(\d+)/g, '<sub>$1</sub>')
      .replace(/\^\{([^}]*)\}/g, function (m, x) { return '<sup>' + x.replace(/-/g, '−') + '</sup>'; });
  };

  /* список годов. На большом экране при наведении (или нажатии) год выделяется и под ним раскрываются 5 вариантов;
     на телефоне нажатие открывает отдельную страницу года, как раньше. */
  /* годы, по которым варианты есть, но ещё не добавлены: обычная карточка, внутри «Пока вопросов нет» */
  C.PLANNED = [2023, 2024];
  C.planned = function (y) { return C.PLANNED.indexOf(y) >= 0; };
  C.years = function () {
    return '<div class="cert-grid cert-years">' + C.YEARS.map(function (y) {
      var vs = C.list(y);
      if (!vs.length && C.planned(y)) return '<div class="cert-yr soon"><a class="cert-card yr" href="#/d/' + y + '"><b>' + y + '</b></a></div>';
      if (!vs.length) return '<div class="cert-yr none"><span class="cert-card yr" aria-disabled="true"><b>' + y + '</b><small>' + __('нет вариантов') + '</small></span></div>';
      if (C.isTopics(y)) return '<div class="cert-yr tpc"><a class="cert-card yr" href="#/d/' + y + '"><b>' + y + '</b></a></div>';
      var pop = vs.map(function (v) { var t = C.title(y, v);
        return '<a href="#/d/' + y + '/' + v + '"><b>' + __('Вариант') + ' ' + v + '</b><span>' + (t ? __(t) + ' · ' : '') + C.data[y][v].length + ' ' + __('вопросов') + '</span></a>'; }).join('');
      return '<div class="cert-yr"><a class="cert-card yr" href="#/d/' + y + '"><b>' + y + '</b></a><div class="cert-pop"><div class="cert-pop-h">' + y + '</div>' + pop + '</div></div>';
    }).join('') + '</div>';
  };
  var big = function () { return window.matchMedia && matchMedia('(min-width:901px)').matches; };
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.cert-yr:not(.tpc):not(.none):not(.soon)>.yr, .cert-pop-h') : null, open = document.querySelectorAll('.cert-yr.open');
    if (t && big()) { e.preventDefault(); var box = t.parentNode, was = box.classList.contains('open');
      for (var i = 0; i < open.length; i++) open[i].classList.remove('open');
      if (!was) box.classList.add('open'); return; }
    if (!(e.target.closest && e.target.closest('.cert-yr'))) for (var j = 0; j < open.length; j++) open[j].classList.remove('open');
  });
  /* варианты одного года */
  C.variants = function (year) {
    var tp = C.isTopics(year);
    if (!C.list(year).length) return '<div class="card" style="margin-top:14px"><p class="muted" style="margin:0">' + __('Пока вопросов нет.') + '</p></div>';
    return '<div class="cert-grid' + (tp ? ' cert-topics' : '') + '">' + C.list(year).map(function (v) {
      var t = C.title(year, v), n = C.data[year][v].length + ' ' + __('вопросов');
      return '<a class="cert-card' + (tp ? ' tp' : '') + '" href="#/d/' + year + '/' + v + '">' + (tp ? '<em>' + v + '</em><b>' + __(t) + '</b><span>' + n + '</span>' :
        '<b>' + __('Вариант') + ' ' + v + '</b><span>' + (t ? __(t) + ' · ' : '') + n + '</span>') + '</a>';
    }).join('') + '</div>';
  };
  /* вопросы варианта: по порядку, с вариантами ответов */
  C.questions = function (year, v) {
    var qs = C.variant(year, v);
    if (!qs) return '<div class="card"><p class="muted" style="margin:0">' + __('Этот вариант пока готовится.') + '</p></div>';
    return '<ol class="cert-qs">' + qs.map(function (x, i) {
      return '<li class="cert-q"><div class="cert-qh"><span class="cert-n">' + (i + 1) + '</span><div class="cert-qt">' + fmt(__(esc(x.q))) + (x.img ? '<img class="cert-img" src="' + x.img + '" alt="" loading="lazy">' : '') + '</div></div>' +
        '<ul class="cert-opts">' + (x.o || []).map(function (o, j) { return '<li><b>' + L[j] + ')</b> <span>' + fmt(__(esc(o))) + '</span></li>'; }).join('') + '</ul></li>';
    }).join('') + '</ol>';
  };
})();
