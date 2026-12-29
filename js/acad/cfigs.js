/* Общие SVG-рисунки для курсов IGCSE / A Level. Все рисунки — Cheminy. */
(function () {
  var A = window.ACAD, F = 'font-family="Manrope,system-ui,sans-serif"', C = 'currentColor', G = '#0b7a69', Y = '#b07a00', R = '#c0392b', B = '#2a6fb0';
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 17) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + ' fill="' + (o.c || C) + '">' + s + '</text>'; }
  function arrow(x1, y1, x2, y2, c) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + c + '" stroke-width="3" marker-end="url(#ah' + c.slice(1) + ')"/>'; }
  function defs() { return '<defs>' + [G, Y, R, B].map(function (c) { return '<marker id="ah' + c.slice(1) + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker>'; }).join('') + '</defs>'; }
  var CF = A.CF = {};

  /* Энергетический профиль: exo = true/false; cat = показать путь с катализатором */
  CF.profile = function (exo, cat) {
    var r = exo ? 130 : 230, p = exo ? 240 : 150, top = 50;
    var path = 'M70 ' + r + 'H170C250 ' + r + ' 250 ' + top + ' 310 ' + top + 'S370 ' + p + ' 450 ' + p + 'H600';
    var catP = 'M170 ' + r + 'C250 ' + r + ' 250 ' + (top + 60) + ' 310 ' + (top + 60) + 'S370 ' + p + ' 450 ' + p;
    return '<svg viewBox="0 0 640 320" role="img" aria-label="Энергетический профиль"><g ' + F + '>' + defs() +
      '<path d="M50 20V290H620" fill="none" stroke="' + C + '" stroke-width="2"/>' +
      t(22, 160, 'энергия', { a: 'middle', fs: 16 }).replace('<text', '<text transform="rotate(-90 22 160)"') + t(560, 312, 'ход реакции →', { a: 'middle', fs: 15 }) +
      '<path d="' + path + '" fill="none" stroke="' + G + '" stroke-width="5" stroke-linecap="round"/>' +
      (cat ? '<path d="' + catP + '" fill="none" stroke="' + B + '" stroke-width="3.5" stroke-dasharray="9 7"/>' + '<path d="M110 ' + (exo ? 214 : 110) + 'H150" stroke="' + B + '" stroke-width="3.5" stroke-dasharray="9 7"/>' + t(158, (exo ? 220 : 116), 'с катализатором', { fs: 14, c: B, w: 700 }) : '') +
      t(62, r + 26, 'реагенты', { w: 700 }) + t(456, p - 12, 'продукты', { w: 700 }) +
      '<path d="M150 ' + top + 'H310" stroke="' + C + '" stroke-dasharray="4 6" opacity=".45"/>' +
      arrow(150, r, 150, top + 4, Y) + t(140, (r + top) / 2 + 6, 'Ea', { a: 'end', w: 800, c: Y, fs: 19 }) +
      '<path d="M170 ' + r + 'H600" stroke="' + C + '" stroke-dasharray="4 6" opacity=".45"/>' +
      arrow(596, r, 596, p + (exo ? -4 : 4), exo ? R : B) + t(584, (r + p) / 2 + 6, 'ΔH ' + (exo ? '< 0' : '> 0'), { a: 'end', w: 800, c: exo ? R : B, fs: 18 }) +
      '</g></svg>';
  };

  /* Объём газа — время для двух опытов */
  CF.gasCurve = function () {
    function curve(k, vmax, c, dash) { var d = 'M70 270'; for (var i = 1; i <= 50; i++) { var x = i * 10, y = vmax * (1 - Math.exp(-k * x)); d += 'L' + (70 + x) + ' ' + (270 - y).toFixed(1); } return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="4.5"' + (dash ? ' stroke-dasharray="10 7"' : '') + '/>'; }
    return '<svg viewBox="0 0 640 330" role="img" aria-label="Объём газа от времени"><g ' + F + '>' +
      '<path d="M70 20V270H600" fill="none" stroke="' + C + '" stroke-width="2"/>' +
      t(26, 145, 'объём CO₂, cm³', { a: 'middle', fs: 16 }).replace('<text', '<text transform="rotate(-90 26 145)"') + t(335, 312, 'время, с', { a: 'middle', fs: 16 }) +
      curve(0.022, 220, G) + curve(0.008, 220, Y, true) +
      '<path d="M70 50H600" stroke="' + C + '" stroke-dasharray="4 6" opacity=".4"/>' + t(596, 42, 'одинаковый конечный объём', { a: 'end', fs: 14 }) +
      '<path d="M380 176H420" stroke="' + G + '" stroke-width="4.5"/>' + t(430, 182, 'порошок', { w: 700, c: G }) + '<path d="M380 208H420" stroke="' + Y + '" stroke-width="4.5" stroke-dasharray="10 7"/>' + t(430, 214, 'кусочки', { w: 700, c: Y }) +
      '<path d="M70 270L150 129" stroke="' + R + '" stroke-width="2" stroke-dasharray="3 5"/>' + t(200, 254, 'наклон касательной = начальная скорость', { fs: 14, c: R }) +
      '</g></svg>';
  };

  /* Распределение Максвелла–Больцмана: mode 'T' — две температуры; 'cat' — Ea с катализатором */
  CF.boltz = function (mode) {
    function f(E, kT) { return 2 * Math.sqrt(E / Math.PI) * Math.pow(kT, -1.5) * Math.exp(-E / kT); }
    function curve(kT, c, dash, fillFrom) {
      var d = 'M70 270', area = 'M' + (70 + fillFrom * 50) + ' 270', sc = 480;
      for (var i = 1; i <= 104; i++) { var E = i * 0.1, x = 70 + E * 50, y = 270 - f(E, kT) * sc; d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); if (E >= fillFrom) area += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); }
      return (fillFrom ? '<path d="' + area + 'L590 270z" fill="' + c + '" opacity=".3"/>' : '') + '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="4"' + (dash ? ' stroke-dasharray="10 7"' : '') + '/>';
    }
    var ea = 3.6, eac = 2.0, out = '<svg viewBox="0 0 640 330" role="img" aria-label="Распределение Больцмана"><g ' + F + '>' +
      '<path d="M70 20V270H610" fill="none" stroke="' + C + '" stroke-width="2"/>' +
      t(30, 145, 'доля молекул', { a: 'middle', fs: 16 }).replace('<text', '<text transform="rotate(-90 30 145)"') + t(340, 300, 'энергия молекул →', { a: 'middle', fs: 16 }) +
      t(70, 290, '0', { a: 'middle', fs: 15 });
    if (mode === 'T') {
      out += curve(1.6, R, true, ea) + curve(1.0, G, false, ea) +
        '<path d="M' + (70 + ea * 50) + ' 40V270" stroke="' + Y + '" stroke-width="3"/>' + t(70 + ea * 50 + 8, 58, 'Ea', { w: 800, c: Y, fs: 19 }) +
        t(160, 52, 'T₁', { w: 800, c: G, fs: 19 }) + t(300, 150, 'T₂ > T₁', { w: 800, c: R, fs: 17 }) +
        t(600, 210, 'при T₂ гораздо больше', { a: 'end', fs: 14, c: R }) + t(600, 228, 'молекул с E ≥ Ea', { a: 'end', fs: 14, c: R });
    } else {
      out += curve(1.0, G, false, eac) +
        '<path d="M' + (70 + ea * 50) + ' 40V270" stroke="' + Y + '" stroke-width="3"/>' + t(70 + ea * 50 + 8, 58, 'Ea', { w: 800, c: Y, fs: 19 }) +
        '<path d="M' + (70 + eac * 50) + ' 110V270" stroke="' + B + '" stroke-width="3" stroke-dasharray="8 6"/>' + t(70 + eac * 50 + 8, 140, 'Ea кат.', { w: 800, c: B, fs: 15 }) +
        t(600, 200, 'катализатор: кривая та же,', { a: 'end', fs: 14, c: B }) + t(600, 218, 'а доля с E ≥ Ea больше', { a: 'end', fs: 14, c: B });
    }
    return out + '</g></svg>';
  };

  /* Электролизёр */
  CF.cell = function (left, right, liquid) {
    return '<svg viewBox="0 0 640 330" role="img" aria-label="Схема электролиза"><g ' + F + '>' + defs() +
      '<path d="M150 120V290H490V120" fill="none" stroke="' + C + '" stroke-width="3"/>' +
      '<rect x="152" y="170" width="336" height="118" fill="' + B + '" opacity=".13"/>' + t(320, 278, liquid, { a: 'middle', fs: 15 }) +
      '<rect x="215" y="100" width="22" height="150" rx="4" fill="#555"/><rect x="403" y="100" width="22" height="150" rx="4" fill="#555"/>' +
      '<path d="M226 100V40H300M340 40H414V100" fill="none" stroke="' + C + '" stroke-width="2.5"/>' +
      '<path d="M300 22V58M314 30V50M326 22V58M340 30V50" stroke="' + C + '" stroke-width="3"/>' +
      t(290, 20, '−', { a: 'middle', w: 800, fs: 18 }) + t(350, 20, '+', { a: 'middle', w: 800, fs: 18 }) +
      t(226, 88, __('катод (−)'), { a: 'end', w: 800, c: B }).replace('x="226"', 'x="208"') + t(432, 88, __('анод (+)'), { w: 800, c: R }) +
      t(130, 205, left, { a: 'end', w: 700, c: B, fs: 16 }) + t(510, 205, right, { w: 700, c: R, fs: 16 }) +
      arrow(380, 220, 250, 220, B) + t(315, 212, __('катионы'), { a: 'middle', fs: 13, c: B }) +
      arrow(260, 245, 390, 245, R) + t(325, 262, __('анионы'), { a: 'middle', fs: 13, c: R }) +
      '</g></svg>';
  };

  /* Формы молекул (ОЭПВО): набор карточек */
  CF.shapes = function () {
    function atom(x, y, r, c, l) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' + (l ? t(x, y + 5, l, { a: 'middle', fs: 13, w: 800, c: '#fff' }) : ''); }
    function bond(x1, y1, x2, y2, dash) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + C + '" stroke-width="4"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; }
    function wedge(x1, y1, x2, y2) { var dx = y2 - y1, dy = x1 - x2, L = Math.sqrt(dx * dx + dy * dy), k = 6 / L; return '<path d="M' + x1 + ' ' + y1 + 'L' + (x2 + dx * k).toFixed(1) + ' ' + (y2 + dy * k).toFixed(1) + 'L' + (x2 - dx * k).toFixed(1) + ' ' + (y2 - dy * k).toFixed(1) + 'z" fill="' + C + '"/>'; }
    function lp(x, y, rot) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="18" fill="' + Y + '" opacity=".45" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>'; }
    function card(i, name, ang, ex, body) { var x = (i % 3) * 213, y = Math.floor(i / 3) * 210; return '<g transform="translate(' + x + ' ' + y + ')"><rect x="4" y="4" width="205" height="200" rx="16" fill="none" stroke="' + C + '" opacity=".18"/>' + body + t(106, 170, name, { a: 'middle', fs: 15, w: 800 }) + t(106, 192, ang + ' · ' + ex, { a: 'middle', fs: 13, c: G, w: 700 }) + '</g>'; }
    var c = 'M', cx = 106, cy = 80, cen = '#0b7a69', o = '#7a8a99';
    return '<svg viewBox="0 0 640 420" role="img" aria-label="Формы молекул"><g ' + F + '>' +
      card(0, 'линейная', '180°', 'CO₂', bond(36, cy, 176, cy) + atom(36, cy, 13, o) + atom(176, cy, 13, o) + atom(cx, cy, 17, cen)) +
      card(1, 'плоский треугольник', '120°', 'BF₃', bond(cx, cy, cx, 22) + bond(cx, cy, 52, 112) + bond(cx, cy, 160, 112) + atom(cx, 22, 13, o) + atom(52, 112, 13, o) + atom(160, 112, 13, o) + atom(cx, cy, 17, cen)) +
      card(2, 'тетраэдр', '109,5°', 'CH₄', bond(cx, cy, cx, 22) + bond(cx, cy, 48, 112) + wedge(cx, cy, 150, 122) + bond(cx, cy, 166, 98, true) + atom(cx, 22, 12, o) + atom(48, 112, 12, o) + atom(150, 122, 12, o) + atom(166, 98, 12, o) + atom(cx, cy, 17, cen)) +
      card(3, 'тригональная пирамида', '107°', 'NH₃', lp(cx, 34, 0) + bond(cx, cy, 48, 116) + wedge(cx, cy, 150, 126) + bond(cx, cy, 168, 100, true) + atom(48, 116, 12, o) + atom(150, 126, 12, o) + atom(168, 100, 12, o) + atom(cx, cy, 17, B)) +
      card(4, 'угловая', '104,5°', 'H₂O', lp(78, 42, -30) + lp(134, 42, 30) + bond(cx, cy, 52, 120) + bond(cx, cy, 160, 120) + atom(52, 120, 12, o) + atom(160, 120, 12, o) + atom(cx, cy, 17, R)) +
      card(5, 'октаэдр', '90°', 'SF₆', bond(cx, cy, cx, 20) + bond(cx, cy, cx, 140) + bond(cx, cy, 40, cy) + bond(cx, cy, 172, cy) + wedge(cx, cy, 146, 112) + bond(cx, cy, 66, 48, true) + atom(cx, 20, 11, o) + atom(cx, 140, 11, o) + atom(40, cy, 11, o) + atom(172, cy, 11, o) + atom(146, 112, 11, o) + atom(66, 48, 11, o) + atom(cx, cy, 17, Y)) +
      '</g></svg>';
  };
})();
