/* Разделы химии на странице выбора после входа: A общая, B органическая, C неорганическая, D скрыт, E академическая.
   Рисунки — штриховые SVG на клетчатом фоне (цвет берётся из currentColor карточки). */
I18N.data(function () {
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 9) + '" font-family="JetBrains Mono,monospace" fill="currentColor" stroke="none"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' font-weight="700"' : '') + (o.o ? ' opacity="' + o.o + '"' : '') + '>' + s + '</text>'; }
  function hex(cx, cy, r, ring) {
    var p = [], i; for (i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + p.join(' ') + '"/>' + (ring ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.55).toFixed(1) + '"/>' : '');
  }
  function tile(x, y, sym, z, m) {
    return '<rect x="' + x + '" y="' + y + '" width="24" height="27" rx="3"/>' + t(x + 3, y + 8, z, { s: 6 }) + t(x + 12, y + 19, sym, { s: 11, a: 'middle', b: 1 }) + t(x + 12, y + 25, m, { s: 4.5, a: 'middle', o: 0.8 });
  }
  function drop(x, y, s) { s = s || 1; return '<path d="M' + x + ' ' + y + ' q' + (6 * s) + ' ' + (9 * s) + ' 0 ' + (13 * s) + ' q' + (-6 * s) + ' ' + (-4 * s) + ' 0 ' + (-13 * s) + 'z"/>'; }
  var G = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  /* бензольное кольцо с двойными связями (формула Кекуле) */
  function hexK(cx, cy, r) {
    var p = [], i; for (i = 0; i < 6; i++) { var a = Math.PI / 3 * i - Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    var h = '<polygon points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>';
    [0, 2, 4].forEach(function (k) {
      var a = p[k], b = p[(k + 1) % 6], f = 0.72, s = 0.16;
      var ax = cx + (a[0] - cx) * f, ay = cy + (a[1] - cy) * f, bx = cx + (b[0] - cx) * f, by = cy + (b[1] - cy) * f;
      var dx = (bx - ax) * s, dy = (by - ay) * s;
      h += '<path d="M' + (ax + dx).toFixed(1) + ' ' + (ay + dy).toFixed(1) + 'L' + (bx - dx).toFixed(1) + ' ' + (by - dy).toFixed(1) + '"/>';
    });
    return h;
  }
  function penta(cx, cy, r) { var p = [], i; for (i = 0; i < 5; i++) { var a = 2 * Math.PI / 5 * i - Math.PI / 2; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '"/>'; }
  /* клетка элемента, слегка повёрнутая */
  function tileR(x, y, w, hh, sym, z, m, rot) {
    var cx = x + w / 2, cy = y + hh / 2;
    return '<g transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="3" fill="currentColor" fill-opacity=".1"/>' +
      t(x + 3, y + hh * 0.24, z, { s: hh * 0.17 }) + t(cx, y + hh * 0.66, sym, { s: hh * 0.38, a: 'middle', b: 1 }) + t(cx, y + hh * 0.9, m, { s: hh * 0.14, a: 'middle', o: 0.8 }) + '</g>';
  }
  function atom(cx, cy, rx, ry, n) { return '<g transform="translate(' + cx + ' ' + cy + ')"><ellipse rx="' + rx + '" ry="' + ry + '"/><ellipse rx="' + rx + '" ry="' + ry + '" transform="rotate(60)"/><ellipse rx="' + rx + '" ry="' + ry + '" transform="rotate(-60)"/><circle r="' + n + '" fill="currentColor"/></g>'; }
  function target(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.28).toFixed(1) + '" fill="currentColor"/>'; }
  function cube(x, y, s) { var d = s * 0.42; return '<path d="M' + x + ' ' + (y + d) + 'h' + s + 'v' + s + 'h-' + s + 'z M' + (x + d) + ' ' + y + 'h' + s + 'v' + s + 'h-' + s + 'z M' + x + ' ' + (y + d) + 'l' + d + ' -' + d + 'M' + (x + s) + ' ' + (y + d) + 'l' + d + ' -' + d + 'M' + (x + s) + ' ' + (y + d + s) + 'l' + d + ' -' + d + 'M' + x + ' ' + (y + d + s) + 'l' + d + ' -' + d + '" stroke-width="1.8"/>' +
    '<g fill="currentColor"><circle cx="' + x + '" cy="' + (y + d) + '" r="2.6"/><circle cx="' + (x + d + s) + '" cy="' + y + '" r="2.6"/><circle cx="' + (x + s) + '" cy="' + (y + d + s) + '" r="2.6"/></g>'; }
  function peaks(x, y, w, h, dots) {   /* оси и кривая с двумя пиками */
    var P = function (fx, fy) { return (x + w * fx).toFixed(1) + ' ' + (y + h * fy).toFixed(1); };
    return '<path d="M' + x + ' ' + y + 'v' + h + 'h' + w + '"/><path d="M' + P(0.04, 0.95) + 'C' + P(0.1, 0.95) + ' ' + P(0.11, 0.08) + ' ' + P(0.2, 0.08) + 'C' + P(0.29, 0.08) + ' ' + P(0.3, 0.78) + ' ' + P(0.4, 0.78) + 'C' + P(0.48, 0.78) + ' ' + P(0.5, 0.34) + ' ' + P(0.6, 0.34) + 'C' + P(0.7, 0.34) + ' ' + P(0.74, 0.92) + ' ' + P(0.97, 0.93) + '" stroke-width="1.7"/>' +
      (dots ? '<circle cx="' + (x + w * 0.2).toFixed(1) + '" cy="' + (y + h * 0.08).toFixed(1) + '" r="2.4" fill="currentColor"/><circle cx="' + (x + w * 0.6).toFixed(1) + '" cy="' + (y + h * 0.34).toFixed(1) + '" r="2.4" fill="currentColor"/>' : '');
  }
  function helix(x, y, h) { return '<path d="M' + x + ' ' + y + 'q12 ' + (h / 4) + ' 0 ' + (h / 2) + 't0 ' + (h / 2) + 'M' + (x + 12) + ' ' + y + 'q-12 ' + (h / 4) + ' 0 ' + (h / 2) + 't0 ' + (h / 2) + '" stroke-width="1.2"/><path d="M' + (x + 2) + ' ' + (y + h * 0.18) + 'h8M' + (x + 2) + ' ' + (y + h * 0.5) + 'h8M' + (x + 2) + ' ' + (y + h * 0.82) + 'h8" stroke-width=".9"/>'; }
  /* рисунки карточек: ART — компьютер (220×130), ART_M — телефон (узкая полоса 100×140) */
  var ART = {
    A: '<g ' + G + '>' + drop(20, 10, 1.1) + target(22, 54, 8) + atom(80, 46, 30, 11, 5) +
      '<path d="M132 30v28h36" stroke-width="1.2"/><path d="M135 32q5 22 30 24" stroke-width="1.3"/><path d="M140 34v24" stroke-width=".8" stroke-dasharray="2 2"/>' +
      '<g stroke-width="1">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (12 + i * 8) + '" y="92" width="7" height="7" fill="currentColor" fill-opacity="' + (0.12 + i * 0.09).toFixed(2) + '"/>'; }).join('') + '</g>' +
      '<ellipse cx="96" cy="112" rx="9" ry="5.5"/><ellipse cx="111" cy="110" rx="9" ry="5.5"/>' +
      '<path d="M134 92v28h40" stroke-width="1.2"/><path d="M136 116q8 0 12 -10t6 -6q4 6 12 6h6" stroke-width="1.3"/><path d="M152 96v24" stroke-width=".8" stroke-dasharray="2 2"/>' + drop(196, 98, 1.1) + '</g>' +
      t(126, 18, 'pH = −lg[H⁺]', { s: 8.5 }) + t(128, 76, 'v = k·[A]·[B]', { s: 8 }) + t(12, 112, '0  pH 7  14', { s: 6 }) + t(156, 104, 'Eₐ', { s: 6 }),
    B: '<g ' + G + '>' + '<path d="M88 22l8 -7 8 7 8 -7 8 7 8 -7 8 7"/>' + penta(168, 22, 9) +
      hexK(28, 62, 13) + '<path d="M28 49v-10"/>' + hexK(74, 54, 13) + hexK(96.5, 54, 13) +
      hexK(144, 72, 11) + '<path d="M144 83v8"/>' + hexK(184, 62, 12) + '<path d="M184 74v9"/>' +
      '<path d="M64 112l10 -6 10 6M74 106v-10M75 106v-10M84 112l8 -4" stroke-width="1.2"/></g>' +
      t(8, 16, 'CH₃–CH₂–OH', { s: 8 }) + t(22, 36, 'CH₃', { s: 6.5 }) + t(8, 100, 'C₆H₆', { s: 8 }) + t(138, 101, 'OH', { s: 6.5 }) + t(176, 93, 'NH₂', { s: 7 }) +
      t(48, 116, 'H₃C', { s: 5.5 }) + t(71, 94, 'O', { s: 5.5 }) + t(94, 112, 'OH', { s: 5.5 }) + t(150, 120, 'CₙH₂ₙ₊₂', { s: 10 }),
    C: '<g ' + G + ' stroke-width="1.4">' + tileR(10, 8, 28, 32, 'Cl', '17', '35,45', -4) + tileR(60, 10, 22, 26, 'O', '8', '16,00', 3) + tileR(112, 4, 22, 26, 'N', '7', '14,01', -3) +
      tileR(172, 28, 22, 26, 'Na', '11', '22,99', 4) + tileR(10, 62, 26, 30, 'Cu', '29', '63,55', -3) + tileR(62, 62, 24, 28, 'Fe', '26', '55,85', 4) + tileR(170, 70, 28, 32, 'K', '19', '39,10', -4) +
      cube(112, 60, 28) + '</g>' + t(172, 18, 'H₂SO₄', { s: 8 }) + t(10, 118, 'HCl + NaOH', { s: 8 }),
    /* бланк ответов теста: кружки A–D, по одному закрашенному в строке, и годы */
    D: (function () { var h = '<g fill="none" stroke="currentColor" stroke-width="1.3">', pick = [1, 3, 0, 2, 1];
      for (var r = 0; r < 5; r++) for (var c = 0; c < 4; c++) h += '<circle cx="' + (92 + c * 22) + '" cy="' + (18 + r * 22) + '" r="7.5"' + (pick[r] === c ? ' fill="currentColor"' : '') + '/>';
      h += '</g>'; for (var r2 = 0; r2 < 5; r2++) h += t(70, 22 + r2 * 22, String(r2 + 1), { s: 9, a: 'end', b: 1 });
      ['A', 'B', 'C', 'D'].forEach(function (l, c) { h += t(92 + c * 22, 9, l, { s: 6, a: 'middle', o: 0.7 }); });
      return h + t(24, 40, '2004', { s: 10, b: 1 }) + t(24, 70, '2007', { s: 9, o: 0.6 }) + t(24, 100, '2010', { s: 10, b: 1 }) + t(196, 120, '…', { s: 12, a: 'middle', o: 0.6 }); })(),
    E: '<g ' + G + '>' + target(24, 34, 10) + peaks(64, 40, 64, 46, 1) + peaks(158, 52, 36, 26, 0) + helix(24, 64, 30) +
      '<path d="M160 88l-4 30l44 4" stroke-width="1.2"/><path d="M160 112q14 -2 22 -14t18 -4" stroke-width="1.3"/><circle cx="176" cy="103" r="2.4" fill="currentColor"/></g>' +
      t(118, 16, 'k = A·e^(−Eₐ/RT)', { s: 9.5, a: 'middle', b: 1 }) + t(162, 34, '∂ψ/∂t', { s: 8 }) + t(104, 106, 'ΔH < 0', { s: 7 }) + t(30, 124, 'ΔG = ΔH − TΔS', { s: 8, b: 1 }) + t(120, 124, 'λ, нм', { s: 7 })
  };
  var ART_M = {
    A: '<g ' + G + '><path d="M8 6v28h34" stroke-width="1.1"/><path d="M11 8q4 20 28 23" stroke-width="1.2"/>' +
      '<ellipse cx="66" cy="18" rx="9" ry="5.5"/><ellipse cx="80" cy="18" rx="9" ry="5.5"/>' + atom(40, 64, 25, 9, 4.5) + target(84, 50, 7) + drop(82, 82, 1) + drop(14, 106, 1) + '</g>' +
      t(32, 112, 'v = k·[A]·[B]', { s: 6 }),
    B: '<g ' + G + ' stroke-width="1.4">' + hexK(22, 22, 10) + '<path d="M22 32v7"/>' + '<path d="M60 36l10 -5 10 5M70 31v-9M71 31v-9" stroke-width="1.1"/>' +
      hexK(28, 70, 12) + hexK(48.8, 70, 12) + penta(20, 112, 8) + '<path d="M40 124l8 -6 8 6 8 -6" stroke-width="1.2"/></g>' +
      t(18, 49, 'OH', { s: 5.5 }) + t(52, 40, 'H₃C', { s: 5 }) + t(80, 40, 'OH', { s: 5 }) + t(68, 16, 'O', { s: 5 }) + t(72, 70, 'C₆H₆', { s: 7 }) + t(72, 92, 'R–OH', { s: 7.5 }) +
      t(26, 128, 'H₂N', { s: 6 }) + t(66, 122, 'COOH', { s: 6.5 }),
    C: '<g ' + G + ' stroke-width="1.3">' + tileR(66, 8, 22, 26, 'Cl', '17', '35,45', 4) + cube(14, 46, 24) + tileR(70, 52, 18, 22, 'O', '8', '16,00', -4) +
      tileR(6, 96, 18, 22, 'N', '7', '14,01', 0) + tileR(30, 94, 20, 24, 'Fe', '26', '55,85', 4) + tileR(70, 104, 18, 22, 'Na', '11', '22,99', -2) + '</g>' +
      t(8, 18, 'HCl + NaOH', { s: 6 }),
    D: (function () { var h = '<g fill="none" stroke="currentColor" stroke-width="1.2">', pick = [2, 0, 3, 1];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) h += '<circle cx="' + (26 + c * 17) + '" cy="' + (40 + r * 22) + '" r="6"' + (pick[r] === c ? ' fill="currentColor"' : '') + '/>';
      return h + '</g>' + t(50, 22, '2004–2010', { s: 8, a: 'middle', b: 1 }); })(),
    E: '<g ' + G + '><g transform="translate(20 26)" stroke-width="1.3"><ellipse cx="-6" cy="-6" rx="4.5" ry="8" transform="rotate(-45 -6 -6)"/><ellipse cx="6" cy="-6" rx="4.5" ry="8" transform="rotate(45 6 -6)"/><ellipse cx="-6" cy="6" rx="4.5" ry="8" transform="rotate(45 -6 6)"/><ellipse cx="6" cy="6" rx="4.5" ry="8" transform="rotate(-45 6 6)"/></g>' +
      peaks(54, 36, 38, 22, 0) + peaks(8, 72, 52, 34, 1) + helix(72, 78, 26) + '</g>' +
      t(56, 22, 'ΔE = hν', { s: 8, b: 1 }) + t(10, 130, 'k = A·e^(−Eₐ/RT)', { s: 5.5 })
  };
  window.SECTIONS = {
    list: [
      { id: 'A', title: __('Общая химия'), text: __('Атом, моль, растворы, кинетика.') },
      { id: 'B', title: __('Органическая химия'), text: __('Углеводороды, спирты, кислоты, белки.') },
      { id: 'C', title: __('Неорганическая химия'), text: __('Неметаллы, кислоты, металлы, осадки.') },
      { id: 'D', title: __('Подготовка к национальному сертификату'), text: __('Тесты прошлых лет: 2004–2010, по 5 вариантов.') },
      { id: 'E', title: __('Педагогическая химия'), text: __('Статьи и задачи повышенного уровня.'), dark: 1 }
    ],
    art: function (id) { return '<svg class="art-d" viewBox="0 0 220 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ART[id] + '</svg><svg class="art-m" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + ART_M[id] + '</svg>'; }
  };
});
