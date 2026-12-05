/* Разделы химии на странице выбора после входа: A общая, B органическая, C неорганическая, D скрыт, E академическая.
   Рисунки — штриховые SVG на клетчатом фоне (цвет берётся из currentColor карточки). */
I18N.data(function () {
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 9) + '" font-family="JetBrains Mono,monospace" fill="currentColor"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' font-weight="700"' : '') + (o.o ? ' opacity="' + o.o + '"' : '') + '>' + s + '</text>'; }
  function hex(cx, cy, r, ring) {
    var p = [], i; for (i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + p.join(' ') + '"/>' + (ring ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.55).toFixed(1) + '"/>' : '');
  }
  function tile(x, y, sym, z, m) {
    return '<rect x="' + x + '" y="' + y + '" width="24" height="27" rx="3"/>' + t(x + 3, y + 8, z, { s: 6 }) + t(x + 12, y + 19, sym, { s: 11, a: 'middle', b: 1 }) + t(x + 12, y + 25, m, { s: 4.5, a: 'middle', o: 0.8 });
  }
  function drop(x, y, s) { s = s || 1; return '<path d="M' + x + ' ' + y + ' q' + (6 * s) + ' ' + (9 * s) + ' 0 ' + (13 * s) + ' q' + (-6 * s) + ' ' + (-4 * s) + ' 0 ' + (-13 * s) + 'z"/>'; }
  var G = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ART = {
    A: '<g ' + G + '>' +
      '<g transform="translate(110 64)"><ellipse rx="36" ry="13"/><ellipse rx="36" ry="13" transform="rotate(60)"/><ellipse rx="36" ry="13" transform="rotate(-60)"/><circle r="6" fill="currentColor"/></g>' +
      drop(18, 10) + drop(196, 100, 1.1) + '<circle cx="22" cy="58" r="9"/><circle cx="22" cy="58" r="2.4" fill="currentColor"/>' +
      '<path d="M152 34v34h44"/><path d="M155 37q6 26 38 29" stroke-width="1.3"/><circle cx="160" cy="50" r="1.3" fill="currentColor"/><circle cx="168" cy="58" r="1.3" fill="currentColor"/>' +
      '<g stroke-width="1.2">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (10 + i * 9) + '" y="94" width="8" height="8"' + (i < 6 ? ' fill="currentColor" fill-opacity="' + (0.18 + i * 0.1) + '"' : '') + '/>'; }).join('') + '</g>' +
      '<circle cx="152" cy="108" r="6"/><circle cx="165" cy="108" r="6"/>' + '<path d="M176 122v-22h36" stroke-width="1.2"/><path d="M178 120h8q4 -16 8 0h14" stroke-width="1.3"/></g>' +
      t(150, 20, 'pH = −lg[H⁺]', { s: 8.5 }) + t(150, 86, 'v = k·[A]·[B]', { s: 8.5 }) + t(10, 112, '0   pH 7   14', { s: 6.5 }),
    B: '<g ' + G + '>' + hex(34, 58, 14, 1) + '<path d="M34 44v-9"/>' + hex(97, 60, 16) + hex(124.7, 60, 16) +
      '<path d="M90 16l9 -6 9 6 9 -6 9 6 9 -6"/>' + '<polygon points="172,8 182,15 178,27 166,27 162,15"/>' +
      hex(156, 76, 11) + '<path d="M156 87v8"/>' + hex(196, 72, 12) + '<path d="M196 60v-9"/>' +
      '<path d="M70 106l10 -6 10 6M80 100v-9M90 106l8 -4"/></g>' +
      t(8, 18, 'CH₃–CH₂–OH', { s: 8.5 }) + t(29, 32, 'CH₃', { s: 7 }) + t(10, 104, 'C₆H₆', { s: 8.5 }) + t(150, 104, 'OH', { s: 7 }) + t(188, 48, 'NH₂', { s: 7 }) + t(148, 122, 'CₙH₂ₙ₊₂', { s: 9 }),
    C: '<g ' + G + ' stroke-width="1.4">' + tile(10, 10, 'Cl', '17', '35,45') + tile(52, 22, 'O', '8', '16,00') + tile(112, 8, 'N', '7', '14,01') + tile(176, 40, 'Na', '11', '22,99') +
      tile(10, 64, 'Cu', '29', '63,55') + tile(52, 66, 'Fe', '26', '55,85') + tile(182, 86, 'K', '19', '39,10') + '</g>' +
      '<g ' + G + '><path d="M112 58l26 -10 22 12 -26 10z"/><path d="M112 58v28l22 12v-28M160 60v28l-26 10M138 48v28M112 86l26 -10 22 12"/>' +
      '<g fill="currentColor">' + [[112, 58], [138, 48], [160, 60], [134, 70], [112, 86], [138, 76], [160, 88], [134, 98]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6"/>'; }).join('') + '</g></g>' +
      t(176, 22, 'H₂SO₄', { s: 8.5 }) + t(10, 118, 'HCl + NaOH', { s: 8 }),
    D: '<g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="110" cy="64" r="42" stroke-dasharray="2 4"/></g>' +
      t(110, 84, '?', { s: 58, a: 'middle', b: 1 }) + t(48, 32, '?', { s: 16, a: 'middle', b: 1, o: 0.55 }) + t(168, 42, '?', { s: 14, a: 'middle', b: 1, o: 0.5 }) + t(56, 112, '?', { s: 14, a: 'middle', b: 1, o: 0.5 }) + t(170, 112, '?', { s: 16, a: 'middle', b: 1, o: 0.55 }),
    E: '<g ' + G + '><circle cx="20" cy="32" r="10"/><circle cx="20" cy="32" r="2.6" fill="currentColor"/>' +
      '<path d="M62 100v-62M62 100h60"/><path d="M66 96q8 -50 18 -40t14 10q6 -22 12 -2t10 22" stroke-width="1.8"/><circle cx="84" cy="56" r="2.6" fill="currentColor"/><circle cx="108" cy="58" r="2.6" fill="currentColor"/>' +
      '<path d="M146 76v-28M146 76h40"/><path d="M148 74q10 -30 18 -22t16 20"/><circle cx="168" cy="56" r="2" fill="currentColor"/>' +
      '<path d="M160 118v-26M160 118h42"/><path d="M162 112q16 -18 38 -20"/>' +
      '<path d="M14 64q12 8 0 16t0 16q12 8 0 16M28 64q-12 8 0 16t0 16q-12 8 0 16" stroke-width="1.3"/><path d="M16 70h10M16 86h10M16 102h10" stroke-width="1"/></g>' +
      t(110, 18, 'k = A·e^(−Eₐ/RT)', { s: 9.5, a: 'middle', b: 1 }) + t(176, 36, '∂ψ/∂t', { s: 8 }) + t(118, 112, 'ΔH < 0', { s: 7 }) + t(46, 124, 'ΔG = ΔH − TΔS', { s: 8 })
  };
  window.SECTIONS = {
    list: [
      { id: 'A', title: __('Общая химия'), text: __('Атомно-молекулярное строение, моль, растворы, кинетика.') },
      { id: 'B', title: __('Органическая химия'), text: __('Углеводороды, кислородсодержащие и азотсодержащие вещества, белки, углеводы.') },
      { id: 'C', title: __('Неорганическая химия'), text: __('Периодическая таблица, водород, металлы и неметаллы, оксиды.') },
      { id: 'D', title: '? ? ?', text: __('Что здесь появится?'), locked: 1 },
      { id: 'E', title: __('Академическая химия'), text: __('Научные статьи, обсуждения и задачи повышенного уровня.'), dark: 1 }
    ],
    art: function (id) { return '<svg viewBox="0 0 220 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ART[id] + '</svg>'; }
  };
});
