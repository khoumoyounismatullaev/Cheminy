/* Движок тестов: сборка варианта, проверка ответов, подсчёт баллов.
   Вариант: 10 лёгких (по 1 баллу) + 10 средних (по 2) + 10 сложных (по 3) = 60 баллов,
   плюс 5 открытых вопросов: 31-й стоит 3 балла, 32-й 3, 33-й 4, 34-й 5, 35-й 5 = 20 баллов. Всего 80.
   В открытом вопросе 3 или 4 пункта; балл даётся пропорционально верным пунктам и округляется вниз
   (все пункты верны = полный балл). В старых попытках у вопроса points = числу пунктов, поэтому они считаются как раньше. */
window.TESTS = (function () {
  var X = { DEFAULT_MINUTES: 70, MAX: 80, CLOSED_MAX: 60, OPEN_MAX: 20, OPEN_POINTS: [3, 3, 4, 5, 5] };

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }

  X.hasBank = function (tid) { var b = window.BANKS && window.BANKS[tid]; if (b && b.fmt === 'c') return !!(b.closed && b.closed.length >= 30 && b.open && b.open.length >= 5); if (b && b.combo) return !!(b.closed && b.closed.length >= 35); return !!(b && b.closed && b.closed.length >= 30 && b.open && b.open.length >= 5); };
  /* Комбинированный раздел: 50 задач из книги, в попытку 35 разных, все закрытые.
     10 лёгких по 1 баллу, 10 средних по 2, 15 сложных: 21–30 по 3 балла, 31–35 по 3, 3, 4, 5, 5. Итого те же 80 баллов. */
  X.COMBO_PLAN = [[1, 10], [2, 10], [3, 15]];
  function buildCombo(b) {
    var items = [], n = 0, used = {};
    X.COMBO_PLAN.forEach(function (pl) {
      var lv = pl[0], pool = b.closed.filter(function (q) { return q.level === lv && !used[q.id]; }), got = pick(pool, pl[1]);
      /* если задач какого-то уровня не хватает, добираем из соседних, но без повторов */
      if (got.length < pl[1]) got = got.concat(pick(b.closed.filter(function (q) { return q.level !== lv && got.indexOf(q) < 0 && !used[q.id]; }), pl[1] - got.length));
      got.forEach(function (q) {
        used[q.id] = 1; n++;
        var v = Math.floor(Math.random() * q.variants.length), base = [q.correct].concat(q.wrong), ord = shuffle(base.map(function (_, i) { return i; }));
        var pts = n <= 10 ? 1 : n <= 20 ? 2 : n <= 30 ? 3 : X.OPEN_POINTS[n - 31];
        items.push({ n: n, kind: 'closed', id: q.id, level: n <= 10 ? 1 : n <= 20 ? 2 : 3, points: pts, text: q.variants[v], vi: v, ord: ord, opts: ord.map(function (i) { return base[i]; }), right: ord.indexOf(0), explain: q.explain });
      });
    });
    return items;
  }

  /* Раздел C (неорганика): банк темы — 70 закрытых и 30 открытых вопросов.
     В попытке 30 карточек по 2 балла (10 лёгких, 10 средних, 10 сложных; если какого-то уровня мало, добираем из других)
     и 5 задач по 8 баллов. Всего 100 баллов. */
  X.C_CLOSED = 2; X.C_OPEN = 8;
  function buildC(b) {
    var items = [], n = 0, used = {};
    [1, 2, 3].forEach(function (lv) {
      var got = pick(b.closed.filter(function (q) { return q.level === lv && !used[q.id]; }), 10);
      if (got.length < 10) got = got.concat(pick(b.closed.filter(function (q) { return got.indexOf(q) < 0 && !used[q.id] && q.level !== lv; }), 10 - got.length));
      got.forEach(function (q) { used[q.id] = 1; });
      got.forEach(function (q) {
        n++;
        var v = Math.floor(Math.random() * q.variants.length), base = [q.correct].concat(q.wrong), ord = shuffle(base.map(function (_, i) { return i; }));
        items.push({ n: n, kind: 'closed', id: q.id, level: q.level, points: X.C_CLOSED, text: q.variants[v], vi: v, ord: ord, opts: ord.map(function (i) { return base[i]; }), right: ord.indexOf(0), explain: q.explain });
      });
    });
    pick(b.open, 5).forEach(function (q) {
      n++;
      items.push({ n: n, kind: 'open', id: q.id, points: X.C_OPEN, text: q.text, unordered: !!q.unordered, loose: false, parts: q.parts.map(function (p) { return { label: p.label, accept: p.accept }; }) });
    });
    return items;
  }

  /* Собирает один вариант теста. В нём лежит всё, что нужно для разбора (тексты, ответы, пояснения). */
  X.build = function (tid) {
    if (window.I18N) I18N.need('bank:' + tid);   /* банк переводится на текущий язык только сейчас */
    var b = window.BANKS[tid], items = [], n = 0, per = b.per || 10;
    if (b.combo) return buildCombo(b);
    if (b.fmt === 'c') return buildC(b);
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
    three.concat(four).forEach(function (q, k) {
      n++;
      items.push({ n: n, kind: 'open', id: q.id, points: X.OPEN_POINTS[k], text: q.text, unordered: !!q.unordered, loose: !!b.loose, parts: q.parts.map(function (p) { return { label: p.label, accept: p.accept }; }) });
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
  /* к русским вариантам ответа добавляем их переводы на uz и en: ученик пишет ответ на языке сайта */
  function acc(list) {
    var D = window.I18N && I18N.dict, out = (list || []).slice();
    /* I18N.ans[язык][русский ответ] — список принимаемых вариантов на этом языке (синонимы, написание с/без ʻ) */
    var AN = window.I18N && I18N.ans || {};
    if (D) (list || []).forEach(function (a) { if (/[А-Яа-яЁё]/.test(a)) ['uz', 'en'].forEach(function (l) {
      var t = D[l] && D[l][a]; if (t != null && out.indexOf(t) < 0) out.push(t);
      ((AN[l] && AN[l][a]) || []).forEach(function (v) { if (out.indexOf(v) < 0) out.push(v); });
    }); });
    return out;
  }
  X.acc = acc;
  X.matches = function (given, accept, loose) {
    var g = X.norm(given, loose); if (!g) return false;
    return acc(accept).some(function (a) { return same(g, X.norm(a, loose)); });
  };

  /* Возвращает массив true/false по пунктам открытого вопроса */
  X.gradeOpen = function (item, ans) {
    ans = ans || [];
    if (!item.unordered) return item.parts.map(function (p, i) { return X.matches(ans[i], p.accept, item.loose); });
    var pool = [], seen = []; item.parts.forEach(function (p) { p.accept.forEach(function (a) { if (seen.indexOf(a) < 0) { seen.push(a); pool.push(acc([a])); } }); });
    var used = {};
    return item.parts.map(function (p, i) {
      var g = X.norm(ans[i], item.loose); if (!g) return false;
      for (var k = 0; k < pool.length; k++) { if (!used[k] && pool[k].some(function (a) { return same(g, X.norm(a, item.loose)); })) { used[k] = 1; return true; } }
      return false;
    });
  };

  /* Подсчёт: answers = { '1': 2, ..., '31': ['17','17','18'] }, overrides = { '31.0': true/false } */
  X.grade = function (items, answers, overrides) {
    overrides = overrides || {};
    var out = { score: 0, closed: 0, open: 0, openMax: 0, byLevel: { 1: { got: 0, max: 0 }, 2: { got: 0, max: 0 }, 3: { got: 0, max: 0 } }, rows: [] };
    items.forEach(function (it) {
      var a = answers[it.n], row = { n: it.n, kind: it.kind };
      if (it.kind === 'closed') {
        var answered = a !== undefined && a !== null, ok = answered && a === it.right;
        row.answered = answered; row.ok = ok; row.got = ok ? it.points : 0; row.max = it.points;
        out.closed += row.got; out.byLevel[it.level].max += it.points; out.byLevel[it.level].got += row.got;
      } else {
        var auto = X.gradeOpen(it, a), parts = auto.map(function (v, i) { var k = it.n + '.' + i; return overrides.hasOwnProperty(k) ? !!overrides[k] : v; });
        row.auto = auto; row.parts = parts; row.answered = (a || []).some(function (x) { return String(x || '').trim(); });
        var right = parts.filter(Boolean).length;
        row.right = right; row.max = it.points; row.ok = right === parts.length;
        row.got = row.ok ? it.points : Math.floor(it.points * right / parts.length + 1e-9);
        out.open += row.got; out.openMax += it.points;
      }
      out.score += row.got; out.rows.push(row);
    });
    out.max = items.reduce(function (s, it) { return s + it.points; }, 0);
    out.percent = out.max ? out.score / out.max * 100 : 0;
    return out;
  };

  /* Цвет результата: от 86% зелёный, 66–85,9 жёлтый, 30–65,9 красный, меньше 30 серый */
  X.band = function (p) { p = X.roundPct(p); return p >= 86 ? 'g' : p >= 66 ? 'y' : p >= 30 ? 'r' : 'n'; };
  /* Перевод готового варианта на текущий язык: тексты берутся из банка по id, порядок ответов сохраняется. */
  function findQ(id) {
    var m = /^[th](\d+)/.exec(String(id)); if (m && window.I18N) I18N.need('bank:' + m[1]);
    for (var t in (window.BANKS || {})) { var b = window.BANKS[t], all = (b.closed || []).concat(b.open || []); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; }
    return null;
  }
  /* банк темы t на языке l (копия, текущий банк не трогаем) */
  var bankCache = {};
  function bankIn(t, l) {
    var k = t + ':' + l; if (bankCache[k]) return bankCache[k];
    var fn = window.I18N && I18N.lazyFn && I18N.lazyFn('bank:' + t); if (!fn) return null;
    var cur = window.BANKS[t]; I18N.inLang(l, fn); var res = window.BANKS[t]; window.BANKS[t] = cur;
    return (bankCache[k] = res);
  }
  /* Старые попытки (до 21.11) не хранят номер варианта (vi) и порядок ответов (ord), только готовые тексты на языке ученика.
     Восстанавливаем их, сравнивая сохранённые тексты с банком на всех трёх языках. */
  function recover(it) {
    var m = /^t(\d+)/.exec(String(it.id)); if (!m || !it.opts) return null;
    var vi = -1, ord = null;
    ['ru', 'uz', 'en'].forEach(function (l) {
      var b = bankIn(m[1], l), q = b && (b.closed || []).filter(function (x) { return x.id === it.id; })[0]; if (!q) return;
      if (vi < 0) vi = q.variants.indexOf(it.text);
      if (!ord) {
        var base = [q.correct].concat(q.wrong), o = it.opts.map(function (s) { return base.indexOf(s); });
        if (o.length === base.length && o.every(function (i, k) { return i >= 0 && o.indexOf(i) === k; })) ord = o;
      }
    });
    return ord ? { vi: Math.max(0, vi), ord: ord } : null;
  }
  X.localize = function (items) {
    if (!items) return items;
    return items.map(function (it) {
      var q = it && it.id ? findQ(it.id) : null; if (!q) return it;
      var c = Object.assign({}, it);
      if (it.kind === 'closed') {
        if (!it.ord || it.vi == null) { var r = recover(it); if (!r) return it; it = Object.assign({}, it, r); c.vi = r.vi; c.ord = r.ord; }
        var base = [q.correct].concat(q.wrong);
        c.text = q.variants[it.vi] || q.variants[0]; c.opts = it.ord.map(function (i) { return base[i]; }); c.right = it.ord.indexOf(0); c.explain = q.explain;
      } else if (q.parts && it.parts && q.parts.length === it.parts.length) {
        c.text = q.text; c.parts = q.parts.map(function (p) { return { label: p.label, accept: p.accept }; }); if (q.loose) c.loose = true;
      }
      return c;
    });
  };
  /* Округление процентов: сначала до десятых; ровно ,5 оставляем (86,5), ,6 и выше — вверх (87), ,4 и ниже — вниз (86). */
  X.roundPct = function (p) { var t = Math.round((+p || 0) * 10), f = Math.floor(t / 10), d = t - f * 10; return d === 5 ? f + 0.5 : d > 5 ? f + 1 : f; };
  X.pctNum = function (p) { var t = String(X.roundPct(p)); return window.I18N && I18N.lang === 'en' ? t : t.replace('.', ','); };
  X.fmtPct = function (p) { return X.pctNum(p) + '%'; };
  X.fmtDur = function (sec, full) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + __(' мин ') + (s < 10 ? '0' : '') + s + (full ? ' ' + __('секунд') : __(' с')); };
  return X;
})();
