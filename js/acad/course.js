/* Раздел E · курс Cambridge: IGCSE Chemistry 0620 (2026–2028) и AS & A Level Chemistry 9701 (2025–2027).
   Темы нумеруются как в программах Cambridge. Тема k хранится в базе как 400 + base + k:
   IGCSE — 441…452, A Level — 453…489 (статьи раздела E занимают 401…440).
   Тексты, задачи и рисунки пишет редакция Cheminy; из программ взяты только номера и названия тем. */
(function () {
  var A = window.ACAD;
  A.topics = [];
  function T(k, en, ru, x) { var o = { k: k, en: en, ru: ru }; for (var i in x || {}) o[i] = x[i]; return o; }
  A.tracks = {
    igcse: { key: 'igcse', code: 'IGCSE 0620', t: 'Cambridge IGCSE Chemistry', sub: 'Программа 0620 для экзаменов 2026–2028 · 9–10 класс', base: 40,
      lv: { 1: 'Core', 2: 'Supplement', 3: 'Сверх программы' },
      about: 'Все ученики учат <b>Core</b>. Кто идёт на оценки A*–C, учит ещё <b>Supplement</b> (вместе это Extended). Разделы «Сверх программы» — мост к A Level.',
      topics: [
        T(1, 'States of matter', 'Состояния вещества', { subs: ['1.1 Solids, liquids and gases', '1.2 Diffusion'] }),
        T(2, 'Atoms, elements and compounds', 'Атомы, элементы и соединения', { subs: ['2.1 Elements, compounds and mixtures', '2.2 Atomic structure and the Periodic Table', '2.3 Isotopes', '2.4 Ions and ionic bonds', '2.5 Simple molecules and covalent bonds', '2.6 Giant covalent structures', '2.7 Metallic bonding'] }),
        T(3, 'Stoichiometry', 'Стехиометрия', { subs: ['3.1 Formulae', '3.2 Relative masses of atoms and molecules', '3.3 The mole and the Avogadro constant'] }),
        T(4, 'Electrochemistry', 'Электрохимия', { subs: ['4.1 Electrolysis', '4.2 Hydrogen–oxygen fuel cells'] }),
        T(5, 'Chemical energetics', 'Энергетика реакций', { subs: ['5.1 Exothermic and endothermic reactions'] }),
        T(6, 'Chemical reactions', 'Химические реакции', { subs: ['6.1 Physical and chemical changes', '6.2 Rate of reaction', '6.3 Reversible reactions and equilibrium', '6.4 Redox'] }),
        T(7, 'Acids, bases and salts', 'Кислоты, основания и соли', { subs: ['7.1 Properties of acids and bases', '7.2 Oxides', '7.3 Preparation of salts'] }),
        T(8, 'The Periodic Table', 'Периодическая таблица', { subs: ['8.1 Arrangement of elements', '8.2 Group I', '8.3 Group VII', '8.4 Transition elements', '8.5 Noble gases'] }),
        T(9, 'Metals', 'Металлы', { subs: ['9.1 Properties', '9.2 Uses', '9.3 Alloys', '9.4 Reactivity series', '9.5 Corrosion', '9.6 Extraction'] }),
        T(10, 'Chemistry of the environment', 'Химия окружающей среды', { subs: ['10.1 Water', '10.2 Fertilisers', '10.3 Air quality and climate'] }),
        T(11, 'Organic chemistry', 'Органическая химия', { subs: ['11.1 Formulae and terminology', '11.2 Naming', '11.3 Fuels', '11.4 Alkanes', '11.5 Alkenes', '11.6 Alcohols', '11.7 Carboxylic acids', '11.8 Polymers'] }),
        T(12, 'Experimental techniques and chemical analysis', 'Эксперимент и химический анализ', { subs: ['12.1 Experimental design', '12.2 Acid–base titrations', '12.3 Chromatography', '12.4 Separation and purification', '12.5 Identification of ions and gases'] })
      ] },
    alevel: { key: 'alevel', code: 'A Level 9701', t: 'Cambridge AS & A Level Chemistry', sub: 'Программа 9701 для экзаменов 2025–2027 · 10–11 класс', base: 52,
      lv: { 1: 'Основа', 2: 'AS / A Level', 3: 'Сверх программы' },
      about: 'Темы 1–22 — уровень <b>AS</b> (первый год), темы 23–37 — <b>A Level</b> (второй год). Часть тем A Level продолжает темы AS: например, 23 углубляет 5.',
      topics: [
        T(1, 'Atomic structure', 'Строение атома', { part: 'AS', s: 'phys', rel: [1] }), T(2, 'Atoms, molecules and stoichiometry', 'Атомы, молекулы и стехиометрия', { part: 'AS', s: 'phys' }),
        T(3, 'Chemical bonding', 'Химическая связь', { part: 'AS', s: 'phys' }), T(4, 'States of matter', 'Состояния вещества', { part: 'AS', s: 'phys' }),
        T(5, 'Chemical energetics', 'Энергетика реакций', { part: 'AS', s: 'phys' }), T(6, 'Electrochemistry', 'Электрохимия', { part: 'AS', s: 'phys' }),
        T(7, 'Equilibria', 'Равновесия', { part: 'AS', s: 'phys' }), T(8, 'Reaction kinetics', 'Кинетика реакций', { part: 'AS', s: 'phys' }),
        T(9, 'The Periodic Table: chemical periodicity', 'Периодичность свойств', { part: 'AS', s: 'inorg' }), T(10, 'Group 2', 'Группа 2', { part: 'AS', s: 'inorg' }),
        T(11, 'Group 17', 'Группа 17', { part: 'AS', s: 'inorg' }), T(12, 'Nitrogen and sulfur', 'Азот и сера', { part: 'AS', s: 'inorg' }),
        T(13, 'An introduction to AS Level organic chemistry', 'Введение в органическую химию', { part: 'AS', s: 'org' }), T(14, 'Hydrocarbons', 'Углеводороды', { part: 'AS', s: 'org' }),
        T(15, 'Halogen compounds', 'Галогенпроизводные', { part: 'AS', s: 'org' }), T(16, 'Hydroxy compounds', 'Гидроксисоединения', { part: 'AS', s: 'org' }),
        T(17, 'Carbonyl compounds', 'Карбонильные соединения', { part: 'AS', s: 'org' }), T(18, 'Carboxylic acids and derivatives', 'Карбоновые кислоты и производные', { part: 'AS', s: 'org' }),
        T(19, 'Nitrogen compounds', 'Азотсодержащие соединения', { part: 'AS', s: 'org' }), T(20, 'Polymerisation', 'Полимеризация', { part: 'AS', s: 'org' }),
        T(21, 'Organic synthesis', 'Органический синтез', { part: 'AS', s: 'org' }), T(22, 'Analytical techniques', 'Методы анализа', { part: 'AS', s: 'anal' }),
        T(23, 'Chemical energetics', 'Энергетика: решётки, энтропия, энергия Гиббса', { part: 'A Level', s: 'phys', rel: [2] }), T(24, 'Electrochemistry', 'Электрохимия: E°, Нернст, электролиз', { part: 'A Level', s: 'phys' }),
        T(25, 'Equilibria', 'Равновесия: pH, буферы, Kₛₚ', { part: 'A Level', s: 'phys' }), T(26, 'Reaction kinetics', 'Кинетика: порядок и механизм', { part: 'A Level', s: 'phys' }),
        T(27, 'Group 2', 'Группа 2: термическая устойчивость, растворимость', { part: 'A Level', s: 'inorg' }), T(28, 'Chemistry of transition elements', 'Переходные элементы', { part: 'A Level', s: 'inorg' }),
        T(29, 'An introduction to A Level organic chemistry', 'Органическая химия A Level: введение', { part: 'A Level', s: 'org' }), T(30, 'Hydrocarbons', 'Арены', { part: 'A Level', s: 'org' }),
        T(31, 'Halogen compounds', 'Галогенпроизводные (A Level)', { part: 'A Level', s: 'org' }), T(32, 'Hydroxy compounds', 'Фенолы и спирты (A Level)', { part: 'A Level', s: 'org' }),
        T(33, 'Carboxylic acids and derivatives', 'Кислоты и производные (A Level)', { part: 'A Level', s: 'org' }), T(34, 'Nitrogen compounds', 'Амины, амиды, аминокислоты', { part: 'A Level', s: 'org' }),
        T(35, 'Polymerisation', 'Полимеризация (A Level)', { part: 'A Level', s: 'org' }), T(36, 'Organic synthesis', 'Органический синтез (A Level)', { part: 'A Level', s: 'org' }),
        T(37, 'Analytical techniques', 'Методы анализа: ЯМР, хроматография', { part: 'A Level', s: 'anal' })
      ] }
  };
  var STRAND = { phys: 'Физическая химия', inorg: 'Неорганическая химия', org: 'Органическая химия', anal: 'Анализ' };

  /* регистрация готовой темы курса */
  A.addTopic = function (o) {
    var tr = A.tracks[o.track]; o.n = tr.base + o.k;
    var meta = tr.topics.filter(function (t) { return t.k === o.k; })[0] || {};
    o.en = o.en || meta.en; o.part = o.part || meta.part; o.short = o.short || (tr.code.split(' ')[0] + ' ' + o.k);
    A.topics.push(o); A.byN[o.n] = o; A.topics.sort(function (x, y) { return x.n - y.n; });
  };
  A.examMarks = function (a) { return (a.exam || []).reduce(function (s, q) { return s + q.parts.reduce(function (t, p) { return t + p.m; }, 0); }, 0); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* карточки курсов на главной раздела E */
  A.courseCards = function (ctx) {
    return '<section><h2 class="ax-h2">Полный курс Cambridge</h2><p class="ax-lead">Темы идут строго по программам Cambridge. В каждой — конспект по пунктам программы, задачи как на экзамене с оценкой по шагам и тест.</p><div class="ax-courses">' +
      ['igcse', 'alevel'].map(function (k) {
        var tr = A.tracks[k], ready = A.topics.filter(function (t) { return t.track === k; }), done = ready.filter(function (t) { return A.stat(ctx, t.n).best >= 0; }).length;
        var pct = Math.round(100 * ready.length / tr.topics.length);
        return '<a class="ax-course-card ' + k + '" href="#/e/c/' + k + '"><span class="ax-kick">' + tr.code + '</span><b>' + tr.t + '</b><small>' + tr.sub + '</small>' +
          '<div class="ax-cbar"><i style="width:' + Math.max(pct, 3) + '%"></i></div><span class="ax-cnum">' + ready.length + ' из ' + tr.topics.length + ' тем готово' + (done ? ' · вы прошли: ' + done : '') + '</span></a>';
      }).join('') + '</div></section>';
  };

  /* страница программы */
  A.track = function (ctx, k) {
    var tr = A.tracks[k]; if (!tr) return null;
    var h = '<div class="ax"><a class="crumb link" href="#/e">← Педагогическая химия</a><div class="ax-thead ' + k + '"><span class="ax-kick">' + tr.code + '</span><h1>' + tr.t + '</h1><p class="ax-lead">' + tr.sub + '</p><p class="ax-about">' + tr.about + '</p>' +
      '<div class="ax-lvlegend">' + [1, 2, 3].map(function (l) { return A.lvChip(l, tr.lv); }).join('') + '</div></div>';
    h += '<div class="ax-chips">' + ['igcse', 'alevel'].map(function (x) { return '<a class="ax-chip' + (x === k ? ' on' : '') + '" href="#/e/c/' + x + '">' + A.tracks[x].code + '</a>'; }).join('') + '</div>';
    var row = function (t) {
      var r = A.byN[tr.base + t.k], st = r ? A.stat(ctx, r.n) : null;
      var right = r ? (st.best >= 0 ? '<span class="ax-done">' + st.best + '%</span>' : st.read ? '<span class="ax-done">✓</span>' : st.opened ? '<span class="ax-open">открыто</span>' : '<span class="ax-new">готово</span>') : '<span class="ax-soon2">скоро</span>';
      var inner = '<span class="ax-tn">' + t.k + '</span><span class="ax-tt"><b>' + t.ru + '</b><small>' + t.en + (t.subs ? ' · ' + t.subs.length + ' подтем' : '') + '</small></span>' + right;
      return r ? '<a class="ax-trow ready" href="#/e/t/' + r.n + '">' + inner + '</a>' : '<div class="ax-trow">' + inner + '</div>';
    };
    if (k === 'alevel') {
      [['AS', 'AS Level · первый год (темы 1–22)'], ['A Level', 'A Level · второй год (темы 23–37)']].forEach(function (p) {
        h += '<h2 class="ax-h2">' + p[1] + '</h2>';
        ['phys', 'inorg', 'org', 'anal'].forEach(function (sk) {
          var list = tr.topics.filter(function (t) { return t.part === p[0] && t.s === sk; });
          if (list.length) h += '<div class="ax-strand"><span class="ax-kick">' + STRAND[sk] + '</span>' + list.map(row).join('') + '</div>';
        });
      });
    } else h += '<h2 class="ax-h2">12 тем программы</h2><div class="ax-strand">' + tr.topics.map(row).join('') + '</div>';
    h += '<div class="ax-box truth" style="margin-top:24px"><div class="ax-box-h"><span>ℹ️</span>Как устроена тема</div><div class="ax-box-b"><p>1) <b>Что требует программа</b> — все пункты Cambridge по-русски с английскими терминами. 2) <b>Конспект</b> с рисунками и разбором примеров. 3) <b>Задачи как на экзамене</b>: числовые ответы проверяются сразу, письменные — по схеме оценки (mark scheme), как это делают экзаменаторы. 4) <b>Тест</b> с объяснениями. 5) <b>Словарь</b> RU · UZ · EN.</p></div></div>';
    return h + '</div>';
  };

  /* «Что требует программа» */
  A.outcomesHtml = function (a) {
    var tr = A.tracks[a.track];
    return '<section class="ax-outc"><span class="ax-kick">Что требует программа ' + tr.code + '</span><ul>' + a.outcomes.map(function (o) {
      return '<li data-lvl="' + o[1] + '"><span class="ax-oc">' + o[0] + '</span>' + A.lvChip(o[1], tr.lv) + '<span class="ax-ot">' + o[2] + (o[3] != null ? ' <a href="#ax-s' + o[3] + '" data-axgo="ax-s' + o[3] + '">→ §' + (o[3] + 1) + '</a>' : '') + '</span></li>';
    }).join('') + '</ul></section>';
  };

  /* задачи в стиле Cambridge */
  A.examHtml = function (a) {
    var tr = A.tracks[a.track], total = A.examMarks(a);
    var h = '<section class="ax-sec ax-exam" id="ax-exam" data-lvl="1"><div class="ax-sec-h"><span class="ax-num">✎</span></div><h2>Задачи как на экзамене</h2>' +
      '<p class="ax-lead">Всего ' + total + ' баллов. Числовые ответы и выбор проверяются автоматически. Письменные ответы вы оцениваете сами по схеме оценки экзаменатора: отметьте пункты, которые есть в вашем ответе. В скобках [ ] — баллы за пункт, как на экзамене.</p><form id="axex" data-n="' + a.n + '">';
    a.exam.forEach(function (q, qi) {
      var m = q.parts.reduce(function (s, p) { return s + p.m; }, 0);
      h += '<div class="ax-xq"><div class="ax-xq-h"><b>Задача ' + (qi + 1) + '</b>' + (q.lvl ? A.lvChip(q.lvl, tr.lv) : '') + '<span class="ax-xm">[' + m + ']</span></div>' + (q.stem ? '<div class="ax-xstem">' + q.stem + '</div>' : '');
      q.parts.forEach(function (p, pi) {
        var id = 'x' + qi + '_' + pi;
        h += '<div class="ax-xp" data-q="' + qi + '" data-p="' + pi + '"><div class="ax-xp-q"><span class="ax-xl">' + p.p + '</span><span>' + p.q + '</span><span class="ax-xm">[' + p.m + ']</span></div>';
        if (p.type === 'num') h += '<div class="ax-xin"><input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" placeholder="ответ"' + '>' + (p.unit ? '<span>' + p.unit + '</span>' : '') + '</div>';
        else if (p.type === 'mcq') h += '<div class="ax-opts">' + p.o.map(function (o, j) { return '<label class="ax-opt"><input type="radio" name="' + id + '" value="' + j + '"><span>' + o + '</span></label>'; }).join('') + '</div>';
        else h += '<textarea id="' + id + '" rows="' + (p.m > 2 ? 4 : 2) + '" placeholder="Напишите ответ — по-русски или по-английски"></textarea>';
        h += '<div class="ax-xres" hidden></div></div>';
      });
      h += '</div>';
    });
    return h + '<div class="ax-qbar"><button class="btn" type="submit">Проверить и оценить</button><span class="ax-qres" id="axexres"></span><button class="btn ghost" type="button" id="axexsave" hidden>Сохранить баллы</button></div></form></section>';
  };

  function num(v) { v = String(v || '').replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-').replace(/×10\^?/g, 'e'); var x = parseFloat(v); return isNaN(x) ? null : x; }
  A.mountExam = function (ctx) {
    var f = document.getElementById('axex'); if (!f) return;
    var a = A.byN[+f.dataset.n], checked = false, saved = false;
    var res = document.getElementById('axexres'), sv = document.getElementById('axexsave'), total = A.examMarks(a);
    function recount() {
      var sc = 0;
      f.querySelectorAll('.ax-xp').forEach(function (el) {
        var p = a.exam[+el.dataset.q].parts[+el.dataset.p];
        if (p.type === 'text') { var t = el.querySelectorAll('.ax-ms input:checked').length; sc += Math.min(p.m, t); el.querySelector('.ax-xsc').textContent = Math.min(p.m, t) + ' / ' + p.m; }
        else sc += +(el.dataset.got || 0);
      });
      var pct = Math.round(100 * sc / total);
      res.innerHTML = '<b>' + sc + __(' из ') + total + '</b> · ' + pct + '%';
      res.className = 'ax-qres ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'bad');
      return sc;
    }
    f.addEventListener('change', function (e) { if (checked && e.target.closest('.ax-ms')) { recount(); if (saved) { saved = false; sv.hidden = false; sv.textContent = __('Сохранить новые баллы'); } } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      f.querySelectorAll('.ax-xp').forEach(function (el) {
        var qi = +el.dataset.q, pi = +el.dataset.p, p = a.exam[qi].parts[pi], id = 'x' + qi + '_' + pi, box = el.querySelector('.ax-xres'), got = 0, html = '';
        if (p.type === 'num') {
          var v = num(document.getElementById(id).value), tol = p.tol != null ? p.tol : Math.abs(p.ans) * 0.02, ok = v !== null && Math.abs(v - p.ans) <= tol + 1e-12;
          got = ok ? p.m : 0;
          html = '<b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ Верно' : v === null ? '✗ Нет ответа' : '✗ Неверно') + '</b> · ответ: <b>' + (p.show || String(p.ans).replace('.', ',')) + (p.unit ? ' ' + p.unit : '') + '</b>' + (p.sol ? '<div class="ax-xsol">' + p.sol + '</div>' : '');
        } else if (p.type === 'mcq') {
          var c = f.querySelector('input[name="' + id + '"]:checked'), ok2 = c && +c.value === p.a;
          got = ok2 ? p.m : 0;
          el.querySelectorAll('.ax-opt').forEach(function (l, j) { l.classList.toggle('right', j === p.a); l.classList.toggle('wrong', !!c && j === +c.value && !ok2); });
          html = '<b class="' + (ok2 ? 'ok' : 'no') + '">' + (ok2 ? '✓ Верно' : '✗ Верный ответ: ' + p.o[p.a]) + '</b>' + (p.sol ? '<div class="ax-xsol">' + p.sol + '</div>' : '');
        } else {
          var prev = el.querySelectorAll('.ax-ms input:checked').length;
          html = '<div class="ax-ms"><div class="ax-ms-h">Схема оценки — отметьте, что есть в вашем ответе <span class="ax-xsc">0 / ' + p.m + '</span></div>' +
            p.ms.map(function (x, j) { return '<label><input type="checkbox" data-j="' + j + '"><span>' + x + ' <i>[1]</i></span></label>'; }).join('') +
            (p.ms.length > p.m ? '<small>Максимум ' + p.m + ' — засчитываются любые ' + p.m + ' пункта.</small>' : '') + (p.model ? '<div class="ax-xsol"><b>Пример полного ответа:</b> ' + p.model + '</div>' : '') + '</div>';
          if (checked && prev) { box.hidden = false; return; }
        }
        el.dataset.got = got; box.innerHTML = html; box.hidden = false;
      });
      checked = true; recount(); sv.hidden = !ctx.save; saved = false; sv.textContent = __('Сохранить баллы');
      f.querySelector('button[type="submit"]').textContent = __('Проверить ещё раз');
    });
    sv.addEventListener('click', function () {
      var sc = recount(); if (ctx.save) ctx.save(A.BASE + a.n, sc, total, []); saved = true; sv.hidden = true;
      res.innerHTML += ' · сохранено';
    });
  };
})();
