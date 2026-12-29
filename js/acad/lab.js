/* Раздел E · «Виртуальная лаборатория»: титрование неизвестной щёлочи, качественный анализ соли,
   скорость реакции тиосульфата с кислотой, количественный электролиз. Задания с проверкой. */
(function () {
  var A = window.ACAD; A.hooks = A.hooks || [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(x, d) { return String((+x).toFixed(d)).replace('.', ','); }
  function num(s) { return parseFloat(String(s).replace(',', '.').replace(/\s/g, '')); }

  /* ---------- данные качественного анализа ---------- */
  var CAT = {
    'Cu²⁺': { sol: 'rgba(60,140,230,.45)', oh: ['голубой осадок', 'rgba(70,150,235,.95)', 0], ohx: 'осадок не растворяется', nh: ['голубой осадок', 'rgba(70,150,235,.95)'], nhx: ['осадок растворяется — тёмно-синий раствор', 'rgba(30,40,170,.85)'], fl: ['сине-зелёное', '#2fc4a0'] },
    'Fe²⁺': { sol: 'rgba(150,200,140,.35)', oh: ['зелёный осадок (на воздухе буреет)', 'rgba(70,120,60,.95)', 0], ohx: 'осадок не растворяется', nh: ['зелёный осадок', 'rgba(70,120,60,.95)'], nhx: 0, fl: 0 },
    'Fe³⁺': { sol: 'rgba(210,150,40,.5)', oh: ['красно-бурый осадок', 'rgba(150,60,20,.95)', 0], ohx: 'осадок не растворяется', nh: ['красно-бурый осадок', 'rgba(150,60,20,.95)'], nhx: 0, fl: 0 },
    'Al³⁺': { sol: 0, oh: ['белый осадок', 'rgba(232,232,232,.98)', 1], ohx: 'осадок растворяется — бесцветный раствор', nh: ['белый осадок', 'rgba(232,232,232,.98)'], nhx: 0, fl: 0 },
    'Zn²⁺': { sol: 0, oh: ['белый осадок', 'rgba(232,232,232,.98)', 1], ohx: 'осадок растворяется — бесцветный раствор', nh: ['белый осадок', 'rgba(232,232,232,.98)'], nhx: ['осадок растворяется — бесцветный раствор', 0], fl: 0 },
    'Ca²⁺': { sol: 0, oh: ['белый осадок', 'rgba(232,232,232,.98)', 0], ohx: 'осадок не растворяется', nh: 0, nhx: 0, fl: ['оранжево-красное', '#ff6a2a'] },
    'NH₄⁺': { sol: 0, oh: 0, ohx: 0, nh: 0, nhx: 0, fl: 0, nh3: 1 },
    'Na⁺': { sol: 0, oh: 0, ohx: 0, nh: 0, nhx: 0, fl: ['ярко-жёлтое', '#ffc21a'] },
    'K⁺': { sol: 0, oh: 0, ohx: 0, nh: 0, nhx: 0, fl: ['сиреневое', '#b07aff'] }
  };
  var AN = { 'Cl⁻': ['белый осадок', 'rgba(232,232,232,.98)'], 'Br⁻': ['кремовый осадок', 'rgba(240,226,180,.98)'], 'I⁻': ['жёлтый осадок', 'rgba(240,210,60,.98)'], 'SO₄²⁻': 0, 'CO₃²⁻': 0, 'NO₃⁻': 0 };
  function okPair(c, a) {
    if (a === 'CO₃²⁻') return ['NH₄⁺', 'Na⁺', 'K⁺'].indexOf(c) >= 0;
    if (c === 'Ca²⁺' && a === 'SO₄²⁻') return false;
    if ((c === 'Cu²⁺' || c === 'Fe³⁺') && a === 'I⁻') return false;
    return true;
  }
  var S = {};
  function newSalt() { var c, a; do { c = pick(Object.keys(CAT)); a = pick(Object.keys(AN)); } while (!okPair(c, a)); S.qa = { c: c, a: a, n: 0 }; }
  function newTitr() { S.ti = { c: Math.round(rnd(0.08, 0.12) * 10000) / 10000, ind: 'pp', added: 0, start: rnd(0.2, 1.5), rows: [] }; S.ti.start = Math.round(S.ti.start * 20) / 20; }

  /* ---------- страница ---------- */
  function card(id, k, t, lead, body) { return '<section class="axm-card" id="' + id + '"><span class="ax-kick">' + k + '</span><h2>' + t + '</h2><p class="ax-lead">' + lead + '</p>' + body + '</section>'; }
  function sl(id, lab, min, max, step, val, unit) { return '<label class="axm-sl"><span>' + lab + ': <b id="' + id + 'v">' + val + '</b> ' + (unit || '') + '</span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>'; }
  A.lab = function () {
    var h = '<div class="ax" id="axlab"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление</span><h1>Виртуальная лаборатория</h1><p class="ax-lead">Опыты без реактивов и риска — но с настоящими расчётами, случайными «неизвестными» образцами и проверкой ответа. Хорошая подготовка к практическим работам IGCSE (Paper 5/6) и A Level (Paper 3/5).</p>' +
      '<nav class="ax-chips">' + [['l-ti', 'Титрование'], ['l-qa', 'Качественный анализ'], ['l-rt', 'Скорость реакции'], ['l-el', 'Электролиз']].map(function (x) { return '<a class="ax-chip" href="#/e/lab#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav>';
    h += card('l-ti', 'Опыт 1 · объёмный анализ', 'Титрование: найдите концентрацию щёлочи', 'В колбе — 25,0 cm³ раствора NaOH неизвестной концентрации. В бюретке — HCl 0,100 моль/дм³. Добавляйте кислоту до изменения окраски, записывайте отсчёты, повторяйте до согласующихся результатов (в пределах 0,10 cm³).',
      '<div class="axm-ctl"><label class="axm-sel">Индикатор: <select id="tiInd"><option value="pp">фенолфталеин</option><option value="mo">метиловый оранжевый</option></select></label></div>' +
      '<div class="axl-bench"><div class="axl-burette"><i id="buLiq"></i><b id="buRd" style="top:4px">0,00</b></div>' + A.chem.flask('tiFl') + '<div class="axm-side"><p id="tiSt" class="axm-info"></p>' +
      '<div class="axl-btns"><button class="btn ghost" type="button" data-ti="1">+1 cm³</button><button class="btn ghost" type="button" data-ti="0.1">+0,1 cm³</button><button class="btn ghost" type="button" data-ti="0.05">+1 капля</button><button class="btn" type="button" data-tirec="1">Записать и начать заново</button></div></div></div>' +
      '<div id="tiTbl"></div><div class="axm-ctl"><label class="axm-sel">Ваш ответ c(NaOH), моль/дм³: <input id="tiAns" inputmode="decimal" class="axl-in" placeholder="0,000"></label><button class="btn" type="button" id="tiChk">Проверить</button><button class="btn ghost" type="button" id="tiNew">Новый образец</button></div><div id="tiRes" class="axm-info"></div>');
    h += card('l-qa', 'Опыт 2 · качественный анализ', 'Неизвестная соль', 'В пробирке — раствор одной соли. Каждый реактив добавляется к новой порции. Определите катион и анион по наблюдениям — как в таблице Qualitative analysis notes.',
      '<div class="axl-btns">' + [['oh', 'NaOH(aq), несколько капель'], ['ohx', 'NaOH(aq), избыток'], ['oh_heat', 'NaOH, нагреть, лакмус'], ['nh', 'NH₃(aq), несколько капель'], ['nhx', 'NH₃(aq), избыток'], ['ag', 'HNO₃, затем AgNO₃'], ['ba', 'HCl, затем BaCl₂'], ['acid', 'разб. HCl (газ → известковая вода)'], ['al', 'NaOH + Al-фольга, нагреть'], ['flame', 'пламенная проба']].map(function (b) { return '<button class="btn ghost" type="button" data-qa="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<div class="axl-bench"><div class="axl-tubes" id="qaTubes"></div><div class="axl-flame" id="qaFlame" hidden></div></div><div class="axl-log" id="qaLog"></div>' +
      '<div class="axm-ctl"><label class="axm-sel">Катион: <select id="qaC"><option value="">—</option>' + Object.keys(CAT).map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label><label class="axm-sel">Анион: <select id="qaA"><option value="">—</option>' + Object.keys(AN).map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label><button class="btn" type="button" id="qaChk">Проверить</button><button class="btn ghost" type="button" id="qaNew">Новая соль</button></div><div id="qaRes" class="axm-info"></div>');
    h += card('l-rt', 'Опыт 3 · кинетика', 'Тиосульфат + кислота: «исчезающий крестик»', 'Na₂S₂O₃ + 2HCl → 2NaCl + S↓ + SO₂ + H₂O. Сера мутит раствор, и крестик под стаканом пропадает. Меняйте концентрацию (объём тиосульфата при общем объёме 50 cm³) и температуру, записывайте время, стройте графики.',
      sl('rtV', 'Тиосульфат 0,15 моль/дм³', 10, 50, 5, 50, 'cm³ (+ вода до 50)') + sl('rtT', 'Температура', 15, 55, 5, 25, '°C') +
      '<div class="axl-bench"><div class="axl-cross" id="rtX">✕</div><div class="axm-side"><button class="btn" type="button" id="rtGo">Слить и засечь время</button><p id="rtSt" class="axm-info"></p></div></div><div id="rtTbl"></div><div id="rtGr"></div>');
    h += card('l-el', 'Опыт 4 · электрохимия', 'Электролиз и законы Фарадея', 'Выберите электролит, силу тока и время — получите продукты и их количество. Затем проверьте себя: рассчитайте сами и сравните.',
      '<div class="axm-ctl"><label class="axm-sel">Электролит: <select id="elE"><option value="cug">CuSO₄(aq), графитовые электроды</option><option value="cuc">CuSO₄(aq), медные электроды</option><option value="nacl">конц. NaCl(aq), инертные</option><option value="h2so4">разб. H₂SO₄, инертные</option><option value="pbbr">расплав PbBr₂, графит</option></select></label></div>' +
      sl('elI', 'Сила тока', 0.2, 3, 0.1, 1, 'А') + sl('elT', 'Время', 5, 60, 5, 30, 'мин') + '<div id="elFig"></div><div id="elOut" class="axm-info"></div>');
    return h + '</div>';
  };

  A.hooks.push(function () {
    if (!document.getElementById('axlab')) return;
    function $(id) { return document.getElementById(id); }
    var C = A.chem;
    /* ---- титрование ---- */
    if (!S.ti) newTitr();
    function tiDraw() {
      var t = S.ti, V = t.added, pH = C.pH(0.1 * V / 1000, t.c * 0.025, (25 + V) / 1000, null), rd = t.start + V;
      $('tiFl').style.setProperty('--fl', C.indColor(t.ind, pH));
      $('buLiq').style.height = Math.max(0, 100 - rd * 2) + '%'; $('buRd').textContent = fmt(rd, 2); $('buRd').style.top = Math.min(92, rd * 2) + '%';
      $('tiSt').innerHTML = __('Начальный отсчёт: <b>') + fmt(t.start, 2) + __('</b> cm³ · сейчас: <b>') + fmt(rd, 2) + __('</b> cm³<br><span class="muted small">Добавлено ') + fmt(V, 2) + __(' cm³. Окраска меняется у конечной точки — дальше не лейте!</span>');
      $('tiTbl').innerHTML = t.rows.length ? A.table(['№', __('Начальный'), __('Конечный'), __('Титр, cm³')], t.rows.map(function (r, i) { return [i ? i : __('ориент.'), fmt(r[0], 2), fmt(r[1], 2), '<b>' + fmt(r[1] - r[0], 2) + '</b>']; })) : '';
    }
    $('tiInd').value = S.ti.ind;
    $('tiInd').addEventListener('change', function () { S.ti.ind = this.value; tiDraw(); });
    $('l-ti').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ti]'); if (b) { if (S.ti.start + S.ti.added + +b.dataset.ti <= 50) S.ti.added += +b.dataset.ti; S.ti.added = Math.round(S.ti.added * 100) / 100; tiDraw(); return; }
      if (e.target.closest('[data-tirec]')) { if (S.ti.added > 0) { S.ti.rows.push([S.ti.start, S.ti.start + S.ti.added]); S.ti.start = Math.round(rnd(0.1, 1.2) * 20) / 20; S.ti.added = 0; tiDraw(); } }
    });
    $('tiChk').addEventListener('click', function () {
      var v = num($('tiAns').value), ok = Math.abs(v - S.ti.c) / S.ti.c <= 0.01;
      $('tiRes').innerHTML = isNaN(v) ? __('Введите число.') : ok ? __('✅ <b>Верно!</b> Истинная концентрация ') + fmt(S.ti.c, 4) + __(' моль/дм³. Расчёт: c(NaOH) = 0,100 · V(титра) / 25,0.') : __('❌ Не совпадает (допуск 1 %). Проверьте: n(HCl) = 0,100 · V/1000; n(NaOH) = n(HCl); c = n / 0,0250. Считайте среднее только по согласующимся титрам.');
    });
    $('tiNew').addEventListener('click', function () { newTitr(); $('tiInd').value = 'pp'; $('tiAns').value = ''; $('tiRes').innerHTML = ''; tiDraw(); });
    tiDraw();
    /* ---- качественный анализ ---- */
    if (!S.qa) newSalt();
    function tube(label, sol, ppt) { return '<div class="axl-tube"><small>' + label + '</small><i style="background:' + (sol || 'rgba(200,220,235,.25)') + '"></i>' + (ppt ? '<em style="background:' + ppt + '"></em>' : '') + '</div>'; }
    function qaLog(t) { var l = $('qaLog'); l.innerHTML += '<p>' + t + '</p>'; l.scrollTop = 1e6; }
    function qaReset() { $('qaTubes').innerHTML = tube('0', CAT[S.qa.c].sol); $('qaLog').innerHTML = __('<p class="muted">Раствор ') + (CAT[S.qa.c].sol ? __('окрашен') : __('бесцветный')) + __('. Выберите реактив.</p>'); $('qaFlame').hidden = true; $('qaRes').innerHTML = ''; $('qaC').value = ''; $('qaA').value = ''; }
    $('l-qa').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qa]'); if (!b) return;
      var k = b.dataset.qa, c = CAT[S.qa.c], a = S.qa.a, obs = 'без видимых изменений', sol = c.sol, ppt = 0;
      if (k === 'oh') { if (c.oh) { obs = c.oh[0]; ppt = c.oh[1]; } }
      else if (k === 'ohx') { if (c.oh) { obs = c.oh[0] + ', в избытке: ' + c.ohx; ppt = c.oh[2] ? 0 : c.oh[1]; sol = c.oh[2] ? 'rgba(220,230,240,.3)' : sol; } }
      else if (k === 'oh_heat') { obs = c.nh3 ? 'выделяется газ с резким запахом — влажный красный лакмус синеет (NH₃)' : c.oh ? c.oh[0] + '; газа нет' : 'газа нет, лакмус не меняется'; ppt = c.oh ? c.oh[1] : 0; }
      else if (k === 'nh') { if (c.nh) { obs = c.nh[0]; ppt = c.nh[1]; } }
      else if (k === 'nhx') { if (c.nh) { obs = c.nh[0] + ', в избытке: ' + (c.nhx ? c.nhx[0] : 'осадок не растворяется'); ppt = c.nhx ? 0 : c.nh[1]; if (c.nhx) sol = c.nhx[1] || 'rgba(220,230,240,.3)'; } else if (S.qa.c === 'Ca²⁺') obs = 'осадка нет (в лучшем случае слабая муть)'; }
      else if (k === 'ag') { if (AN[a]) { obs = AN[a][0]; ppt = AN[a][1]; } else if (a === 'CO₃²⁻') obs = 'при добавлении HNO₃ шипение; с AgNO₃ осадка нет'; else obs = 'осадка нет'; }
      else if (k === 'ba') { if (a === 'SO₄²⁻') { obs = 'белый осадок'; ppt = 'rgba(232,232,232,.98)'; } else if (a === 'CO₃²⁻') obs = 'при добавлении HCl шипение; с BaCl₂ осадка нет'; else obs = 'осадка нет'; }
      else if (k === 'acid') { obs = a === 'CO₃²⁻' ? 'шипение; газ мутит известковую воду (CO₂)' : 'без изменений'; }
      else if (k === 'al') { obs = a === 'NO₃⁻' ? 'выделяется аммиак — влажный красный лакмус синеет' : c.nh3 ? 'выделяется аммиак (но это от NH₄⁺ — проверьте без фольги!)' : c.oh ? c.oh[0] + '; аммиака нет' : 'аммиака нет'; }
      else if (k === 'flame') { var fc = c.fl ? c.fl[1] : '#7aa6ff'; $('qaFlame').hidden = false; $('qaFlame').style.setProperty('--fc', fc); obs = 'пламя ' + (c.fl ? c.fl[0] : 'не окрашивается (бледно-голубое пламя горелки)'); }
      S.qa.n++; var tubes = $('qaTubes'); if (k !== 'flame') { tubes.insertAdjacentHTML('beforeend', tube(String(S.qa.n), sol, ppt)); if (tubes.children.length > 6) tubes.removeChild(tubes.children[1]); }
      qaLog('<b>' + b.textContent + ':</b> ' + obs + '.');
    });
    $('qaChk').addEventListener('click', function () {
      var c = $('qaC').value, a = $('qaA').value; if (!c || !a) { $('qaRes').textContent = __('Выберите катион и анион.'); return; }
      var ok = c === S.qa.c && a === S.qa.a; $('qaRes').innerHTML = ok ? __('✅ <b>Верно!</b> Использовано проб: ') + S.qa.n + '.' : '❌ ' + (c === S.qa.c ? __('Катион верный, анион — нет.') : a === S.qa.a ? __('Анион верный, катион — нет.') : __('Оба неверны.')) + __(' Попробуйте ещё реактивы. <button class="btn ghost" type="button" id="qaShow">Показать ответ</button>');
      var sh = $('qaShow'); if (sh) sh.addEventListener('click', function () { $('qaRes').innerHTML = __('Ответ: <b>') + S.qa.c + __(' и ') + S.qa.a + '</b>.'; });
    });
    $('qaNew').addEventListener('click', function () { newSalt(); qaReset(); });
    qaReset();
    /* ---- скорость ---- */
    S.rt = S.rt || [];
    function rtTime(V, t) { var c = 0.15 * V / 50, T = t + 273; return 6.0 / c * Math.exp(55 / 8.314e-3 * (1 / T - 1 / 298)) * rnd(0.97, 1.03); }
    function rtDraw() {
      $('rtVv').textContent = $('rtV').value; $('rtTv').textContent = $('rtT').value;
      $('rtTbl').innerHTML = S.rt.length ? A.table(['V(Na₂S₂O₃), cm³', __('c, моль/дм³'), 't, °C', __('время, с'), __('1/t, с⁻¹')], S.rt.map(function (r) { return [r.V, fmt(0.15 * r.V / 50, 3), r.T, fmt(r.s, 1), fmt(1 / r.s, 4)]; })) : '';
      var sameT = S.rt.filter(function (r) { return r.T === S.rt[S.rt.length - 1].T; }), sameV = S.rt.filter(function (r) { return r.V === S.rt[S.rt.length - 1].V; });
      var g = '';
      function plot(pts, xl, yl, title) {
        if (pts.length < 2) return '';
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x1 = Math.min.apply(0, xs), x2 = Math.max.apply(0, xs), y1 = Math.min.apply(0, ys), y2 = Math.max.apply(0, ys);
        if (x2 === x1 || y2 === y1) return '';
        var n = pts.length, mx = xs.reduce(function (s, v) { return s + v; }, 0) / n, my = ys.reduce(function (s, v) { return s + v; }, 0) / n, k = pts.reduce(function (s, p) { return s + (p[0] - mx) * (p[1] - my); }, 0) / pts.reduce(function (s, p) { return s + (p[0] - mx) * (p[0] - mx); }, 0), b0 = my - k * mx;
        function X(v) { return 60 + (v - x1) / (x2 - x1) * 230; } function Y(v) { return 170 - (v - y1) / (y2 - y1) * 140; }
        return { k: k, svg: '<svg viewBox="0 0 320 210" class="axm-svg" style="max-width:340px"><g font-family="Manrope,sans-serif"><path d="M50 20V180H300" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M' + X(x1) + ' ' + Y(k * x1 + b0) + 'L' + X(x2) + ' ' + Y(k * x2 + b0) + '" stroke="#b07a00" stroke-width="2" stroke-dasharray="5 4"/>' + pts.map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5" fill="#0b7a69"/>'; }).join('') + '<text x="175" y="198" text-anchor="middle" font-size="12" fill="currentColor">' + xl + '</text><text x="16" y="100" transform="rotate(-90 16 100)" text-anchor="middle" font-size="12" fill="currentColor">' + yl + '</text><text x="175" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">' + title + '</text></g></svg>' };
      }
      var p1 = plot(sameT.map(function (r) { return [0.15 * r.V / 50, 1 / r.s]; }), 'c(Na₂S₂O₃), моль/дм³', '1/t, с⁻¹', 'при ' + (sameT[0] || {}).T + ' °C');
      var p2 = plot(sameV.map(function (r) { return [1000 / (r.T + 273), Math.log(1 / r.s)]; }), '1000/T, К⁻¹', 'ln(1/t)', 'Аррениус, V = ' + (sameV[0] || {}).V + ' cm³');
      if (p1) g += p1.svg; if (p2) g += p2.svg + '<p class="axm-info">Наклон = −Ea/R → Ea ≈ <b>' + fmt(-p2.k * 1000 * 8.314e-3, 0) + ' кДж/моль</b> (в модели заложено 55).</p>';
      $('rtGr').innerHTML = g ? '<div class="axm-row">' + g + '</div>' : __('<p class="muted small">Сделайте 2+ опыта при одной температуре (разная концентрация) и 2+ при одной концентрации (разная температура) — появятся графики.</p>');
    }
    ['rtV', 'rtT'].forEach(function (id) { $(id).addEventListener('input', rtDraw); });
    $('rtGo').addEventListener('click', function () {
      var V = +$('rtV').value, T = +$('rtT').value, s = rtTime(V, T), x = $('rtX'), t0 = performance.now(), dur = Math.min(3500, s * 40), btn = this; btn.disabled = true;
      (function step(now) { var f = Math.min(1, (now - t0) / dur); x.style.setProperty('--sl', (f * 0.97).toFixed(3)); $('rtSt').innerHTML = __('Секундомер: <b>') + fmt(f * s, 1) + __(' с</b>'); if (f < 1) requestAnimationFrame(step); else { S.rt.push({ V: V, T: T, s: s }); btn.disabled = false; rtDraw(); setTimeout(function () { x.style.setProperty('--sl', 0); }, 900); } })(t0);
    });
    rtDraw();
    /* ---- электролиз ---- */
    var EL = {
      cug: ['Cu', 'O₂', 'CuSO₄(aq)', function (n) { return [__('медь: ') + fmt(n / 2 * 63.5, 3) + __(' г (Cu²⁺ + 2e⁻ → Cu)'), __('кислород: ') + fmt(n / 4 * 24000, 0) + ' cm³ (4OH⁻ → O₂ + 2H₂O + 4e⁻)', __('раствор бледнеет, становится кислым (H₂SO₄)')]; }],
      cuc: ['Cu', 'Cu²⁺', 'CuSO₄(aq)', function (n) { return [__('катод тяжелеет на ') + fmt(n / 2 * 63.5, 3) + __(' г'), __('анод теряет ') + fmt(n / 2 * 63.5, 3) + __(' г (Cu → Cu²⁺ + 2e⁻)'), __('цвет раствора не меняется — так очищают медь')]; }],
      nacl: ['H₂', 'Cl₂', 'конц. NaCl(aq)', function (n) { return [__('водород: ') + fmt(n / 2 * 24000, 0) + ' cm³', __('хлор: ') + fmt(n / 2 * 24000, 0) + __(' cm³ (часть растворяется)'), __('в растворе накапливается NaOH')]; }],
      h2so4: ['H₂', 'O₂', 'разб. H₂SO₄', function (n) { return [__('водород: ') + fmt(n / 2 * 24000, 0) + ' cm³', __('кислород: ') + fmt(n / 4 * 24000, 0) + __(' cm³ — вдвое меньше'), __('по сути разлагается вода')]; }],
      pbbr: ['Pb', 'Br₂', 'расплав PbBr₂', function (n) { return [__('свинец: ') + fmt(n / 2 * 207, 3) + __(' г'), __('бром: ') + fmt(n / 2 * 160, 3) + __(' г (бурые пары)'), __('без воды — только ионы соли')]; }]
    };
    function el() {
      var e = EL[$('elE').value], I = +$('elI').value, t = +$('elT').value, Q = I * t * 60, n = Q / 96500, r = e[3](n);
      $('elIv').textContent = fmt(I, 1); $('elTv').textContent = t;
      $('elFig').innerHTML = A.CF ? I18N.html(A.CF.cell(e[0], e[1], e[2])) : '';
      $('elOut').innerHTML = '<p>Q = I·t = ' + fmt(I, 1) + ' · ' + t * 60 + ' = <b>' + fmt(Q, 0) + __(' Кл</b>; n(e⁻) = Q/F = <b>') + fmt(n, 5) + __(' моль</b></p><p>Катод: ') + r[0] + __('</p><p>Анод: ') + r[1] + '</p><p class="muted small">' + r[2] + __('. Объёмы газов — при комнатных условиях (24 дм³/моль).</p>');
    }
    ['elE', 'elI', 'elT'].forEach(function (id) { $(id).addEventListener('input', el); }); el();
  });
})();
