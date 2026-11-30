/* Карты для раздела «История». Рисуются в SVG по реальным координатам (долгота, широта).
   HMAP.map(opts) возвращает html-рисунок. Цвета карт постоянные (как у бумажной карты),
   поэтому одинаково читаются и в светлой, и в тёмной теме сайта. */
(function () {
  var COL = {
    land: '#f4ecd8', landEdge: '#e3d6b8', sea: '#bfe1f4', seaEdge: '#5aa2d6', river: '#3f8fd2',
    bukhara: '#f7d65a', khiva: '#f4a25b', kokand: '#e79bc4', contested: '#e9b44c',
    ink: '#2a1e14', muted: '#6b5a48', title: '#5a1018', red: '#c8102e', mount: '#b59a78'
  };
  /* Береговые линии, реки и границы (приблизительно, середина XIX века). */
  var GEO = {
    caspian: [[47.5, 48.6], [49.5, 47.6], [51.5, 47.1], [53.0, 46.7], [53.2, 46.0], [52.2, 45.4], [51.3, 45.0], [50.3, 44.6], [50.8, 44.3], [51.3, 43.6], [51.6, 43.1], [52.6, 42.1], [52.9, 41.4], [53.9, 41.9], [54.3, 41.3], [53.1, 40.9], [53.0, 40.2], [52.9, 39.9], [53.6, 39.8], [53.1, 39.3], [53.9, 38.9], [53.9, 37.6], [54.0, 36.9], [53.0, 36.8], [51.5, 36.7], [49.0, 37.4], [46.5, 38.0]],
    aral: [[58.6, 45.6], [59.3, 46.3], [60.2, 46.7], [61.2, 46.7], [61.7, 46.2], [61.9, 45.4], [61.4, 44.6], [60.5, 43.8], [59.5, 43.55], [58.7, 43.9], [58.2, 44.6], [58.3, 45.2]],
    issyk: [[76.2, 42.5], [77.0, 42.75], [78.1, 42.65], [78.4, 42.35], [77.7, 42.2], [76.6, 42.25]],
    amu: [[73.6, 37.0], [72.0, 37.3], [70.5, 37.2], [69.2, 37.2], [68.0, 37.05], [67.3, 37.2], [66.2, 37.4], [65.2, 37.85], [64.3, 38.5], [63.6, 39.1], [62.5, 40.1], [61.6, 40.9], [61.1, 41.35], [60.6, 41.75], [59.9, 42.15], [59.45, 42.6], [59.2, 43.15], [59.4, 43.65]],
    syr: [[73.8, 41.1], [72.9, 40.95], [71.7, 40.95], [70.8, 40.6], [69.6, 40.3], [69.0, 40.9], [68.6, 41.8], [68.3, 42.7], [67.8, 43.5], [66.8, 44.2], [65.5, 44.85], [64.0, 45.3], [62.7, 45.65], [61.75, 46.05]],
    kara: [[73.4, 40.55], [72.7, 40.7], [72.1, 40.85], [71.7, 40.95]],
    zar: [[68.4, 39.35], [67.6, 39.5], [66.95, 39.62], [66.25, 39.9], [65.4, 40.1], [64.6, 39.85], [63.9, 39.55]],
    khiva: [[57.4, 44.4], [58.2, 44.3], [59.0, 43.85], [60.2, 43.55], [61.2, 43.2], [62.0, 42.6], [62.4, 41.6], [62.0, 40.9], [61.2, 40.5], [60.0, 40.3], [58.8, 40.6], [57.8, 41.4], [57.2, 42.4], [57.0, 43.6]],
    khivaOuter: [[50.6, 45.3], [53.5, 45.7], [55.5, 45.4], [57.4, 44.4], [57.0, 43.6], [57.2, 42.4], [57.8, 41.4], [58.8, 40.6], [60.0, 40.3], [61.2, 40.5], [61.6, 39.3], [61.0, 38.1], [59.2, 37.4], [57.2, 37.7], [55.6, 37.9], [54.2, 37.4], [53.6, 38.4], [53.2, 39.9], [53.0, 41.6], [51.8, 43.0], [50.8, 44.2]],
    bukhara: [[61.4, 44.5], [62.6, 44.2], [64.0, 43.6], [65.6, 43.0], [66.6, 42.3], [67.6, 41.4], [68.2, 40.5], [68.4, 39.8], [69.4, 39.5], [70.4, 39.3], [71.6, 39.4], [72.6, 39.2], [73.6, 38.6], [74.6, 37.9], [74.2, 37.2], [72.5, 36.9], [71.0, 37.0], [69.5, 37.05], [68.2, 36.9], [66.8, 36.9], [65.5, 37.0], [64.4, 37.3], [63.4, 38.0], [62.5, 38.8], [61.6, 39.3], [61.2, 40.5], [62.0, 40.9], [62.4, 41.6], [62.0, 42.6], [61.2, 43.2], [60.9, 43.9]],
    kokand: [[61.9, 45.3], [61.7, 46.2], [61.5, 46.8], [63.0, 46.7], [65.0, 46.3], [67.0, 45.7], [69.0, 45.1], [71.0, 44.6], [73.5, 44.0], [76.0, 43.8], [78.5, 43.4], [79.2, 42.3], [77.6, 41.2], [75.6, 40.4], [74.2, 39.8], [73.2, 39.45], [72.6, 39.2], [71.6, 39.4], [70.4, 39.3], [69.4, 39.5], [68.4, 39.8], [68.2, 40.5], [67.6, 41.4], [66.6, 42.3], [65.6, 43.0], [64.0, 43.6], [62.6, 44.2], [61.4, 44.5], [61.8, 44.9]],
    contested: [[69.4, 39.5], [70.4, 39.3], [71.6, 39.4], [72.6, 39.2], [72.7, 38.2], [72.3, 37.3], [71.0, 37.1], [69.7, 37.4], [69.2, 38.3]],
    fergana: [[70.5, 40.1], [71.2, 39.9], [72.2, 40.1], [73.2, 40.4], [73.5, 40.8], [72.8, 41.2], [71.8, 41.3], [70.9, 41.1], [70.3, 40.7]],
    zarValley: [[64.0, 39.4], [65.3, 39.75], [66.3, 39.55], [67.2, 39.4], [68.3, 39.2], [68.3, 39.6], [67.0, 39.9], [66.1, 40.15], [65.0, 40.25], [64.0, 40.0]]
  };
  var CITY = {
    'Бухара': [64.42, 39.77], 'Самарканд': [66.96, 39.65], 'Хива': [60.36, 41.38], 'Кят': [60.86, 41.72], 'Янги Ургенч': [60.63, 41.55],
    'Хазарасп': [61.07, 41.32], 'Кунград': [58.9, 43.07], 'Ходжейли': [59.45, 42.4], 'Коканд': [70.94, 40.53], 'Ташкент': [69.24, 41.3],
    'Маргилан': [71.72, 40.47], 'Риштан': [71.28, 40.36], 'Шахрихан': [72.06, 40.71], 'Чуст': [71.24, 41.0], 'Андижан': [72.34, 40.78],
    'Оренбург': [55.1, 51.77], 'Раим': [61.85, 46.02]
  };
  var NAMES = { bukhara: 'Бухарский эмират', khiva: 'Хивинское ханство', kokand: 'Кокандское ханство' };

  function frame(o) {
    var lon0 = o[0], lon1 = o[1], lat0 = o[2], lat1 = o[3], W = o[4] || 960, k = W / ((lon1 - lon0) * Math.cos((lat0 + lat1) / 2 * Math.PI / 180));
    var H = Math.round((lat1 - lat0) * k);
    return { W: W, H: H, p: function (lon, lat) { return [(lon - lon0) * Math.cos((lat0 + lat1) / 2 * Math.PI / 180) * k, (lat1 - lat) * k]; } };
  }
  function F(x) { return (+x).toFixed(1); }
  /* сглаженная кривая через точки (Катмулл-Ром) */
  function curve(pts, closed) {
    var n = pts.length, d = 'M' + F(pts[0][0]) + ' ' + F(pts[0][1]);
    var at = function (i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; };
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += ' C' + F(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + F(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + F(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + F(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + F(p2[0]) + ' ' + F(p2[1]);
    }
    return d + (closed ? 'Z' : '');
  }
  function path(fr, key, closed) { return curve(GEO[key].map(function (q) { return fr.p(q[0], q[1]); }), closed); }
  function txt(x, y, s, o) {
    o = o || {};
    var st = 'font-size:' + (o.s || 15) + 'px;font-weight:' + (o.w || 700) + (o.i ? ';font-style:italic' : '') + (o.ls ? ';letter-spacing:' + o.ls + 'px' : '');
    var attrs = ' x="' + F(x) + '" y="' + F(y) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || COL.ink) + '" style="' + st + '"' + (o.rot ? ' transform="rotate(' + o.rot + ' ' + F(x) + ' ' + F(y) + ')"' : '');
    var lines = String(s).split('\n'), lh = (o.s || 15) * 1.18, out = '';
    lines.forEach(function (ln, i) {
      var yy = y + (i - (lines.length - 1) / 2) * lh;
      out += '<text' + attrs.replace(' y="' + F(y) + '"', ' y="' + F(yy) + '"') + ' stroke="' + (o.halo === false ? 'none' : 'rgba(255,255,255,.85)') + '" stroke-width="' + (o.hw || 3.2) + '" paint-order="stroke" stroke-linejoin="round">' + ln + '</text>';
    });
    return out;
  }
  function hatch(id, c1, c2) {
    return '<pattern id="' + id + '" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="' + c1 + '"/><rect width="4" height="9" fill="' + c2 + '"/></pattern>';
  }
  function arrowHead(id, c) { return '<marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + c + '"/></marker>'; }
  function mountains(fr, lon0, lon1, lat0, lat1, n, seed) {
    var s = '', r = seed || 7;
    var rnd = function () { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (var i = 0; i < n; i++) {
      var q = fr.p(lon0 + rnd() * (lon1 - lon0), lat0 + rnd() * (lat1 - lat0)), w = 9 + rnd() * 7;
      s += '<path d="M' + F(q[0] - w) + ' ' + F(q[1] + w * .55) + ' L' + F(q[0]) + ' ' + F(q[1] - w * .6) + ' L' + F(q[0] + w) + ' ' + F(q[1] + w * .55) + '" fill="none" stroke="' + COL.mount + '" stroke-width="1.4" stroke-linejoin="round" opacity=".45"/>';
    }
    return s;
  }
  var uid = 0;
  /* opts: { title, view:[lon0,lon1,lat0,lat1,W], states:{bukhara:'focus'|'on'|'dim'}, contested, fergana, zarValley,
            cities:[...], big:[...], labels:[{t,lon,lat,s,c,i}], arrows:[{from:[lon,lat],to:[lon,lat],c,t,bend}], legend:[[color,text,hatch]], note:{t,x,y}, extra:function(fr){} } */
  function map(o) {
    var fr = frame(o.view || [50.5, 80, 35.4, 48.2, 960]), id = 'hm' + (++uid), W = fr.W, H = fr.H, s = '', K = o.fs || 1;
    var tx = function (x, y, t, op) { op = op || {}; var q = {}; for (var k in op) q[k] = op[k]; q.s = (op.s || 15) * K; q.hw = (op.hw || 3.2) * Math.sqrt(K); return txt(x, y, t, q); };
    var st = o.states || { bukhara: 'on', khiva: 'on', kokand: 'on' };
    s += '<defs>' + hatch(id + 'hk', '#fbe3cb', '#f2bf8f') + hatch(id + 'hc', '#fbe9b8', '#e7a7a0') + arrowHead(id + 'ar', COL.red) + arrowHead(id + 'ab', '#1f5a92') + '<clipPath id="' + id + 'cl"><rect width="' + W + '" height="' + H + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + 'cl)"><rect width="' + W + '" height="' + H + '" fill="' + COL.land + '"/>';
    if (o.mountains) s += mountains(fr, 72.6, 75.8, 36.6, 38.9, 12, 11) + mountains(fr, 75.5, 79.5, 38.6, 40.8, 10, 5);
    var fill = function (k) { var m = st[k]; if (!m) return null; return { fill: COL[k], op: m === 'dim' ? .38 : m === 'focus' ? .95 : .78, sw: m === 'focus' ? 3.2 : 1.8 }; };
    if (st.khiva) s += '<path d="' + path(fr, 'khivaOuter', true) + '" fill="url(#' + id + 'hk)" opacity="' + (st.khiva === 'dim' ? .4 : .85) + '" stroke="#b88a5a" stroke-width="1.4" stroke-dasharray="6 5"/>';
    ['kokand', 'bukhara', 'khiva'].forEach(function (k) {
      var f = fill(k); if (!f) return;
      s += '<path d="' + path(fr, k, true) + '" fill="' + f.fill + '" fill-opacity="' + f.op + '" stroke="' + (st[k] === 'focus' ? '#7a3b12' : '#8a6a46') + '" stroke-width="' + f.sw + '" stroke-dasharray="' + (st[k] === 'focus' ? '0' : '7 5') + '" stroke-linejoin="round"/>';
    });
    if (o.contested) s += '<path d="' + curve(GEO.contested.map(function (q) { return fr.p(q[0], q[1]); }), true) + '" fill="url(#' + id + 'hc)" stroke="' + COL.red + '" stroke-width="2" stroke-dasharray="5 4"/>';
    if (o.fergana) s += '<path d="' + path(fr, 'fergana', true) + '" fill="#b7e0a6" fill-opacity=".85" stroke="#4d8a3a" stroke-width="2"/>';
    if (o.zarValley) s += '<path d="' + path(fr, 'zarValley', true) + '" fill="#b7e0a6" fill-opacity=".9" stroke="#4d8a3a" stroke-width="2"/>';
    // моря и реки
    s += '<path d="' + path(fr, 'caspian', true) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="2"/>';
    s += '<path d="' + path(fr, 'aral', true) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="2"/>';
    s += '<path d="' + path(fr, 'issyk', true) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.6"/>';
    ['amu', 'syr', 'kara', 'zar'].forEach(function (k) { s += '<path d="' + path(fr, k, false) + '" fill="none" stroke="' + COL.river + '" stroke-width="' + (k === 'amu' || k === 'syr' ? 3.2 : 2.2) + '" stroke-linecap="round"/>'; });
    if (o.extraUnder) s += o.extraUnder(fr, id);
    // подписи морей и рек
    var lab = function (t, lon, lat, op) { var q = fr.p(lon, lat); return tx(q[0], q[1], t, op); };
    if (o.seaLabels !== false) {
      s += lab('Каспийское\nморе', 51.6, 41.0, { c: '#1d5f96', i: 1, s: 15 }) + lab('Аральское\nморе', 60.2, 45.25, { c: '#1d5f96', i: 1, s: 14 });
      s += lab('Амударья', 63.0, 39.95, { c: '#1d5f96', i: 1, s: 14, rot: -42 }) + lab('Сырдарья', 66.3, 44.75, { c: '#1d5f96', i: 1, s: 14, rot: -24 });
    }
    // названия государств
    var nm = o.stateAt || { bukhara: [65.6, 38.4], khiva: [58.7, 42.3], kokand: [74.2, 42.6] };
    if (o.stateLabels !== false) Object.keys(nm).forEach(function (k) {
      if (!st[k] || st[k] === 'dim' && !o.dimLabels) return;
      var q = fr.p(nm[k][0], nm[k][1]); s += tx(q[0], q[1], NAMES[k].replace(' ', '\n'), { s: st[k] === 'focus' ? 22 : 18, w: 800, c: k === 'kokand' ? '#6b1650' : k === 'khiva' ? '#7a3b12' : '#6b5208' });
    });
    (o.labels || []).forEach(function (l) { s += lab(l.t, l.lon, l.lat, { s: l.s || 14, c: l.c || COL.muted, i: l.i, w: l.w || 700, rot: l.rot }); });
    (o.arrows || []).forEach(function (a) {
      var p1 = fr.p(a.from[0], a.from[1]), p2 = fr.p(a.to[0], a.to[1]), mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, dx = p2[0] - p1[0], dy = p2[1] - p1[1], b = a.bend == null ? .18 : a.bend;
      var c = a.c || COL.red, m = a.c === '#1f5a92' ? 'ab' : 'ar';
      s += '<path d="M' + F(p1[0]) + ' ' + F(p1[1]) + ' Q' + F(mx - dy * b) + ' ' + F(my + dx * b) + ' ' + F(p2[0]) + ' ' + F(p2[1]) + '" fill="none" stroke="' + c + '" stroke-width="' + (a.w || 3.4) + '" stroke-linecap="round"' + (a.dash ? ' stroke-dasharray="' + a.dash + '"' : '') + ' marker-end="url(#' + id + m + ')"/>';
      if (a.t) s += tx(mx - dy * b * .55, my + dx * b * .55 - 4, a.t, { s: 14, c: c, hw: 4 });
    });
    if (o.extra) s += o.extra(fr, id, tx);
    // города
    (o.cities || []).forEach(function (c) {
      var name = c.n || c, ll = CITY[name], q = fr.p(ll[0], ll[1]), big = (o.big || []).indexOf(name) >= 0, dx = c.dx == null ? 8 : c.dx, dy = c.dy == null ? -7 : c.dy;
      s += '<circle cx="' + F(q[0]) + '" cy="' + F(q[1]) + '" r="' + F((big ? 6.5 : 4.6) * Math.sqrt(K)) + '" fill="' + (big ? COL.red : COL.ink) + '" stroke="#fff" stroke-width="2"/>';
      s += tx(q[0] + dx * K, q[1] + dy * K, name, { a: c.a || 'start', s: big ? 17 : 14, w: big ? 800 : 700 });
    });
    s += '</g>';
    // заголовок
    if (o.title) {
      var tls = o.title.split('\n'), tl = tls.length, mx = Math.max.apply(null, tls.map(function (x) { return x.length; })), tfs = Math.min(17 * K, (W - 44) / (mx * .56)), th = 16 + tl * tfs * 1.22;
      s += '<rect x="8" y="8" width="' + (W - 16) + '" height="' + F(th) + '" rx="10" fill="' + COL.title + '" opacity=".93"/>' + txt(W / 2, 8 + th / 2 + tfs * .36, o.title, { s: tfs, w: 800, c: '#fff', halo: false });
    }
    // легенда: полоса под картой
    var LH = 0;
    if (o.legend && o.legend.length) {
      var need = Math.max.apply(null, o.legend.map(function (it) { return 52 + it[1].length * 14 * K * .54; })), cols = Math.max(1, Math.min(o.legendCols || 3, o.legend.length, Math.floor((W - 28) / need))), rows = Math.ceil(o.legend.length / cols), cw = (W - 28) / cols, RH = 28 * K;
      LH = 18 + rows * RH;
      s += '<rect x="0" y="' + H + '" width="' + W + '" height="' + LH + '" fill="#fffaf0"/><path d="M0 ' + H + ' H' + W + '" stroke="#d9c7a3" stroke-width="1.4"/>';
      o.legend.forEach(function (it, i) {
        var lx = 14 + (i % cols) * cw, y = H + 12 + Math.floor(i / cols) * RH + (RH - 28) / 2, sw;
        if (it[2] === 'line') sw = '<path d="M' + (lx + 2) + ' ' + (y + 9) + ' h28" stroke="' + it[0] + '" stroke-width="3.4" marker-end="url(#' + id + (it[0] === '#1f5a92' ? 'ab' : 'ar') + ')"/>';
        else if (it[2] === 'dot') sw = '<circle cx="' + (lx + 15) + '" cy="' + (y + 9) + '" r="6" fill="' + it[0] + '" stroke="#fff" stroke-width="2"/>';
        else if (it[2] === 'river') sw = '<path d="M' + (lx + 2) + ' ' + (y + 9) + ' q7 -6 14 0 t14 0" fill="none" stroke="' + COL.river + '" stroke-width="3"/>';
        else if (it[2] === 'dash') sw = '<path d="M' + (lx + 2) + ' ' + (y + 9) + ' h28" stroke="' + it[0] + '" stroke-width="3" stroke-dasharray="6 4"/>';
        else sw = '<rect x="' + (lx + 2) + '" y="' + y + '" width="28" height="18" rx="4" fill="' + (it[2] ? 'url(#' + id + it[2] + ')' : it[0]) + '" stroke="#8a6a46" stroke-width="1"/>';
        s += sw + '<text x="' + (lx + 40) + '" y="' + (y + 9 + 5 * K) + '" fill="' + COL.ink + '" style="font-size:' + F(14 * K) + 'px;font-weight:600">' + it[1] + '</text>';
      });
    }
    if (o.note) { var n = o.note, nl = n.t.split('\n'), nh = (16 + nl.length * 19) * K, nw = n.w * K; s += '<rect x="' + n.x + '" y="' + n.y + '" width="' + F(nw) + '" height="' + F(nh) + '" rx="10" fill="#fffaf0" stroke="#d9c7a3" stroke-width="1.4"/>' + nl.map(function (ln, i) { return '<text x="' + (n.x + 12) + '" y="' + F(n.y + (22 + i * 19) * K) + '" fill="' + COL.ink + '" style="font-size:' + F(14 * K) + 'px;font-weight:' + (i === 0 && n.bold ? 800 : 600) + '">' + ln + '</text>'; }).join(''); }
    return '<div class="svgfig hmap"><svg viewBox="0 0 ' + W + ' ' + (H + LH) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (o.title || 'Карта').replace(/\n/g, ' ') + '">' + s + '</svg></div>';
  }
  window.HMAP = { map: map, COL: COL, CITY: CITY, GEO: GEO, txt: txt, curve: curve, frame: frame };
})();
