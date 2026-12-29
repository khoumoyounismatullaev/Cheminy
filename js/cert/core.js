/* Раздел D — подготовка к национальному сертификату: тесты прошлых лет.
   Годы → варианты → вопросы с вариантами ответов. Решений и отметок «верно/неверно» нет (так решил учитель).
   Данные одного года лежат в js/cert/yYYYY.js и добавляются так:
     CERT.add(2004, 1, [ { q: 'текст вопроса', o: ['вариант A', 'вариант B', 'вариант C', 'вариант D'] }, … ]);
   Текст вопроса может содержать <sub>, <sup>, <br>, <b>, <i>. Перевод на узбекский — через словарь (__()), как у тем. */
(function () {
  /* подписи раздела на узбекском (сами вопросы пока только на русском) */
  if (window.I18N && I18N.add) I18N.add('uz',
    ['Подготовка к национальному сертификату', 'Варианты 2004–2026 годов, сертификационные варианты.', 'Варианты 2004–2026 годов и сертификационные варианты. Выберите год, затем вариант.', 'Выберите вариант.',
     'Готово вариантов:', 'готовится', 'Вариант', 'вопросов', 'Этот вариант пока готовится.', 'Все варианты', 'Сертификат'],
    ['Milliy sertifikatga tayyorgarlik', '2004–2026-yillar variantlari, sertifikat variantlari.', '2004–2026-yillar variantlari va sertifikat variantlari. Avval yilni, soʻng variantni tanlang.', 'Variantni tanlang.',
     'Tayyor variantlar:', 'tayyorlanmoqda', 'Variant', 'ta savol', 'Bu variant hali tayyorlanmoqda.', 'Barcha variantlar', 'Sertifikat']);
  var C = window.CERT = { YEARS: (function () { var a = []; for (var y = 2004; y <= 2026; y++) a.push(y); return a; })(), VARIANTS: 5, data: {} };
  C.add = function (year, v, qs) { (C.data[year] = C.data[year] || {})[v] = qs; };
  C.variant = function (year, v) { return (C.data[year] || {})[v] || null; };
  C.ready = function (year) { var d = C.data[year] || {}, n = 0; for (var v = 1; v <= C.VARIANTS; v++) if (d[v] && d[v].length) n++; return n; };
  var L = ['A', 'B', 'C', 'D', 'E'];
  var esc = function (s) { return String(s == null ? '' : s); };   /* тексты вопросов — свои данные сайта, в них разрешена разметка формул */

  /* список годов */
  C.years = function () {
    return '<div class="cert-grid">' + C.YEARS.map(function (y) {
      var n = C.ready(y);
      return '<a class="cert-card' + (n ? '' : ' soon') + '" href="#/d/' + y + '"><b>' + y + '</b><span>' +
        (n ? __('Готово вариантов:') + ' ' + n + '/' + C.VARIANTS : __('готовится')) + '</span></a>';
    }).join('') + '</div>';
  };
  /* варианты одного года */
  C.variants = function (year) {
    var h = '<div class="cert-grid">';
    for (var v = 1; v <= C.VARIANTS; v++) {
      var qs = C.variant(year, v);
      h += '<a class="cert-card' + (qs ? '' : ' soon') + '" href="#/d/' + year + '/' + v + '"><b>' + __('Вариант') + ' ' + v + '</b><span>' +
        (qs ? qs.length + ' ' + __('вопросов') : __('готовится')) + '</span></a>';
    }
    return h + '</div>';
  };
  /* вопросы варианта: по порядку, с вариантами ответов */
  C.questions = function (year, v) {
    var qs = C.variant(year, v);
    if (!qs) return '<div class="card"><p class="muted" style="margin:0">' + __('Этот вариант пока готовится.') + '</p></div>';
    return '<ol class="cert-qs">' + qs.map(function (x, i) {
      return '<li class="cert-q"><div class="cert-qh"><span class="cert-n">' + (i + 1) + '</span><div class="cert-qt">' + __(esc(x.q)) + '</div></div>' +
        '<ul class="cert-opts">' + (x.o || []).map(function (o, j) { return '<li><b>' + L[j] + ')</b> <span>' + __(esc(o)) + '</span></li>'; }).join('') + '</ul></li>';
    }).join('') + '</ol>';
  };
})();
