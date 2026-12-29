/* Раздел E · «Интерактивные модели»: орбитали, распределение Больцмана, равновесие N₂O₄ ⇌ 2NO₂,
   кривая титрования, цвет комплексов. Все расчёты — по настоящим формулам, без заготовленных картинок. */
(function () {
  var A = window.ACAD; A.hooks = A.hooks || [];
  var R = 8.314e-3; /* кДж/(моль·К) */

  /* ---------- общая химия для моделей и лаборатории ---------- */
  var C = A.chem = {};
  C.erfc = function (x) { var t = 1 / (1 + 0.3275911 * x), y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))); return y * Math.exp(-x * x); };
  /* pH при титровании кислоты щёлочью: nA, nB — моль, V — дм³, Ka = null для сильной кислоты */
  C.pH = function (nA, nB, V, Ka) {
    var Na = nB / V, Ca = nA / V, Kw = 1e-14, lo = -15, hi = 1;
    function f(lg) { var H = Math.pow(10, lg), An = Ka ? Ca * Ka / (Ka + H) : Ca; return H + Na - Kw / H - An; }
    for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    return -(lo + hi) / 2;
  };
  C.ind = {
    mo: { t: 'метиловый оранжевый', a: 3.1, b: 4.4, c1: [208, 52, 44], c2: [242, 194, 48] },
    bb: { t: 'бромтимоловый синий', a: 6.0, b: 7.6, c1: [236, 200, 40], c2: [47, 111, 208] },
    pp: { t: 'фенолфталеин', a: 8.3, b: 10.0, c1: [236, 242, 246], c2: [224, 86, 155] }
  };
  C.flask = function (id) { return '<svg viewBox="0 0 100 124" class="axm-flask" id="' + id + '"><path d="M21 72h58l14 34q3 10-7 10H14q-10 0-7-10z" style="fill:var(--fl,#eef2f6)"/><path d="M38 4h24v36l32 66q3 10-7 10H13q-10 0-7-10l32-66z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 4h32" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>'; };
  C.indColor = function (k, pH) {
    var d = C.ind[k], f = Math.max(0, Math.min(1, (pH - d.a) / (d.b - d.a)));
    return 'rgb(' + d.c1.map(function (v, i) { return Math.round(v + (d.c2[i] - v) * f); }).join(',') + ')';
  };

  /* ---------- 1. Орбитали ---------- */
  var ORB = {
    '1s': { n: 1, l: 0, R: 5, f: function (x, y, z, r) { return Math.exp(-r); } },
    '2s': { n: 2, l: 0, R: 14, f: function (x, y, z, r) { return (2 - r) * Math.exp(-r / 2); } },
    '2p': { n: 2, l: 1, R: 12, f: function (x, y, z, r) { return z * Math.exp(-r / 2); } },
    '3s': { n: 3, l: 0, R: 26, f: function (x, y, z, r) { return (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3); } },
    '3p': { n: 3, l: 1, R: 24, f: function (x, y, z, r) { return (6 - r) * z * Math.exp(-r / 3); } },
    '3d z²': { n: 3, l: 2, R: 22, f: function (x, y, z, r) { return (3 * z * z - r * r) * Math.exp(-r / 3); } },
    '3d xz': { n: 3, l: 2, R: 22, f: function (x, y, z, r) { return x * z * Math.exp(-r / 3); } },
    '3d x²−y²': { n: 3, l: 2, R: 22, xy: 1, f: function (x, y, z, r) { return (x * x - y * y) * Math.exp(-r / 3); } }
  };
  function drawOrb(cv, key) {
    var o = ORB[key], N = 150, img, ctx = cv.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = tmp.height = N;
    var tc = tmp.getContext('2d'); img = tc.createImageData(N, N);
    var vals = [], mx = 0;
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var a = (i / (N - 1) * 2 - 1) * o.R, b = (1 - j / (N - 1) * 2) * o.R, x = a, y = o.xy ? b : 0, z = o.xy ? 0 : b, r = Math.sqrt(x * x + y * y + z * z), v = o.f(x, y, z, r);
      vals.push(v); if (v * v > mx) mx = v * v;
    }
    vals.forEach(function (v, k) {
      var d = Math.sqrt(v * v / mx), p = k * 4, pos = v >= 0;
      img.data[p] = pos ? 11 : 217; img.data[p + 1] = pos ? 122 : 72; img.data[p + 2] = pos ? 105 : 43; img.data[p + 3] = Math.round(255 * Math.pow(d, 0.75));
    });
    tc.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
    ctx.strokeStyle = 'rgba(128,128,128,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cv.width / 2, 0); ctx.lineTo(cv.width / 2, cv.height); ctx.moveTo(0, cv.height / 2); ctx.lineTo(cv.width, cv.height / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(128,128,128,.9)'; ctx.font = (12 * cv.width / 300) + 'px Manrope,sans-serif'; ctx.fillText(o.xy ? 'x' : 'x', cv.width - 14 * cv.width / 300, cv.height / 2 - 6); ctx.fillText(o.xy ? 'y' : 'z', cv.width / 2 + 6, 14 * cv.width / 300);
    return o;
  }

  /* ---------- 2. Больцман ---------- */
  function boltzSvg(T, Ea, cat) {
    var RT = R * T, Ee = cat ? Ea * 0.6 : Ea, W = 600, H = 250, x0 = 50, y0 = 215, sx = (W - 70) / 30, sy = 170 / 0.3;
    function f(E) { return 2 / Math.sqrt(Math.PI) * Math.pow(RT, -1.5) * Math.sqrt(E) * Math.exp(-E / RT); }
    var d = 'M' + x0 + ' ' + y0, area = '';
    for (var i = 1; i <= 150; i++) { var E = i * 0.2, X = x0 + E * sx, Y = y0 - f(E) * sy; d += 'L' + X.toFixed(1) + ' ' + Y.toFixed(1); if (E >= Ee) area += (area ? 'L' : 'M' + (x0 + Ee * sx).toFixed(1) + ' ' + y0 + 'L') + X.toFixed(1) + ' ' + Y.toFixed(1); }
    var ref = ''; if (Math.abs(T - 300) > 1) { var RT0 = R * 300; ref = 'M' + x0 + ' ' + y0; for (var k = 1; k <= 150; k++) { var E2 = k * 0.2; ref += 'L' + (x0 + E2 * sx).toFixed(1) + ' ' + (y0 - 2 / Math.sqrt(Math.PI) * Math.pow(RT0, -1.5) * Math.sqrt(E2) * Math.exp(-E2 / RT0) * sy).toFixed(1); } }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="axm-svg"><g font-family="Manrope,system-ui,sans-serif">' +
      '<path d="M' + x0 + ' 20V' + y0 + 'H' + (W - 10) + '" fill="none" stroke="currentColor" stroke-width="2"/>' +
      [0, 5, 10, 15, 20, 25, 30].map(function (e) { return '<text x="' + (x0 + e * sx) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="16" fill="currentColor">' + e + '</text>'; }).join('') +
      '<text x="' + (W / 2) + '" y="' + (H - 2) + '" text-anchor="middle" font-size="17" fill="currentColor">' + __('энергия молекул, кДж/моль') + '</text>' +
      (ref ? '<path d="' + ref + '" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5" opacity=".45"/>' : '') +
      (area ? '<path d="' + area + 'L' + (x0 + 30 * sx) + ' ' + y0 + 'Z" fill="#c0392b" opacity=".28"/>' : '') +
      '<path d="' + d + '" fill="none" stroke="#0b7a69" stroke-width="3.5"/>' +
      '<path d="M' + (x0 + Ee * sx) + ' 30V' + y0 + '" stroke="' + (cat ? '#2a6fb0' : '#b07a00') + '" stroke-width="3"/><text x="' + (x0 + Ee * sx + 6) + '" y="44" font-size="18" font-weight="800" fill="' + (cat ? '#2a6fb0' : '#b07a00') + '">Ea' + (cat ? ' (кат.)' : '') + '</text>' +
      (ref ? '<text x="' + (W - 14) + '" y="30" text-anchor="end" font-size="16" fill="currentColor" opacity=".7">пунктир — 300 К</text>' : '') + '</g></svg>';
  }

  /* ---------- 3. Равновесие N₂O₄ ⇌ 2NO₂ ---------- */
  function n2o4(T, P) { var dG = 57.2 - T * 0.1758, Kp = Math.exp(-dG / (R * T)), a = Math.sqrt(Kp / (Kp + 4 * P)); return { Kp: Kp, a: a, xNO2: 2 * a / (1 + a), xN2O4: (1 - a) / (1 + a) }; }

  /* ---------- 4. Титрование ---------- */
  var ACIDS = { hcl: { t: 'HCl (сильная)', Ka: null }, ac: { t: 'CH₃COOH (Ka 1,8·10⁻⁵)', Ka: 1.8e-5 }, hf: { t: 'HF (Ka 6,8·10⁻⁴)', Ka: 6.8e-4 } };
  function titrSvg(acid, ind, Vb) {
    var Ka = ACIDS[acid].Ka, nA = 0.1 * 0.025, W = 600, H = 260, x0 = 50, y0 = 225, sx = (W - 70) / 50, sy = 200 / 14, d = '', band = C.ind[ind];
    for (var v = 0; v <= 50.001; v += 0.25) { var p = C.pH(nA, 0.1 * v / 1000, (25 + v) / 1000, Ka); d += (d ? 'L' : 'M') + (x0 + v * sx).toFixed(1) + ' ' + (y0 - p * sy).toFixed(1); }
    var pc = C.pH(nA, 0.1 * Vb / 1000, (25 + Vb) / 1000, Ka);
    return { pH: pc, svg: '<svg viewBox="0 0 ' + W + ' ' + H + '" class="axm-svg"><g font-family="Manrope,system-ui,sans-serif">' +
      '<rect x="' + x0 + '" y="' + (y0 - band.b * sy) + '" width="' + (W - 70) + '" height="' + ((band.b - band.a) * sy) + '" fill="' + C.indColor(ind, (band.a + band.b) / 2) + '" opacity=".35"/>' +
      '<path d="M' + x0 + ' 20V' + y0 + 'H' + (W - 10) + '" fill="none" stroke="currentColor" stroke-width="2"/>' +
      [0, 2, 4, 6, 8, 10, 12, 14].map(function (p) { return '<text x="' + (x0 - 6) + '" y="' + (y0 - p * sy + 4) + '" text-anchor="end" font-size="15" fill="currentColor">' + p + '</text>'; }).join('') +
      [0, 10, 20, 25, 30, 40, 50].map(function (v) { return '<text x="' + (x0 + v * sx) + '" y="' + (y0 + 16) + '" text-anchor="middle" font-size="15" fill="currentColor">' + v + '</text>'; }).join('') +
      '<path d="M' + (x0 + 25 * sx) + ' 20V' + y0 + '" stroke="currentColor" stroke-dasharray="4 5" opacity=".35"/>' +
      '<path d="' + d + '" fill="none" stroke="#0b7a69" stroke-width="3.5"/>' +
      '<circle cx="' + (x0 + Vb * sx) + '" cy="' + (y0 - pc * sy) + '" r="7" fill="#c0392b" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (W / 2) + '" y="' + (H - 2) + '" text-anchor="middle" font-size="16" fill="currentColor">' + __('V(NaOH 0,100 М), cm³ → в колбе 25,0 cm³ кислоты 0,100 М') + '</text></g></svg>' };
  }

  /* ---------- 5. Цвет комплекса ---------- */
  function wl2rgb(w) {
    var r = 0, g = 0, b = 0;
    if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
    var k = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 700 ? 0.3 + 0.7 * (780 - w) / 80 : 1; k = Math.max(0.15, k);
    return [r, g, b].map(function (v) { return Math.round(255 * Math.pow(v * k, 0.8)); });
  }
  var SEEN = [[435, 'жёлто-зелёный', '#b5c934'], [480, 'жёлтый', '#f0d23a'], [490, 'оранжевый', '#f09a2a'], [500, 'красный', '#d63a2c'], [560, 'пурпурный', '#9b2fa0'], [580, 'фиолетовый', '#6a3fc0'], [605, 'синий', '#3050c8'], [750, 'сине-зелёный', '#1f9aa8'], [900, 'голубой', '#5ab4e6']];
  function seen(w) { for (var i = 0; i < SEEN.length; i++) if (w <= SEEN[i][0]) return SEEN[i]; return SEEN[SEEN.length - 1]; }
  var CPLX = [['[Cu(H₂O)₆]²⁺', 150], ['[Cu(NH₃)₄(H₂O)₂]²⁺', 198], ['[Ti(H₂O)₆]³⁺', 239], ['[Co(NH₃)₆]³⁺', 274]];

  /* ---------- страница ---------- */
  function sl(id, lab, min, max, step, val, unit) { return '<label class="axm-sl"><span>' + lab + ': <b id="' + id + 'v">' + val + '</b> ' + (unit || '') + '</span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>'; }
  function card(id, k, t, lead, body) { return '<section class="axm-card" id="' + id + '"><span class="ax-kick">' + k + '</span><h2>' + t + '</h2><p class="ax-lead">' + lead + '</p>' + body + '</section>'; }
  A.models = function () {
    var h = '<div class="ax" id="axmodels"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление</span><h1>Интерактивные модели</h1><p class="ax-lead">Двигайте ползунки — модели пересчитываются по настоящим формулам: волновые функции водорода, распределение Максвелла–Больцмана, термодинамика равновесия, уравнение баланса зарядов, теория кристаллического поля.</p>' +
      '<nav class="ax-chips">' + [['m-orb', 'Орбитали'], ['m-bz', 'Больцман'], ['m-eq', 'Равновесие'], ['m-ti', 'Титрование'], ['m-cf', 'Цвет комплексов']].map(function (x) { return '<a class="ax-chip" href="#/e/m#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav>';
    h += card('m-orb', 'Модель 1 · строение атома', 'Атомные орбитали водорода', 'Сечение электронной плотности |ψ|². Цвет — знак волновой функции (фаза): зелёный +, красный −. Между ними — узловые поверхности, где электрона не бывает.',
      '<div class="axm-row"><canvas id="orbcv" width="600" height="600" class="axm-cv"></canvas><div class="axm-side"><div class="ax-chips" id="orbbtn">' + Object.keys(ORB).map(function (k, i) { return '<button type="button" class="ax-chip' + (i === 0 ? ' on' : '') + '" data-orb="' + k + '">' + k + '</button>'; }).join('') + '</div><div id="orbinfo" class="axm-info"></div></div></div>');
    h += card('m-bz', 'Модель 2 · кинетика', 'Распределение Больцмана и скорость', 'Закрашенная площадь — доля молекул с энергией не меньше Ea. Сравните, как сильно она растёт при нагреве и с катализатором. Масштаб Ea уменьшен, чтобы площадь была видна; расчёт доли — точный.',
      '<div id="bzsvg"></div><div class="axm-ctl">' + sl('bzT', 'Температура', 200, 1000, 10, 300, 'К') + sl('bzE', 'Ea', 5, 30, 0.5, 15, 'кДж/моль') + '<label class="axm-ck"><input type="checkbox" id="bzC"> катализатор (Ea × 0,6)</label></div><div id="bzout" class="axm-info"></div>');
    h += card('m-eq', 'Модель 3 · равновесие', 'N₂O₄ ⇌ 2NO₂: принцип Ле Шателье в цифрах', 'ΔH⦵ = +57,2 кДж/моль, ΔS⦵ = +175,8 Дж/(К·моль). Kp считается из ΔG⦵ = ΔH − TΔS, затем степень диссоциации — из давления. Цвет «шприца» — концентрация бурого NO₂.',
      '<div class="axm-row"><div class="axm-tube" id="eqtube"><div id="eqgas"></div><span>шприц с газом</span></div><div class="axm-side">' + sl('eqT', 'Температура', 250, 450, 1, 298, 'К') + sl('eqP', 'Давление', 0.2, 10, 0.1, 1, 'бар') + '<div id="eqout" class="axm-info"></div></div></div>');
    h += card('m-ti', 'Модель 4 · кислоты и основания', 'Кривая титрования', 'pH рассчитывается решением уравнения баланса зарядов на каждом шаге — без приближений. Полоса — интервал перехода выбранного индикатора: он годится, если полоса лежит на вертикальном участке.',
      '<div class="axm-ctl"><label class="axm-sel">Кислота: <select id="tiA">' + Object.keys(ACIDS).map(function (k) { return '<option value="' + k + '">' + ACIDS[k].t + '</option>'; }).join('') + '</select></label><label class="axm-sel">Индикатор: <select id="tiI">' + Object.keys(C.ind).map(function (k) { return '<option value="' + k + '"' + (k === 'pp' ? ' selected' : '') + '>' + C.ind[k].t + '</option>'; }).join('') + '</select></label></div><div id="tisvg"></div><div class="axm-row tight">' + C.flask('tifl') + '<div class="axm-side">' + sl('tiV', 'Добавлено NaOH', 0, 50, 0.1, 12.5, 'cm³') + '<div id="tiout" class="axm-info"></div></div></div>');
    h += card('m-cf', 'Модель 5 · переходные металлы', 'Расщепление Δ и цвет комплекса', 'Энергия расщепления d-орбиталей задаёт длину волны поглощаемого света: λ = hcNₐ/Δ. Мы видим дополнительный цвет.',
      sl('cfD', 'Δo', 140, 330, 1, 239, 'кДж/моль') + '<div class="axm-row tight"><div class="axm-sw" id="cfabs"><span>поглощается</span></div><div class="axm-sw" id="cfsee"><span>видим</span></div><div class="axm-side"><div id="cfout" class="axm-info"></div><div class="ax-chips" id="cfbtn">' + CPLX.map(function (c) { return '<button type="button" class="ax-chip" data-cf="' + c[1] + '">' + c[0] + '</button>'; }).join('') + '</div></div></div>');
    return h + '</div>';
  };

  A.hooks.push(function () {
    if (!document.getElementById('axmodels')) return;
    function $(id) { return document.getElementById(id); }
    function fmt(x, d) { return String(x.toFixed(d)).replace('.', ','); }
    function sci(x) { if (x === 0) return '0'; var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return e >= -2 && e <= 3 ? fmt(x, e < 0 ? 4 : 2) : fmt(m, 2) + '·10<sup>' + String(e).replace('-', '−') + '</sup>'; }
    /* орбитали */
    function orb(k) { var o = drawOrb($('orbcv'), k); $('orbinfo').innerHTML = '<p><b>' + k + '</b>: n = ' + o.n + ', l = ' + o.l + __('.</p><p>Радиальных узлов (сфер): <b>') + (o.n - o.l - 1) + __('</b>; угловых (плоскостей/конусов): <b>') + o.l + __('</b>; всего n − 1 = ') + (o.n - 1) + __('.</p><p class="muted small">Плоскость сечения: ') + (ORB[k].xy ? 'xy' : 'xz') + __('. Масштаб: ±') + ORB[k].R + __(' a₀ (a₀ = 0,053 нм).</p>'); document.querySelectorAll('#orbbtn [data-orb]').forEach(function (b) { b.classList.toggle('on', b.dataset.orb === k); }); }
    $('orbbtn').addEventListener('click', function (e) { var b = e.target.closest('[data-orb]'); if (b) orb(b.dataset.orb); }); orb('1s');
    /* Больцман */
    function bz() {
      var T = +$('bzT').value, Ea = +$('bzE').value, cat = $('bzC').checked, Ee = cat ? Ea * 0.6 : Ea; $('bzTv').textContent = T; $('bzEv').textContent = fmt(Ea, 1);
      $('bzsvg').innerHTML = boltzSvg(T, Ea, cat);
      var x = Ee / (R * T), fr = C.erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x), x0 = Ea / (R * 300), fr0 = C.erfc(Math.sqrt(x0)) + 2 * Math.sqrt(x0 / Math.PI) * Math.exp(-x0);
      var k = Math.exp(-Ee / (R * T)) / Math.exp(-Ea / (R * 300));
      $('bzout').innerHTML = __('<p>Доля молекул с E ≥ Ea: <b>') + sci(fr) + __('</b> (при 300 К без катализатора: ') + sci(fr0) + __(').</p><p>Константа скорости по Аррениусу относительно 300 К без катализатора: <b>×') + (k >= 100 ? Math.round(k).toLocaleString('ru') : fmt(k, 2)) + '</b>.</p><p class="muted small">RT = ' + fmt(R * T, 2) + __(' кДж/моль — средняя тепловая энергия на моль.</p>');
    }
    ['bzT', 'bzE', 'bzC'].forEach(function (id) { $(id).addEventListener('input', bz); }); bz();
    /* равновесие */
    function eq() {
      var T = +$('eqT').value, P = +$('eqP').value, r = n2o4(T, P); $('eqTv').textContent = T; $('eqPv').textContent = fmt(P, 1);
      var cNO2 = r.xNO2 * P / (0.08314 * T); $('eqgas').style.background = 'rgba(150,62,20,' + Math.min(0.95, cNO2 * 22).toFixed(3) + ')';
      $('eqout').innerHTML = '<p>Kp = <b>' + sci(r.Kp) + __('</b> бар · степень диссоциации α = <b>') + fmt(100 * r.a, 1) + ' %</b></p><div class="axm-bars"><div><span>NO₂</span><i style="width:' + (100 * r.xNO2).toFixed(1) + '%;background:#a5501f"></i><b>' + fmt(100 * r.xNO2, 1) + ' %</b></div><div><span>N₂O₄</span><i style="width:' + (100 * r.xN2O4).toFixed(1) + '%;background:#7a8a99"></i><b>' + fmt(100 * r.xN2O4, 1) + __(' %</b></div></div><p class="muted small">Нагрев → больше NO₂ (прямая реакция эндотермична). Сжатие → больше N₂O₄ (меньше молей газа), хотя цвет сначала темнеет: концентрация растёт от сжатия.</p>');
    }
    ['eqT', 'eqP'].forEach(function (id) { $(id).addEventListener('input', eq); }); eq();
    /* титрование */
    function ti() {
      var a = $('tiA').value, i = $('tiI').value, V = +$('tiV').value, r = titrSvg(a, i, V); $('tiVv').textContent = fmt(V, 1);
      $('tisvg').innerHTML = r.svg; $('tifl').style.setProperty('--fl', C.indColor(i, r.pH));
      var eqp = C.pH(0.0025, 0.0025, 0.05, ACIDS[a].Ka);
      $('tiout').innerHTML = __('<p>pH в колбе: <b>') + fmt(r.pH, 2) + __('</b></p><p>pH в точке эквивалентности (25,0 cm³): <b>') + fmt(eqp, 2) + '</b>.' + (ACIDS[a].Ka ? __(' При 12,5 cm³ (полунейтрализация) pH = pKa = ') + fmt(-Math.log10(ACIDS[a].Ka), 2) + '.' : '') + '</p><p class="muted small">' + __(C.ind[i].t) + __(': переход ') + fmt(C.ind[i].a, 1) + '–' + fmt(C.ind[i].b, 1) + '. ' + (eqp > 7.5 && i === 'mo' ? __('Для слабой кислоты не годится — изменит цвет задолго до эквивалентности.') : __('Посмотрите, лежит ли полоса на вертикальном участке.')) + '</p>';
    }
    ['tiA', 'tiI', 'tiV'].forEach(function (id) { $(id).addEventListener('input', ti); }); ti();
    /* цвет */
    function cf() {
      var D = +$('cfD').value, w = 119627 / D, rgb = wl2rgb(w), s = seen(w); $('cfDv').textContent = D;
      $('cfabs').style.background = 'rgb(' + rgb.join(',') + ')'; $('cfsee').style.background = s[2];
      $('cfout').innerHTML = __('<p>λ поглощения = <b>') + Math.round(w) + __(' нм</b> · раствор выглядит <b>') + __(s[1]) + __('</b>.</p><p class="muted small">Сильнее лиганд → больше Δ → поглощение сдвигается в синюю сторону. Цвета приближённые (цветовой круг).</p>');
    }
    $('cfD').addEventListener('input', cf); $('cfbtn').addEventListener('click', function (e) { var b = e.target.closest('[data-cf]'); if (b) { $('cfD').value = b.dataset.cf; cf(); } }); cf();
  });
})();
