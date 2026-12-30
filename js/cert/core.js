/* Раздел D — подготовка к национальному сертификату: тесты прошлых лет.
   Годы → варианты (по 36 вопросов) → вопросы с вариантами ответов. Решений и отметок «верно/неверно» нет (так решил учитель).
   Данные одного года лежат в js/cert/yYYYY.js и добавляются так:
     CERT.add(2004, 1, [ { q: 'текст вопроса', o: ['вариант A', 'вариант B', 'вариант C', 'вариант D'] }, … ]);
   Текст вопроса может содержать <sub>, <sup>, <br>, <b>, <i>. Перевод на узбекский — через словарь (__()), как у тем. */
(function () {
  /* подписи раздела на узбекском (сами вопросы пока только на русском) */
  if (window.I18N && I18N.add) I18N.add('uz',
    ['Подготовка к сертификату', 'Варианты 2004–2026 годов, сертификационные варианты.', 'Варианты 2004–2026 годов и сертификационные варианты. Выберите год, затем вариант.', 'Выберите вариант.',
     'Готово вариантов:', 'готовится', 'Вариант', 'вопросов', 'Этот вариант пока готовится.', 'Все варианты', 'Сертификат'],
    ['Sertifikatga tayyorgarlik', '2004–2026-yillar variantlari, sertifikat variantlari.', '2004–2026-yillar variantlari va sertifikat variantlari. Avval yilni, soʻng variantni tanlang.', 'Variantni tanlang.',
     'Tayyor variantlar:', 'tayyorlanmoqda', 'Variant', 'ta savol', 'Bu variant hali tayyorlanmoqda.', 'Barcha variantlar', 'Sertifikat']);
  var C = window.CERT = { YEARS: (function () { var a = []; for (var y = 2004; y <= 2026; y++) a.push(y); return a; })(), VARIANTS: 5, data: {} };
  /* у вопроса может быть узбекский оригинал: uq — текст, uo — варианты; он попадает в словарь, и при UZ показывается он */
  C.add = function (year, v, qs) {
    (C.data[year] = C.data[year] || {})[v] = qs;
    if (!(window.I18N && I18N.add)) return;
    var k = [], u = [];
    qs.forEach(function (x) {
      if (x.uq) { k.push(x.q); u.push(x.uq); }
      (x.uo || []).forEach(function (o, j) { if (o && x.o[j] != null && o !== x.o[j]) { k.push(x.o[j]); u.push(o); } });
    });
    if (k.length) I18N.add('uz', k, u);
  };
  C.variant = function (year, v) { return (C.data[year] || {})[v] || null; };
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
  C.years = function () {
    return '<div class="cert-grid cert-years">' + C.YEARS.map(function (y) {
      var pop = '';
      for (var v = 1; v <= C.VARIANTS; v++) { var qs = C.variant(y, v);
        pop += '<a href="#/d/' + y + '/' + v + '"><b>' + __('Вариант') + ' ' + v + '</b><span>' + (qs ? qs.length : 36) + ' ' + __('вопросов') + '</span></a>'; }
      return '<div class="cert-yr"><a class="cert-card yr" href="#/d/' + y + '"><b>' + y + '</b></a><div class="cert-pop"><div class="cert-pop-h">' + y + '</div>' + pop + '</div></div>';
    }).join('') + '</div>';
  };
  var big = function () { return window.matchMedia && matchMedia('(min-width:901px)').matches; };
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.cert-yr>.yr, .cert-pop-h') : null, open = document.querySelectorAll('.cert-yr.open');
    if (t && big()) { e.preventDefault(); var box = t.parentNode, was = box.classList.contains('open');
      for (var i = 0; i < open.length; i++) open[i].classList.remove('open');
      if (!was) box.classList.add('open'); return; }
    if (!(e.target.closest && e.target.closest('.cert-yr'))) for (var j = 0; j < open.length; j++) open[j].classList.remove('open');
  });
  /* варианты одного года */
  C.variants = function (year) {
    var h = '<div class="cert-grid">';
    for (var v = 1; v <= C.VARIANTS; v++) {
      var qs = C.variant(year, v);
      h += '<a class="cert-card" href="#/d/' + year + '/' + v + '"><b>' + __('Вариант') + ' ' + v + '</b><span>' + (qs ? qs.length : 36) + ' ' + __('вопросов') + '</span></a>';
    }
    return h + '</div>';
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
