/* Схемы для тем истории: должности, цепочки, шкалы времени, диаграммы.
   Цвета берутся из классов .svgfig (как у химии), поэтому схемы следуют теме сайта. */
(function () {
  function F(x) { return (+x).toFixed(1); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  /* текст с переносом по словам: возвращает строки не длиннее max символов */
  function tr(s) { return typeof window.__ === 'function' ? window.__(String(s)) : String(s); }
  function wrap(s, max) {
    var out = [], cur = '';
    tr(s).split('\n').forEach(function (para) {
      cur = '';
      para.split(' ').forEach(function (w) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
      out.push(cur);
    });
    if (window.__wrapped) out.forEach(function (l) { window.__wrapped.add(l); }); return out;
  }
  function T(x, y, s, o) {
    o = o || {}; if (o.c === 'wt') o.c = '';
    var lines = o.max ? wrap(s, o.max) : tr(s).split('\n'), fs = o.s || 15, lh = fs * 1.25, y0 = y - (lines.length - 1) * lh / 2;
    return lines.map(function (ln, i) { return '<text x="' + F(x) + '" y="' + F(y0 + i * lh) + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + fs + '"' + (o.b ? ' font-weight="800"' : o.w ? ' font-weight="' + o.w + '"' : '') + (o.c ? ' class="' + o.c + '"' : '') + '>' + esc(ln) + '</text>'; }).join('');
  }
  var LIGHT = { br: 'hl1', co: 'hl2', mu: 'hl3' };
  function box(x, y, w, h, cls, rx) { cls = LIGHT[cls] || cls; return '<rect x="' + F(x) + '" y="' + F(y) + '" width="' + F(w) + '" height="' + F(h) + '" rx="' + (rx == null ? 12 : rx) + '" class="' + cls + '"/>'; }
  function arrow(x1, y1, x2, y2, cls) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 9, p = function (d) { return F(x2 - s * Math.cos(a - d)) + ',' + F(y2 - s * Math.sin(a - d)); };
    return '<line x1="' + F(x1) + '" y1="' + F(y1) + '" x2="' + F(x2 - 4 * Math.cos(a)) + '" y2="' + F(y2 - 4 * Math.sin(a)) + '" class="' + (cls || 'smu') + '" stroke-width="2.4"/><polygon points="' + F(x2) + ',' + F(y2) + ' ' + p(.45) + ' ' + p(-.45) + '" class="' + ((cls || 'smu') === 'sbr' ? 'br' : (cls || 'smu') === 'sco' ? 'co' : 'mu') + '"/>';
  }
  function svg(w, h, inner, label) { return '<div class="svgfig"><svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + inner + '</svg></div>'; }

  /* Схема должностей: правитель сверху, под ним карточки «должность — чем занимался». */
  function org(o) {
    var W = 360, allShort = (o.groups || [{ items: o.items }]).every(function (g) { return g.items.every(function (it) { return !it[1]; }); }), cols = allShort ? (o.cols || 1) : 1, gap = 10, cw = (W - 24 - gap * (cols - 1)) / cols, s = '', y = 12;
    var rootLines = wrap(o.rootSub || '', 34), rh = 52 + (o.rootSub ? rootLines.length * 19 : 0);
    s += box(12, y, W - 24, rh, 'br', 16) + T(W / 2, y + 30, o.root, { s: Math.min(21, (W - 50) / (tr(o.root).length * .58)), b: 1, c: 'wt' });
    if (o.rootSub) s += rootLines.map(function (l, i) { return T(W / 2, y + 54 + i * 19, l, { s: 14.5, c: 'wt' }); }).join('');
    y += rh;
    var groups = o.groups || [{ items: o.items }];
    groups.forEach(function (g) {
      s += '<line x1="' + W / 2 + '" y1="' + y + '" x2="' + W / 2 + '" y2="' + (y + 18) + '" class="smu" stroke-width="2.4"/>'; y += 18;
      if (g.h) { var gl = wrap(g.h, 30); s += box(40, y, W - 80, 14 + gl.length * 19, 'co', 12) + gl.map(function (l, i) { return T(W / 2, y + 22 + i * 19, l, { s: 15, b: 1, c: 'wt' }); }).join(''); y += 14 + gl.length * 19; s += '<line x1="' + W / 2 + '" y1="' + y + '" x2="' + W / 2 + '" y2="' + (y + 14) + '" class="smu" stroke-width="2.4"/>'; y += 14; }
      var rowH = [], items = g.items;
      for (var i = 0; i < items.length; i += cols) {
        var hmax = 0;
        for (var j = i; j < Math.min(i + cols, items.length); j++) { var n = items[j][1] ? wrap(items[j][1], 34).length : 0; hmax = Math.max(hmax, (n ? 44 : 38) + n * 19); }
        for (var k = i; k < Math.min(i + cols, items.length); k++) {
          var x = 12 + (k - i) * (cw + gap), it = items[k], ls = it[1] ? wrap(it[1], 34) : [];
          s += box(x, y, cw, hmax, 'sf2', 12) + '<rect x="' + F(x) + '" y="' + F(y) + '" width="6" height="' + hmax + '" rx="3" class="br"/>';
          s += (cols > 1 ? T(x + cw / 2 + 3, y + 25, it[0], { s: Math.min(17, (cw - 14) / (tr(it[0]).length * .6)), b: 1, c: 'brd' }) : T(x + 16, y + 25, it[0], { s: 17.5, b: 1, a: 'start', c: 'brd' })) + ls.map(function (l, q) { return T(x + 16, y + 46 + q * 19, l, { s: 15, a: 'start' }); }).join('');
        }
        y += hmax + 10;
      }
    });
    return svg(W, y + 4, s, o.label || o.root);
  }
  /* Цепочка: блоки сверху вниз со стрелками */
  function chain(items, o) {
    o = o || {}; var W = 360, s = '', y = 8;
    items.forEach(function (it, i) {
      var t = typeof it === 'string' ? it : it.t, ls = wrap(t, 32), h = 24 + ls.length * 21, cls = (it.c || (i === items.length - 1 && o.lastHi ? 'br' : 'sf2'));
      s += box(8, y, W - 16, h, cls, 14) + ls.map(function (l, q) { return T(W / 2, y + 28 + q * 21, l, { s: 16.5, w: cls === 'br' ? 800 : 600, c: cls === 'br' || cls === 'co' ? 'wt' : '' }); }).join('');
      y += h;
      if (i < items.length - 1) { s += arrow(W / 2, y + 2, W / 2, y + 24, 'sbr'); y += 28; }
    });
    return svg(W, y + 8, s, o.label);
  }
  /* Шкала времени по годам */
  function timeline(ev, o) {
    o = o || {}; var W = 360, s = '', y = 16, x0 = Math.max(76, 14 + Math.max.apply(null, ev.map(function (e) { return tr(e[0]).length; })) * 10.6);
    var cw = Math.max(14, Math.floor((W - x0 - 22) / 8.6)); var total = 0; ev.forEach(function (e) { total += 30 + wrap(e[1], cw).length * 20; });
    s += '<line x1="' + x0 + '" y1="10" x2="' + x0 + '" y2="' + (total + 10) + '" class="sbr" stroke-width="3"/>';
    ev.forEach(function (e) {
      var ls = wrap(e[1], cw), h = 30 + ls.length * 20;
      s += '<circle cx="' + x0 + '" cy="' + (y + 12) + '" r="8" class="' + (e[2] ? 'co' : 'br') + '" stroke="var(--surface)" stroke-width="3"/>';
      s += T(x0 - 14, y + 18, e[0], { s: 18, b: 1, a: 'end', c: e[2] ? 'cod' : 'brd' });
      s += ls.map(function (l, q) { return T(x0 + 18, y + 18 + q * 20, l, { s: 16, a: 'start', w: q === 0 ? 700 : 500 }); }).join('');
      y += h;
    });
    return svg(W, y + 6, s, o.label);
  }
  /* Горизонтальные столбики: [подпись, значение, текст значения, класс] */
  function bars(rows, o) {
    o = o || {}; var W = 360, max = Math.max.apply(null, rows.map(function (r) { return r[1]; })), s = '', y = 8, bw = W - 24 - 120;
    if (o.title) { s += T(W / 2, 22, o.title, { s: 17, b: 1 }); y = 38; }
    rows.forEach(function (r) {
      var w = Math.max(10, r[1] / max * bw);
      s += T(12, y + 18, r[0], { s: 16, a: 'start', b: 1 });
      s += box(12, y + 28, w, 30, r[3] || 'br', 9) + T(12 + w + 8, y + 49, r[2], { s: 16.5, a: 'start', b: 1 });
      y += 70;
    });
    return svg(W, y + 4, s, o.label);
  }
  /* «Солнце»: центр и окружающие плашки */
  function hub(center, items, o) {
    o = o || {}; var W = 360, cx = W / 2, cy = o.cy || 175, R = o.R || 118, n = items.length, s = '', H = cy * 2 + 10;
    items.forEach(function (it, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = cy + R * .92 * Math.sin(a);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + F(x) + '" y2="' + F(y) + '" class="sln" stroke-width="2"/>';
    });
    items.forEach(function (it, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, w = Math.max(70, tr(it).length * 9.4 + 20), x = Math.max(4 + w / 2, Math.min(W - 4 - w / 2, cx + R * Math.cos(a))), y = cy + R * .92 * Math.sin(a);
      s += box(x - w / 2, y - 18, w, 36, 'sf2', 18) + T(x, y + 6, it, { s: 16, b: 1 });
    });
    var cw = Math.max(110, tr(center).length * 11 + 30);
    s += box(cx - cw / 2, cy - 30, cw, 60, 'br', 30) + T(cx, cy + 7, center, { s: 20, b: 1, c: 'wt' });
    return svg(W, H, s, o.label);
  }
  /* Сетка плашек с заголовком */
  function tiles(title, items, o) {
    o = o || {}; var W = 360, cols = o.cols || 2, gap = 8, cw = (W - 16 - gap * (cols - 1)) / cols, s = '', y = 8;
    if (title) { s += T(W / 2, 24, title, { s: 17, b: 1, max: 34 }); y = 8 + wrap(title, 34).length * 22 + 8; }
    var tw = cols > 2 ? 10 : cols > 1 ? 15 : 30, dw = cols > 2 ? 11 : cols > 1 ? 17 : 34;
    for (var i = 0; i < items.length; i += cols) {
      var hmax = 0;
      for (var j = i; j < Math.min(i + cols, items.length); j++) hmax = Math.max(hmax, 20 + wrap(items[j][0], tw).length * 20 + (items[j][1] ? wrap(items[j][1], dw).length * 18 + 6 : 0));
      for (var k = i; k < Math.min(i + cols, items.length); k++) {
        var x = 8 + (k - i) * (cw + gap), it = items[k], cls = it[2] || 'sf2', tl = wrap(it[0], tw), dl = it[1] ? wrap(it[1], dw) : [];
        s += box(x, y, cw, hmax, cls, 12);
        s += tl.map(function (l, q) { return T(x + cw / 2, y + 25 + q * 20, l, { s: cols > 2 ? 15 : 16.5, b: 1, c: cls === 'br' || cls === 'co' ? 'wt' : 'brd' }); }).join('');
        s += dl.map(function (l, q) { return T(x + cw / 2, y + 28 + tl.length * 20 + q * 18, l, { s: cols > 2 ? 13.5 : 14.5, c: cls === 'br' || cls === 'co' ? 'wt' : 'mu' }); }).join('');
      }
      y += hmax + gap;
    }
    return svg(W, y + 2, s, o.label || title);
  }
  window.HD = { org: org, chain: chain, timeline: timeline, bars: bars, hub: hub, tiles: tiles, svg: svg, T: T, box: box, arrow: arrow, wrap: wrap };
})();
