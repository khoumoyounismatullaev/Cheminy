/* Языки сайта: узбекский (латиница), русский, английский. Язык хранится в браузере и сохраняется между заходами.
   Текст по умолчанию написан по-русски; __('русская фраза') возвращает перевод, а если перевода нет, русский текст. */
(function () {
  var LANGS = ['uz', 'ru', 'en'], lang = 'ru', D = { uz: {}, en: {} };
  try { var s = localStorage.getItem('cheminy_lang'); if (LANGS.indexOf(s) >= 0) lang = s; } catch (e) {}
  var I = window.I18N = { lang: lang, loc: { ru: 'ru-RU', uz: 'en-GB', en: 'en-GB' }[lang] };
  /* В узбекском браузерные данные не знают названий месяцев, поэтому берём формат en-GB и подменяем названия месяцев.
     Подмена стоит всегда, но работает только когда выбран узбекский: язык можно менять без перезагрузки. */
  var ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      MU = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
      MS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
      WL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      WU = ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];
  ['toLocaleString', 'toLocaleDateString'].forEach(function (fn) {
    var orig = Date.prototype[fn];
    Date.prototype[fn] = function () {
      var r = orig.apply(this, arguments);
      if (lang !== 'uz') return r;
      for (var i = 0; i < 12; i++) r = r.replace(ML[i], MU[i]).replace(new RegExp('\\b' + ML[i].slice(0, 3) + '(t)?\\b'), MS[i]);
      for (var w = 0; w < 7; w++) r = r.replace(WL[w], WU[w]);
      return r;
    };
  });
  I.add = function (l, arr, vals) { caches = {}; cache = caches[lang] = {}; for (var i = 0; i < arr.length; i++) if (vals[i]) D[l][arr[i]] = vals[i]; };
  /* длинные тексты пишутся сразу на трёх языках: I18N.pick({ ru: '…', uz: '…', en: '…' }) */
  I.pick = function (o) { return o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : o.ru); };
  I.has = function (s) { return lang === 'ru' || D[lang][s] != null; };
  I.dict = D;
  /* Переводятся куски текста между тегами и кавычками, поэтому html-разметка внутри фраз не страдает. */
  var RUN = /[^<>"]*[А-Яа-яЁё][^<>"]*/g, caches = {}, cache = caches[lang] = {};
  window.__ = function (s) {
    if (lang === 'ru') return s;
    var c = cache[s]; if (c != null) return c;
    var d = D[lang], out = d[s] != null ? d[s] : s.replace(RUN, function (run) {
      var k = run.trim(); if (!k) return run;
      var m = d[k]; if (m == null) return run;
      var a = run.indexOf(k); return run.slice(0, a) + m + run.slice(a + k.length);
    });
    cache[s] = out;
    return out;
  };
  /* Файлы с учебными текстами (темы, рисунки, банки вопросов…) переводятся при загрузке.
     I18N.data(fn) запускает такой файл сразу и запоминает его, чтобы пересобрать при смене языка.
     I18N.on(fn) вызывается после смены языка: так приложение перерисовывает текущую страницу. */
  var builders = [], listeners = [], lazy = {};
  /* I18N.data(fn, ключ): с ключом файл пересобирается не сразу, а только когда понадобится (I18N.need(ключ)).
     Так банки вопросов переводятся, лишь когда открывают тест, и смена языка не тормозит. */
  I.data = function (fn, key) { if (key) { lazy[key] = { fn: fn, lang: lang }; fn(); return; } builders.push(fn); fn(); };
  I.need = function (key) { var x = lazy[key]; if (x && x.lang !== lang) { x.lang = lang; try { x.fn(); } catch (e) { if (window.console) console.error(e); } } };
  I.on = function (fn) { listeners.push(fn); };
  /* выполнить fn так, будто выбран язык l (язык сайта не меняется): нужно, чтобы узнать, на каком языке сохранён старый тест */
  I.inLang = function (l, fn) { var pl = lang, pc = cache; lang = l; cache = caches[l] || (caches[l] = {}); try { return fn(); } finally { lang = pl; cache = pc; } };
  I.cur = function () { return lang; };   /* текущий язык сборки (учитывает inLang) */
  I.lazyFn = function (key) { return lazy[key] ? lazy[key].fn : null; };
  function marks() {
    document.documentElement.lang = lang;
    document.title = __('Химия') + ' · Cheminy';
    [].forEach.call(document.querySelectorAll('[data-lang]'), function (b) { var on = b.dataset.lang === lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  /* Смена языка без перезагрузки: страница сразу перерисовывается на новом языке. */
  I.set = function (l) {
    if (LANGS.indexOf(l) < 0 || l === lang) return;
    try { localStorage.setItem('cheminy_lang', l); } catch (e) {}
    lang = I.lang = l; I.loc = { ru: 'ru-RU', uz: 'en-GB', en: 'en-GB' }[l]; cache = caches[l] || (caches[l] = {});
    builders.forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } });
    marks();
    listeners.forEach(function (fn) { try { fn(l); } catch (e) { if (window.console) console.error(e); } });
  };
  marks();
  document.addEventListener('DOMContentLoaded', marks);
  function bar() {
    var b = document.createElement('div'); b.className = 'langbar'; b.id = 'langbar'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Language');
    b.innerHTML = [['uz', 'UZ'], ['ru', 'RU'], ['en', 'EN']].map(function (x) { return '<button type="button" data-lang="' + x[0] + '"' + (x[0] === lang ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x[1] + '</button>'; }).join('');
    b.addEventListener('click', function (e) { var t = e.target.closest('[data-lang]'); if (t) I.set(t.dataset.lang); });
    document.body.appendChild(b);
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.langtop [data-lang]'); if (t) I.set(t.dataset.lang); });
  if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar);
})();
