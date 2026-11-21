/* Языки сайта: узбекский (латиница), русский, английский. Язык хранится в браузере и сохраняется между заходами.
   Текст по умолчанию написан по-русски; __('русская фраза') возвращает перевод, а если перевода нет, русский текст. */
(function () {
  var LANGS = ['uz', 'ru', 'en'], lang = 'ru', D = { uz: {}, en: {} };
  try { var s = localStorage.getItem('cheminy_lang'); if (LANGS.indexOf(s) >= 0) lang = s; } catch (e) {}
  var I = window.I18N = { lang: lang, loc: { ru: 'ru-RU', uz: 'en-GB', en: 'en-GB' }[lang] };
  /* В узбекском браузерные данные не знают названий месяцев, поэтому берём формат en-GB и подменяем названия месяцев. */
  if (lang === 'uz') {
    var ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        MU = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
        MS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
    ['toLocaleString', 'toLocaleDateString'].forEach(function (fn) {
      var orig = Date.prototype[fn];
      Date.prototype[fn] = function () {
        var r = orig.apply(this, arguments);
        for (var i = 0; i < 12; i++) r = r.replace(ML[i], MU[i]).replace(new RegExp('\\b' + ML[i].slice(0, 3) + '(t)?\\b'), MS[i]);
        return r;
      };
    });
  }
  I.add = function (l, arr, vals) { cache = {}; for (var i = 0; i < arr.length; i++) if (vals[i]) D[l][arr[i]] = vals[i]; };
  I.has = function (s) { return lang === 'ru' || D[lang][s] != null; };
  I.dict = D;
  /* Переводятся куски текста между тегами и кавычками, поэтому html-разметка внутри фраз не страдает. */
  var RUN = /[^<>"]*[А-Яа-яЁё][^<>"]*/g, cache = {};
  window.__ = function (s) {
    if (lang === 'ru') return s;
    var c = cache[s]; if (c != null) return c;
    var d = D[lang], out = d[s] != null ? d[s] : s.replace(RUN, function (run) {
      var k = run.trim(); if (!k) return run;
      var m = d[k]; if (m == null) return run;
      var a = run.indexOf(k); return run.slice(0, a) + m + run.slice(a + k.length);
    });
    if (Object.keys(cache).length < 4000) cache[s] = out;
    return out;
  };
  I.set = function (l) {
    if (LANGS.indexOf(l) < 0 || l === lang) return;
    try { localStorage.setItem('cheminy_lang', l); sessionStorage.setItem('cheminy_nosplash', '1'); } catch (e) {}
    location.reload();
  };
  document.documentElement.lang = lang;
  document.title = __('Химия') + ' · Cheminy';
  function bar() {
    var b = document.createElement('div'); b.className = 'langbar'; b.id = 'langbar'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Language');
    b.innerHTML = [['uz', 'UZ'], ['ru', 'RU'], ['en', 'EN']].map(function (x) { return '<button type="button" data-lang="' + x[0] + '"' + (x[0] === lang ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x[1] + '</button>'; }).join('');
    b.addEventListener('click', function (e) { var t = e.target.closest('[data-lang]'); if (t) I.set(t.dataset.lang); });
    document.body.appendChild(b);
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.langtop [data-lang]'); if (t) I.set(t.dataset.lang); });
  if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar);
})();
