/* Движок тестов: сборка варианта, проверка ответов, подсчёт баллов.
   Вариант: 10 лёгких (по 1 баллу) + 10 средних (по 2) + 10 сложных (по 3) = 60 баллов,
   плюс 5 открытых вопросов из 3, 3, 3, 4 и 4 пунктов (по 1 баллу за пункт) = 17 баллов. Всего 77. */
window.TESTS = (function () {
  var X = { DEFAULT_MINUTES: 70, MAX: 77, CLOSED_MAX: 60, OPEN_MAX: 17 };

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }

  X.hasBank = function (tid) { var b = window.BANKS && window.BANKS[tid]; return !!(b && b.closed && b.closed.length >= 30 && b.open && b.open.length >= 5); };

  /* Собирает один вариант теста. В нём лежит всё, что нужно для разбора (тексты, ответы, пояснения). */
  X.build = function (tid) {
    var b = window.BANKS[tid], items = [], n = 0, per = b.per || 10;
    [1, 2, 3].forEach(function (lv) {
      pick(b.closed.filter(function (q) { return q.level === lv; }), per).forEach(function (q) {
        var v = Math.floor(Math.random() * q.variants.length);
        var base = [q.correct].concat(q.wrong), ord = shuffle(base.map(function (_, i) { return i; }));
        n++;
        /* vi и ord позволяют заново собрать тексты на другом языке (смена языка во время теста) */
        items.push({ n: n, kind: 'closed', id: q.id, level: lv, points: q.points, text: q.variants[v], vi: v, ord: ord, opts: ord.map(function (i) { return base[i]; }), right: ord.indexOf(0), explain: q.explain });
      });
    });
    var three = pick(b.open.filter(function (q) { return q.parts.length === 3; }), 3), four = pick(b.open.filter(function (q) { return q.parts.length === 4; }), 2);
    three.concat(four).forEach(function (q) {
      n++;
      items.push({ n: n, kind: 'open', id: q.id, points: q.parts.length, text: q.text, unordered: !!q.unordered, loose: !!b.loose, parts: q.parts.map(function (p) { return { label: p.label, accept: p.accept }; }) });
    });
    return items;
  };

  /* ---- нормализация открытых ответов ---- */
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  var SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  X.norm = function (s, loose) {
    s = String(s == null ? '' : s).toLowerCase().replace(/ё/g, __('е'));
    /* история: апострофы узбекской латиницы, дефисы, кавычки и слова «г.»/«год» не важны */
    if (loose) s = s.replace(/[ʻʼ‘’`´'"«»„“”−–—-]/g, '').replace(/(\d)\s*(-?yil(da|i)?|-?й|г\.?|года?|году)$/, '$1').replace(/^(в|в\s)\s*(?=\d)/, '');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, function (m) { return '^' + m.split('').map(function (c) { return SUP[c]; }).join(''); });
    s = s.replace(/[₀-₉]/g, function (c) { return SUB[c]; });
    s = s.replace(/[−–—]/g, '-').replace(/[×·х]/g, '*').replace(/,/g, '.').replace(/\s+/g, '').replace(/[«»"'.;:]+$/g, '');
    return s;
  };
  function num(s) {
    var m = /^([+-]?\d*\.?\d+)(?:\*10\^([+-]?\d+)|e([+-]?\d+))?$/.exec(s);
    if (!m) return null;
    return parseFloat(m[1]) * Math.pow(10, parseInt(m[2] || m[3] || '0', 10));
  }
  function same(a, b) {
    if (a === b) return true;
    var x = num(a), y = num(b);
    return x !== null && y !== null && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  }
  X.matches = function (given, accept, loose) {
    var g = X.norm(given, loose); if (!g) return false;
    return accept.some(function (a) { return same(g, X.norm(a, loose)); });
  };

  /* Возвращает массив true/false по пунктам открытого вопроса */
  X.gradeOpen = function (item, ans) {
    ans = ans || [];
    if (!item.unordered) return item.parts.map(function (p, i) { return X.matches(ans[i], p.accept, item.loose); });
    var pool = []; item.parts.forEach(function (p) { p.accept.forEach(function (a) { if (pool.indexOf(a) < 0) pool.push(a); }); });
    var used = {};
    return item.parts.map(function (p, i) {
      var g = X.norm(ans[i], item.loose); if (!g) return false;
      for (var k = 0; k < pool.length; k++) { if (!used[k] && same(g, X.norm(pool[k], item.loose))) { used[k] = 1; return true; } }
      return false;
    });
  };

  /* Подсчёт: answers = { '1': 2, ..., '31': ['17','17','18'] }, overrides = { '31.0': true/false } */
  X.grade = function (items, answers, overrides) {
    overrides = overrides || {};
    var out = { score: 0, closed: 0, open: 0, byLevel: { 1: { got: 0, max: 0 }, 2: { got: 0, max: 0 }, 3: { got: 0, max: 0 } }, rows: [] };
    items.forEach(function (it) {
      var a = answers[it.n], row = { n: it.n, kind: it.kind };
      if (it.kind === 'closed') {
        var answered = a !== undefined && a !== null, ok = answered && a === it.right;
        row.answered = answered; row.ok = ok; row.got = ok ? it.points : 0; row.max = it.points;
        out.closed += row.got; out.byLevel[it.level].max += it.points; out.byLevel[it.level].got += row.got;
      } else {
        var auto = X.gradeOpen(it, a), parts = auto.map(function (v, i) { var k = it.n + '.' + i; return overrides.hasOwnProperty(k) ? !!overrides[k] : v; });
        row.auto = auto; row.parts = parts; row.answered = (a || []).some(function (x) { return String(x || '').trim(); });
        row.got = parts.filter(Boolean).length; row.max = it.points; row.ok = row.got === row.max;
        out.open += row.got;
      }
      out.score += row.got; out.rows.push(row);
    });
    out.max = items.reduce(function (s, it) { return s + it.points; }, 0);
    out.percent = out.max ? out.score / out.max * 100 : 0;
    return out;
  };

  /* Цвет результата: от 86% зелёный, 66–85,9 жёлтый, 30–65,9 красный, меньше 30 серый */
  X.band = function (p) { return p >= 86 ? 'g' : p >= 66 ? 'y' : p >= 30 ? 'r' : 'n'; };
  /* Перевод готового варианта на текущий язык: тексты берутся из банка по id, порядок ответов сохраняется. */
  function findQ(id) {
    for (var t in (window.BANKS || {})) { var b = window.BANKS[t], all = (b.closed || []).concat(b.open || []); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; }
    return null;
  }
  X.localize = function (items) {
    if (!items) return items;
    return items.map(function (it) {
      var q = it && it.id ? findQ(it.id) : null; if (!q) return it;
      var c = Object.assign({}, it);
      if (it.kind === 'closed') {
        if (!it.ord || it.vi == null) return it;
        var base = [q.correct].concat(q.wrong);
        c.text = q.variants[it.vi] || q.variants[0]; c.opts = it.ord.map(function (i) { return base[i]; }); c.right = it.ord.indexOf(0); c.explain = q.explain;
      } else if (q.parts && it.parts && q.parts.length === it.parts.length) {
        c.text = q.text; c.parts = q.parts.map(function (p) { return { label: p.label, accept: p.accept }; }); if (q.loose) c.loose = true;
      }
      return c;
    });
  };
  X.fmtPct = function (p) { var t = (Math.round(p * 10) / 10).toString(); return (window.I18N && I18N.lang === 'en' ? t : t.replace('.', ',')) + '%'; };
  X.fmtDur = function (sec, full) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + __(' мин ') + (s < 10 ? '0' : '') + s + (full ? ' ' + __('секунд') : __(' с')); };
  return X;
})();
