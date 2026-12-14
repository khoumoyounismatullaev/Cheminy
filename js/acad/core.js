/* Раздел E «Академическая химия»: реестр статей, оформление «научного журнала», три уровня глубины,
   «Проверь себя» с объяснениями. Статьи лежат в js/acad/a*.js и вызывают ACAD.add({...}).
   Номер статьи n хранится в базе как topic_id = 400 + n (чтение и результат «Проверь себя»). */
(function () {
  var A = window.ACAD = { list: [], byN: {} };
  A.BASE = 400;
  A.add = function (a) { A.list.push(a); A.byN[a.n] = a; A.list.sort(function (x, y) { return x.n - y.n; }); };
  A.blocks = [
    { k: 'phys', t: 'Физическая химия', s: 'Атом, связь, энергия, равновесие, кинетика, электрохимия', ic: 'atom',
      plan: [] },
    { k: 'inorg', t: 'Неорганическая химия', s: 'Решётки, периодичность, переходные металлы, ионы в растворе', ic: 'lattice',
      plan: [] },
    { k: 'org', t: 'Органическая химия', s: 'Механизмы, ароматичность, стереохимия, синтез', ic: 'ring',
      plan: [] },
    { k: 'anal', t: 'Анализ и эксперимент', s: 'Спектроскопия, хроматография, погрешности', ic: 'peaks',
      plan: [] }
  ];
  A.blk = function (k) { return A.blocks.filter(function (b) { return b.k === k; })[0]; };
  A.LV = { 1: 'Школа', 2: 'A Level · олимпиада', 3: 'Вуз' };

  /* ---------- помощники для авторов статей ---------- */
  A.fig = function (n, svg, cap) { return '<figure class="ax-fig"><div class="ax-fig-in">' + svg + '</div><figcaption><b>Рис. ' + n + '.</b> ' + cap + '</figcaption></figure>'; };
  A.box = function (kind, title, html) {
    var ic = { school: '📘', truth: '🔬', olymp: '🏅', myth: '⚠️', think: '💭', key: '🔑', hist: '📜', calc: '🧮' }[kind] || '•';
    return '<div class="ax-box ' + kind + '"><div class="ax-box-h"><span>' + ic + '</span>' + title + '</div><div class="ax-box-b">' + html + '</div></div>';
  };
  A.eq = function (html, note) { return '<div class="ax-eq"><div>' + html + '</div>' + (note ? '<small>' + note + '</small>' : '') + '</div>'; };
  A.table = function (head, rows, cls) {
    return '<div class="ax-tblw"><table class="ax-tbl' + (cls ? ' ' + cls : '') + '"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  A.steps = function (arr) { return '<ol class="ax-steps">' + arr.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; };

  /* ---------- оформление ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function lvChip(l, nm) { return '<span class="ax-lv l' + l + '">' + (nm || A.LV)[l] + '</span>'; }
  A.lvChip = lvChip;
  /* все материалы раздела: статьи + темы курса (для активности, мифов, словаря) */
  A.items = function () { return A.list.concat(A.topics || []); };
  var ICON = {
    atom: '<svg viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="20" cy="20" rx="16" ry="6.5"/><ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(-60 20 20)"/></g><circle cx="20" cy="20" r="3" fill="currentColor"/></svg>',
    lattice: '<svg viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 14l12-6 12 6v14l-12 6-12-6z"/><path d="M8 14l12 6 12-6M20 20v14"/></g><g fill="currentColor"><circle cx="8" cy="14" r="2.4"/><circle cx="20" cy="8" r="2.4"/><circle cx="32" cy="14" r="2.4"/><circle cx="20" cy="20" r="2.4"/><circle cx="8" cy="28" r="2.4"/><circle cx="32" cy="28" r="2.4"/><circle cx="20" cy="34" r="2.4"/></g></svg>',
    ring: '<svg viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 6l12 7v14l-12 7-12-7V13z"/><circle cx="20" cy="20" r="7"/><path d="M32 13l5-3M20 34v4"/></g></svg>',
    peaks: '<svg viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 34h32M4 34V6"/><path d="M6 32c4 0 4-18 7-18s3 18 6 18 3-8 5-8 2 8 4 8 3-24 5-24 2 24 3 24"/></g></svg>'
  };
  A.icon = function (k) { return ICON[k] || ''; };

  function heroArt() {
    return '<svg class="ax-hero-art" viewBox="0 0 400 300" aria-hidden="true"><defs><radialGradient id="axg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b9ffe9" stop-opacity=".9"/><stop offset=".35" stop-color="#3fd2ae" stop-opacity=".35"/><stop offset="1" stop-color="#3fd2ae" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="290" cy="130" r="120" fill="url(#axg)" opacity=".55"/>' +
      '<g fill="none" stroke="#9ff3dc" stroke-width="1.2" opacity=".75"><g class="ax-orb o1"><ellipse cx="290" cy="130" rx="105" ry="34"/><circle cx="395" cy="130" r="4" fill="#d9fff4"/></g>' +
      '<g class="ax-orb o2"><ellipse cx="290" cy="130" rx="105" ry="34" transform="rotate(60 290 130)"/></g><g class="ax-orb o3"><ellipse cx="290" cy="130" rx="105" ry="34" transform="rotate(-60 290 130)"/></g></g>' +
      '<circle cx="290" cy="130" r="9" fill="#e9fff8"/>' +
      '<g class="ax-hf" font-family="JetBrains Mono,monospace" font-size="11" fill="#bdf5e4" opacity=".55"><text x="226" y="290">S = k·ln W</text><text x="300" y="262">[Ar] 3d⁵ 4s¹</text><text x="318" y="30">ψ(n, l, mₗ)</text></g></svg>';
  }

  /* ctx: { me, own, reads[], results[], staff } — данные приходят из app.js */
  A.stat = function (ctx, n) { return stat(ctx, n); };
  function stat(ctx, n) {
    var tid = A.BASE + n, r = (ctx.reads || []).filter(function (x) { return x.topic_id === tid; })[0];
    var rs = (ctx.results || []).filter(function (x) { return x.topic_id === tid; });
    var best = rs.reduce(function (m, x) { return Math.max(m, x.total ? Math.round(100 * x.score / x.total) : 0); }, -1);
    return { opened: !!r, read: !!(r && r.read_at), best: best, tries: rs.length };
  }
  function artCard(ctx, a) {
    var st = stat(ctx, a.n), b = A.blk(a.blk);
    return '<a class="ax-card" href="#/e/a/' + a.n + '"><div class="ax-card-top"><span class="ax-kick">' + esc(b.t) + '</span>' + (st.read ? '<span class="ax-done">✓ прочитано</span>' : st.opened ? '<span class="ax-open">открыто</span>' : '<span class="ax-new">новое</span>') + '</div>' +
      '<h3>' + a.title + '</h3><p>' + a.dek + '</p><div class="ax-card-meta">' + a.levels.map(lvChip).join('') + '<span class="ax-mins">' + a.mins + ' мин</span>' +
      (st.best >= 0 ? '<span class="ax-best">«Проверь себя»: ' + st.best + '%</span>' : '') + '</div></a>';
  }

  A.home = function (ctx) {
    var all = A.items(), nQ = all.reduce(function (s, a) { return s + (a.quiz || []).length + (a.exam || []).length; }, 0), nM = all.reduce(function (s, a) { return s + (a.myths || []).length; }, 0);
    var nT = all.reduce(function (s, a) { return s + (a.terms || []).length; }, 0), nF = all.reduce(function (s, a) { return s + (a.figs || 0); }, 0);
    var first = A.list[0];
    var h = '<div class="ax ax-home"><section class="ax-hero">' + heroArt() + '<div class="ax-hero-in"><span class="ax-hero-k">Раздел E · Cheminy Academic</span><h1>Академическая<br>химия</h1>' +
      '<p>Каждая тема — глубже учебника. Не только «что», но и <i>почему</i>: с выводами, данными, историей открытий и честным разбором школьных упрощений.</p>' +
      '<div class="ax-hero-st"><div><b>' + A.list.length + '</b>статьи</div><div><b>' + (A.topics || []).length + '</b>темы Cambridge</div><div><b>' + nQ + '</b>вопросов и задач</div><div><b>' + nM + '</b>мифов учебника</div><div><b>' + nF + '</b>своих схем</div></div>' +
      (first ? '<a class="ax-cta" href="#/e/a/' + first.n + '">Начать с первой статьи →</a>' : '') + '</div></section>';
    if (A.courseCards) h += A.courseCards(ctx);
    h += '<section class="ax-levels"><h2 class="ax-h2">Три уровня глубины</h2><p class="ax-lead">В каждой статье разделы помечены уровнем. Переключатель «Глубина» скрывает то, что пока рано читать.</p><div class="ax-lvgrid">' +
      '<div class="ax-lvc l1"><b>1</b><h4>Школа</h4><p>Что написано в учебнике и как это понимать правильно.</p></div>' +
      '<div class="ax-lvc l2"><b>2</b><h4>A Level · олимпиада</h4><p>Количественно: данные, расчёты, исключения из правил.</p></div>' +
      '<div class="ax-lvc l3"><b>3</b><h4>Вуз</h4><p>Модели, которыми пользуются учёные, и их границы.</p></div></div></section>';
    var tiles = [
      ['#/e/b/phys', '📄', 'Научные статьи', A.list.length + ' статей в 4 блоках', 1],
      ['#/e/myths', '⚠️', 'Мифы учебника', nM + ' разборов', 1],
      ['#/e/terms', '🔤', 'Словарь RU · UZ · EN', nT + ' терминов', 1],
      ['#/e/lib', '📚', 'Библиотека', (A.lib || []).length + ' проверенных источников', 1],
      ['#/e/x', '🧩', 'Научные задачи', 'с оценкой по шагам', 1],
      ['#/e/m', '🔬', 'Интерактивные модели', 'орбитали, Больцман, равновесие, титрование, цвет', 1],
      ['#/e/lab', '⚗️', 'Виртуальная лаборатория', '4 опыта со случайными образцами', 1],
      ['#/e/q', '💬', 'Вопрос недели', 'научное обсуждение', 1],
      ['#/e/au', '🎓', 'Пространство учителей', 'статьи авторов', 1],
      ['#/e/w', '🏆', 'Задача недели', 'олимпиадный уровень', 1]
    ];
    h += '<section><h2 class="ax-h2">Направления</h2><div class="ax-tiles">' + tiles.map(function (t) {
      var inner = '<span class="ax-ti">' + t[1] + '</span><b>' + t[2] + '</b><small>' + t[3] + '</small>' + (t[4] ? '' : '<span class="ax-soon">скоро</span>');
      return t[4] ? '<a class="ax-tile" href="' + t[0] + '">' + inner + '</a>' : '<div class="ax-tile off">' + inner + '</div>';
    }).join('') + '</div></section>';
    h += '<section><h2 class="ax-h2">Четыре блока</h2><div class="ax-blocks">' + A.blocks.map(function (b) {
      var ready = A.list.filter(function (a) { return a.blk === b.k; });
      return '<a class="ax-blk" href="#/e/b/' + b.k + '"><span class="ax-blk-ic">' + ICON[b.ic] + '</span><div><b>' + b.t + '</b><small>' + b.s + '</small><span class="ax-blk-n">' + ready.length + ' ' + (ready.length % 10 === 1 && ready.length % 100 !== 11 ? 'статья' : ready.length % 10 >= 2 && ready.length % 10 <= 4 && (ready.length % 100 < 10 || ready.length % 100 >= 20) ? 'статьи' : 'статей') + (b.plan.length ? ' · ' + b.plan.length + ' в работе' : '') + '</span></div></a>';
    }).join('') + '</div></section>';
    if (A.list.length) h += '<section><h2 class="ax-h2">Статьи</h2><div class="ax-cards">' + A.list.map(function (a) { return artCard(ctx, a); }).join('') + '</div></section>';
    if (A.qOf && A.weekNo) h += '<section class="ax-disc"><span class="ax-kick">💬 Вопрос недели</span><p>' + A.qOf(A.weekNo()).q + '</p><a href="#/e/q">Ответить и обсудить →</a></section>';
    else { var d = A.list.filter(function (a) { return a.disc; }).slice(-1)[0]; if (d) h += '<section class="ax-disc"><span class="ax-kick">Вопрос для обсуждения</span><p>' + d.disc + '</p><a href="#/e/a/' + d.n + '#ax-disc">Прочитать статью и подумать →</a></section>'; }
    return h + '</div>';
  };

  A.block = function (ctx, k) {
    var b = A.blk(k); if (!b) return null;
    var ready = A.list.filter(function (a) { return a.blk === k; });
    var h = '<div class="ax"><a class="crumb link" href="#/e">← Академическая химия</a><div class="ax-bhead"><span class="ax-blk-ic big">' + ICON[b.ic] + '</span><div><span class="ax-kick">Блок</span><h1>' + b.t + '</h1><p class="ax-lead">' + b.s + '</p></div></div>';
    h += '<div class="ax-chips">' + A.blocks.map(function (x) { return '<a class="ax-chip' + (x.k === k ? ' on' : '') + '" href="#/e/b/' + x.k + '">' + x.t + '</a>'; }).join('') + '</div>';
    h += ready.length ? '<div class="ax-cards">' + ready.map(function (a) { return artCard(ctx, a); }).join('') + '</div>' : '<p class="ax-lead">Первые статьи этого блока сейчас пишутся.</p>';
    if (b.plan.length) h += '<h2 class="ax-h2" style="margin-top:30px">В работе</h2><ol class="ax-plan">' + b.plan.map(function (t) { return '<li>' + t + '<span>скоро</span></li>'; }).join('') + '</ol>';
    return h + '</div>';
  };

  A.article = function (ctx, n) {
    var a = A.byN[n]; if (!a) return null;
    var tr = a.track && A.tracks[a.track], nm = tr ? tr.lv : null, b = tr ? { t: tr.t } : A.blk(a.blk), st = stat(ctx, n);
    var seq = tr ? A.topics.filter(function (x) { return x.track === a.track; }) : A.list, i = seq.indexOf(a), nx = seq[i + 1], pv = seq[i - 1];
    var href = function (x) { return (x.track ? '#/e/t/' : '#/e/a/') + x.n; };
    var h = '<div class="ax-prog"><i id="axbar"></i></div><article class="ax ax-art' + (tr ? ' ax-course' : '') + '" id="axart" data-show="3">' +
      '<a class="crumb link" href="' + (tr ? '#/e/c/' + a.track : '#/e/b/' + a.blk) + '">← ' + b.t + '</a>' +
      '<header class="ax-ahead"><div class="ax-chips sm"><span class="ax-chip on">' + (tr ? tr.code + ' · Topic ' + a.k + (a.part ? ' · ' + a.part : '') : b.t) + '</span>' + (a.en ? '<span class="ax-chip">' + a.en + '</span>' : '') + (a.topic ? '<a class="ax-chip" href="' + a.topic.href + '">Связано: ' + a.topic.label + '</a>' : '') + '</div>' +
      '<h1>' + a.title + '</h1><p class="ax-dek">' + a.dek + '</p>' +
      '<div class="ax-meta"><span>' + a.mins + ' мин чтения</span><span>' + (a.quiz || []).length + ' вопросов</span>' + (a.exam ? '<span>' + a.exam.length + ' задач · ' + A.examMarks(a) + ' баллов</span>' : '') + '<span>' + (a.sources || []).length + ' источников</span><span>' + a.levels.map(function (l) { return lvChip(l, nm); }).join(' ') + '</span></div>' +
      '<div class="ax-by">Текст и рисунки: редакция Cheminy' + (a.checked ? ' · ✓ проверено учителем' : ' · черновик, проверяет учитель') + '</div></header>';
    h += '<div class="ax-key"><span class="ax-kick">За 30 секунд</span><ul>' + a.key.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul></div>';
    if (a.outcomes && A.outcomesHtml) h += A.outcomesHtml(a);
    h += '<div class="ax-depth" role="group" aria-label="Глубина"><span>Глубина:</span>' + [1, 2, 3].map(function (l) { return '<button type="button" class="ax-dbtn l' + l + (l === 3 ? ' on' : '') + '" data-axd="' + l + '">' + (nm ? (l === 1 ? nm[1] : '+ ' + nm[l]) : l === 1 ? 'Школа' : l === 2 ? '+ A Level' : '+ Вуз') + '</button>'; }).join('') + '</div>';
    h += '<nav class="ax-toc"><span class="ax-kick">Содержание</span><ol>' + a.secs.map(function (s, j) { return '<li data-lvl="' + s.lvl + '"><a href="#ax-s' + j + '" data-axgo="ax-s' + j + '"><i class="d' + s.lvl + '"></i>' + s.h + '</a></li>'; }).join('') +
      (a.myths && a.myths.length ? '<li data-lvl="1"><a href="#ax-myths" data-axgo="ax-myths"><i class="d1"></i>' + (tr ? 'Типичные ошибки' : 'Мифы учебника') + '</a></li>' : '') + (a.exam ? '<li data-lvl="1"><a href="#ax-exam" data-axgo="ax-exam"><i class="d1"></i>Задачи как на экзамене</a></li>' : '') + '<li data-lvl="1"><a href="#ax-quiz" data-axgo="ax-quiz"><i class="d1"></i>Проверь себя</a></li></ol></nav>';
    a.secs.forEach(function (s, j) {
      h += '<section class="ax-sec" id="ax-s' + j + '" data-lvl="' + s.lvl + '"><div class="ax-sec-h"><span class="ax-num">' + pad(j + 1) + '</span>' + lvChip(s.lvl, nm) + (s.ref ? '<span class="ax-ref">' + s.ref + '</span>' : '') + '</div><h2>' + s.h + '</h2>' + s.html + '</section>';
    });
    if (a.myths && a.myths.length) h += '<section class="ax-sec" id="ax-myths" data-lvl="1"><div class="ax-sec-h"><span class="ax-num">★</span></div><h2>' + (tr ? 'Типичные ошибки на экзамене' : 'Мифы учебника') + '</h2><div class="ax-myths">' + a.myths.map(function (m) {
      return '<div class="ax-myth"><div class="ax-myth-m"><span>Миф</span>' + m.m + '</div><div class="ax-myth-t"><span>На самом деле</span>' + m.t + '</div></div>';
    }).join('') + '</div></section>';
    if (a.disc) h += '<section class="ax-disc" id="ax-disc"><span class="ax-kick">Для обсуждения на уроке</span><p>' + a.disc + '</p>' + (a.discHint ? '<details><summary>Подсказка для учителя</summary><div>' + a.discHint + '</div></details>' : '') + '</section>';
    if (a.exam && A.examHtml) h += A.examHtml(a);
    h += quizHtml(a, st, ctx, nm);
    if (a.terms && a.terms.length) h += '<section class="ax-sec" data-lvl="1"><h2>Словарь статьи</h2>' + A.table(['Русский', 'Oʻzbekcha', 'English'], a.terms.map(function (t) { return [t[0], t[1], t[2]]; }), 'terms') + '</section>';
    if (A.libFor) h += A.libFor(a.n);
    if (a.sources && a.sources.length) h += '<section class="ax-sec ax-src" data-lvl="1"><h2>Источники</h2><ol>' + a.sources.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></section>';
    h += '<nav class="ax-pn">' + (pv ? '<a href="' + href(pv) + '"><small>← Предыдущая</small>' + pv.title + '</a>' : '<span></span>') + (nx ? '<a class="r" href="' + href(nx) + '"><small>Следующая →</small>' + nx.title + '</a>' : '<a class="r" href="' + (tr ? '#/e/c/' + a.track : '#/e') + '"><small>' + (tr ? tr.t : 'Раздел E') + '</small>' + (tr ? 'Все темы программы' : 'Все статьи и направления') + '</a>') + '</nav>';
    return h + '</article>';
  };

  function quizHtml(a, st, ctx, nm) {
    var q = a.quiz || []; if (!q.length) return '';
    return '<section class="ax-sec ax-quiz" id="ax-quiz" data-lvl="1"><div class="ax-sec-h"><span class="ax-num">?</span></div><h2>Проверь себя</h2><p class="ax-lead">' + q.length + ' вопросов. После ответа откроется объяснение к каждому.' +
      (st.best >= 0 ? ' Ваш лучший результат: <b>' + st.best + '%</b> (попыток: ' + st.tries + ').' : '') + '</p><form id="axq" data-n="' + a.n + '">' +
      q.map(function (x, i) {
        return '<div class="ax-q" data-i="' + i + '"><div class="ax-q-h"><span>' + (i + 1) + '</span>' + lvChip(x.lvl || 1, nm) + '</div><p class="ax-q-t">' + x.q + '</p><div class="ax-opts">' +
          x.o.map(function (o, j) { return '<label class="ax-opt"><input type="radio" name="q' + i + '" value="' + j + '"><span>' + o + '</span></label>'; }).join('') +
          '</div><div class="ax-why" hidden><b></b> ' + x.why + '</div></div>';
      }).join('') + '<div class="ax-qbar"><button class="btn" type="submit">Проверить ответы</button><span id="axqres" class="ax-qres"></span></div></form></section>';
  }

  /* Мифы и словарь — общие страницы */
  A.myths = function () {
    var h = '<div class="ax"><a class="crumb link" href="#/e">← Академическая химия</a><span class="ax-kick">Направление</span><h1>Мифы учебника</h1><p class="ax-lead">Школьные упрощения полезны — до тех пор, пока не перестают работать. Здесь собраны все разборы из статей раздела.</p><div class="ax-myths">';
    A.items().forEach(function (a) { (a.myths || []).forEach(function (m) { h += '<div class="ax-myth"><div class="ax-myth-m"><span>Миф</span>' + m.m + '</div><div class="ax-myth-t"><span>На самом деле</span>' + m.t + '<a class="ax-from" href="' + (a.track ? '#/e/t/' : '#/e/a/') + a.n + '">из материала «' + a.title + '» →</a></div></div>'; }); });
    return h + '</div></div>';
  };
  A.terms = function () {
    var rows = [], seen = {}; A.items().forEach(function (a) { (a.terms || []).forEach(function (t) { if (seen[t[0]]) return; seen[t[0]] = 1; rows.push([t[0], t[1], t[2], '<a href="' + (a.track ? '#/e/t/' : '#/e/a/') + a.n + '">' + a.short + '</a>']); }); });
    rows.sort(function (x, y) { return x[0].localeCompare(y[0], 'ru'); });
    return '<div class="ax"><a class="crumb link" href="#/e">← Академическая химия</a><span class="ax-kick">Направление</span><h1>Словарь RU · UZ · EN</h1><p class="ax-lead">Термины из статей на трёх языках — для тех, кто готовится к A Level, IGCSE и олимпиадам.</p>' +
      A.table(['Русский', 'Oʻzbekcha', 'English', 'Статья'], rows, 'terms') + '</div>';
  };

  /* ---------- поведение страницы статьи ---------- */
  A.mount = function (ctx) {
    (A.hooks || []).forEach(function (f) { f(ctx); });
    var art = document.getElementById('axart');
    var bar = document.getElementById('axbar');
    if (bar) {
      var el = document.getElementById('app');
      var onS = function () {
        if (!document.body.contains(bar)) { window.removeEventListener('scroll', onS); return; }
        var cs = document.documentElement.classList.contains('cscroll') && el;
        var top = cs ? el.scrollTop : (window.pageYOffset || document.documentElement.scrollTop);
        var max = (cs ? el.scrollHeight - el.clientHeight : document.documentElement.scrollHeight - window.innerHeight) || 1;
        bar.style.width = Math.max(0, Math.min(100, 100 * top / max)) + '%';
      };
      window.addEventListener('scroll', onS, { passive: true }); onS();
    }
    if (!art) return;
    var saved = null; try { saved = localStorage.getItem('cheminy_ax_depth'); } catch (e) {}
    var setD = function (l) {
      art.setAttribute('data-show', l);
      art.querySelectorAll('.ax-dbtn').forEach(function (b) { b.classList.toggle('on', +b.dataset.axd === +l); });
      try { localStorage.setItem('cheminy_ax_depth', l); } catch (e) {}
    };
    if (saved) setD(saved);
    art.addEventListener('click', function (e) {
      var d = e.target.closest('[data-axd]'); if (d) { setD(d.dataset.axd); return; }
      var g = e.target.closest('[data-axgo]');
      if (g) { e.preventDefault(); var t = document.getElementById(g.dataset.axgo); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    if (A.mountExam) A.mountExam(ctx);
    var f = document.getElementById('axq');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = A.byN[+f.dataset.n], q = a.quiz, ok = 0, miss = [], blank = 0;
      q.forEach(function (x, i) { if (!f.querySelector('input[name="q' + i + '"]:checked')) blank++; });
      if (blank) { var r0 = document.getElementById('axqres'); r0.textContent = 'Ответьте на все вопросы (осталось: ' + blank + ').'; r0.className = 'ax-qres warn'; return; }
      q.forEach(function (x, i) {
        var box = f.querySelector('.ax-q[data-i="' + i + '"]'), v = +f.querySelector('input[name="q' + i + '"]:checked').value, good = v === x.a;
        if (good) ok++; else miss.push(i);
        box.classList.remove('good', 'bad'); box.classList.add(good ? 'good' : 'bad');
        box.querySelectorAll('.ax-opt').forEach(function (l, j) { l.classList.toggle('right', j === x.a); l.classList.toggle('wrong', j === v && !good); });
        var w = box.querySelector('.ax-why'); w.hidden = false; w.querySelector('b').textContent = good ? 'Верно.' : 'Неверно.';
      });
      var pct = Math.round(100 * ok / q.length), res = document.getElementById('axqres');
      res.innerHTML = '<b>' + ok + ' из ' + q.length + '</b> · ' + pct + '%' + (pct >= 80 ? ' — отлично!' : pct >= 50 ? ' — хорошо, перечитайте объяснения.' : ' — стоит перечитать статью.');
      res.className = 'ax-qres ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'bad');
      f.querySelector('button[type="submit"]').textContent = 'Проверить ещё раз';
      if (ctx.save) ctx.save(A.BASE + a.n, ok, q.length, miss);
    });
  };
})();
