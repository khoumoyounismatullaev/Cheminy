/* 3D-просмотр без библиотек: атомы с оболочками, молекулы, ядра, орбитали, кристаллическая решётка.
   Рисуем на canvas: вращение мышью или пальцем, кнопки приближения, автоповорот, подписи. Разметка: <div class="m3d" data-m3d='{...}'></div> */
(function () {
  var PAL = { H: '#e6ecf4', D: '#a8c4ff', C: '#4b5563', O: '#e5483f', N: '#3b6fe0', S: '#e3c235', Na: '#9b6bf2', Cl: '#34b26a', p: '#ef6b57', n: '#9aa5b1', e: '#2f80ed', Ba: '#c58b3c', Kr: '#38a3a5', Th: '#8d7ba8',
    F: '#9fe27a', Br: '#a8452f', I: '#7b3fa0', P: '#f08a24', B: '#f2b6a0', Si: '#c9a46a', Be: '#b8e05a', Mg: '#5fb86a', Ca: '#8fae3c', K: '#8a5cd6', Li: '#c77dff', Al: '#a7adb8', Fe: '#d1793e', Cu: '#c8783c', Zn: '#7d80b0', Mn: '#9c7ac7', Cr: '#8aa0b8', Xe: '#4aa8c8', M: '#c0c6cf', e2: '#2f80ed' };
  var RAD = { H: .34, D: .4, C: .55, O: .5, N: .5, S: .68, Na: .5, Cl: .68, F: .46, Br: .74, I: .82, P: .66, B: .5, Si: .7, Be: .45, Mg: .6, Ca: .7, K: .72, Li: .5, Al: .62, Fe: .6, Cu: .6, Zn: .6, Mn: .62, Cr: .62, Xe: .8, M: .55 };
  var POS = '#3b6fe0', NEG = '#ef6b57', AX = ['#3b6fe0', '#ef6b57', '#e3a82a'];
  var NAMES = { s: 's', px: 'px', py: 'py', pz: 'pz', p3: 'p ×3', dz2: 'dz²', dxy: 'dxy', dxz: 'dxz', dyz: 'dyz', dx2: 'dx²−y²' };

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function shade(h, f) { var c = rgb(h), t = f > 0 ? 255 : 0, a = Math.abs(f); return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * a); }).join(',') + ')'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function tr(t) { return window.__ ? window.__(t) : t; }

  /* ядро: нуклоны (протоны и нейтроны) укладываем по золотой спирали внутри шара */
  function nucleons(S, cx, cy, cz, p, n, rn, seed) {
    var N = p + n, R = rn * Math.cbrt(N) * 1.12, r = rng(seed || 7), kinds = [], i;
    for (i = 0; i < N; i++) kinds.push(i < p ? 'p' : 'n');
    for (i = N - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = kinds[i]; kinds[i] = kinds[j]; kinds[j] = t; }
    for (i = 0; i < N; i++) {
      var rr = N === 1 ? 0 : R * Math.cbrt((i + .5) / N), y = 1 - 2 * (i + .5) / N, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963;
      S.push({ x: cx + rr * q * Math.cos(a), y: cy + rr * y, z: cz + rr * q * Math.sin(a), r: rn, c: PAL[kinds[i]], k: kinds[i] });
    }
    return R + rn;
  }


  /* центральный атом X и лиганды L по направлениям dirs, длина d, кратности ords */
  function star(at, bd, X, L, dirs, d, ords) { var c = at(X, 0, 0, 0); dirs.forEach(function (v, i) { var u = norm(v); bd(c, at(Array.isArray(L) ? L[i] : L, u[0] * d, u[1] * d, u[2] * d), ords ? ords[i] : 1); }); return c; }
  var TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], TRI = [[0, 1, 0], [.866, -.5, 0], [-.866, -.5, 0]], LIN = [[-1, 0, 0], [1, 0, 0]];
  var OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], TBP = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-.5, 0, .866], [-.5, 0, -.866]];
  function di(a, b, o, d) { return function (at, bd) { var x = (d || 1.3) / 2; bd(at(a, -x, 0, 0), at(b, x, 0, 0), o); }; }
  var LIB = {
    h2: di('H', 'H', 1, .8), n2: di('N', 'N', 3, 1.1), cl2: di('Cl', 'Cl', 1, 2), f2: di('F', 'F', 1, 1.4), br2: di('Br', 'Br', 1, 2.3), i2: di('I', 'I', 1, 2.6),
    hcl: di('H', 'Cl', 1, 1.4), hf: di('H', 'F', 1, 1), hbr: di('H', 'Br', 1, 1.5), co: di('C', 'O', 3, 1.15), nacl: di('Na', 'Cl', 1, 2.4), lif: di('Li', 'F', 1, 1.6),
    ccl4: function (at, bd) { star(at, bd, 'C', 'Cl', TET, 1.75); },
    sih4: function (at, bd) { star(at, bd, 'Si', 'H', TET, 1.45); },
    nh4: function (at, bd) { star(at, bd, 'N', 'H', TET, 1.05); },
    bf3: function (at, bd) { star(at, bd, 'B', 'F', TRI, 1.3); },
    so3: function (at, bd) { star(at, bd, 'S', 'O', TRI, 1.42, [2, 2, 2]); },
    becl2: function (at, bd) { star(at, bd, 'Be', 'Cl', LIN, 1.75); },
    bef2: function (at, bd) { star(at, bd, 'Be', 'F', LIN, 1.4); },
    pcl5: function (at, bd) { star(at, bd, 'P', 'Cl', TBP, 2); },
    sf6: function (at, bd) { star(at, bd, 'S', 'F', OCT, 1.55); },
    so2: function (at, bd) { var s = at('S', 0, .25, 0); bd(s, at('O', -1.24, -.45, 0), 2); bd(s, at('O', 1.24, -.45, 0), 2); },
    h2s: function (at, bd) { var s = at('S', 0, -.2, 0); bd(s, at('H', -.95, .75, 0)); bd(s, at('H', .95, .75, 0)); },
    h3o: function (at, bd) { var o = at('O', 0, .3, 0); for (var k = 0; k < 3; k++) { var an = k * 2.094395 + .4; bd(o, at('H', Math.cos(an) * .92, -.25, Math.sin(an) * .92)); } },
    ph3: function (at, bd) { var p = at('P', 0, .4, 0); for (var k = 0; k < 3; k++) { var an = k * 2.094395 + .4; bd(p, at('H', Math.cos(an) * 1.05, -.5, Math.sin(an) * 1.05)); } },
    hcn: function (at, bd) { var c = at('C', 0, 0, 0); bd(c, at('H', -1.05, 0, 0)); bd(c, at('N', 1.15, 0, 0), 3); },
    c2h2: function (at, bd) { var a = at('C', -.6, 0, 0), b = at('C', .6, 0, 0); bd(a, b, 3); bd(a, at('H', -1.65, 0, 0)); bd(b, at('H', 1.65, 0, 0)); },
    c2h4: function (at, bd) { var a = at('C', -.67, 0, 0), b = at('C', .67, 0, 0); bd(a, b, 2); bd(a, at('H', -1.25, .93, 0)); bd(a, at('H', -1.25, -.93, 0)); bd(b, at('H', 1.25, .93, 0)); bd(b, at('H', 1.25, -.93, 0)); },
    c2h6: function (at, bd) { var a = at('C', -.77, 0, 0), b = at('C', .77, 0, 0); bd(a, b); [0, 1, 2].forEach(function (k) { var an = k * 2.094 + .5; bd(a, at('H', -1.15, Math.cos(an) * 1, Math.sin(an) * 1)); bd(b, at('H', 1.15, Math.cos(an + 1.047) * 1, Math.sin(an + 1.047) * 1)); }); },
    c6h6: function (at, bd) { var c = [], k; for (k = 0; k < 6; k++) c.push(at('C', Math.cos(k * 1.0472) * 1.4, Math.sin(k * 1.0472) * 1.4, 0)); for (k = 0; k < 6; k++) { bd(c[k], c[(k + 1) % 6], k % 2 ? 1 : 2); bd(c[k], at('H', Math.cos(k * 1.0472) * 2.45, Math.sin(k * 1.0472) * 2.45, 0)); } },
    ch3oh: function (at, bd) { var c = at('C', -.7, 0, 0), o = at('O', .7, 0, 0); bd(c, o); bd(o, at('H', 1.1, .85, 0)); [0, 1, 2].forEach(function (k) { var an = k * 2.094 + .3; bd(c, at('H', -1.1, Math.cos(an), Math.sin(an))); }); },
    ch3cooh: function (at, bd) { var c1 = at('C', -1.3, 0, 0), c2 = at('C', .2, 0, 0); bd(c1, c2); bd(c2, at('O', .85, 1.05, 0), 2); var o = at('O', .9, -1.1, 0); bd(c2, o); bd(o, at('H', 1.85, -1, 0)); [0, 1, 2].forEach(function (k) { var an = k * 2.094 + .3; bd(c1, at('H', -1.7, Math.cos(an) * .95, Math.sin(an) * .95)); }); },
    hcho: function (at, bd) { var c = at('C', 0, 0, 0); bd(c, at('O', 1.2, 0, 0), 2); bd(c, at('H', -.6, .95, 0)); bd(c, at('H', -.6, -.95, 0)); },
    h2o2: function (at, bd) { var a = at('O', -.72, 0, 0), b = at('O', .72, 0, 0); bd(a, b); bd(a, at('H', -1.05, .9, .1)); bd(b, at('H', 1.05, .1, .9)); },
    hno3: function (at, bd) { var n = at('N', 0, 0, 0), o1 = at('O', -1.15, .55, 0); bd(n, o1); bd(o1, at('H', -1.95, 0, 0)); bd(n, at('O', 1.1, .65, 0), 2); bd(n, at('O', 0, -1.2, 0)); },
    h3po4: function (at, bd) { var p = at('P', 0, 0, 0), d = TET.map(norm); bd(p, at('O', d[0][0] * 1.5, d[0][1] * 1.5, d[0][2] * 1.5), 2); for (var k = 1; k < 4; k++) { var o = at('O', d[k][0] * 1.55, d[k][1] * 1.55, d[k][2] * 1.55); bd(p, o); bd(o, at('H', d[k][0] * 2.4, d[k][1] * 2.4 + .3, d[k][2] * 2.4)); } },
    co3: function (at, bd) { star(at, bd, 'C', 'O', TRI, 1.28, [2, 1, 1]); },
    so4: function (at, bd) { star(at, bd, 'S', 'O', TET, 1.45, [2, 2, 1, 1]); },
    mno4: function (at, bd) { star(at, bd, 'Mn', 'O', TET, 1.6, [2, 2, 2, 1]); },
    no3: function (at, bd) { star(at, bd, 'N', 'O', TRI, 1.25, [2, 1, 1]); },
    xef4: function (at, bd) { star(at, bd, 'Xe', 'F', [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], 1.9); },
    clf3: function (at, bd) { star(at, bd, 'Cl', 'F', [[0, 1, 0], [0, -1, 0], [1, 0, 0]], 1.65); },
    sf4: function (at, bd) { star(at, bd, 'S', 'F', [[0, 1, 0], [0, -1, 0], [.87, 0, .5], [-.87, 0, .5]], 1.6); },
    o3: function (at, bd) { var o = at('O', 0, .3, 0); bd(o, at('O', -1.1, -.4, 0), 2); bd(o, at('O', 1.1, -.4, 0)); },
    p4: function (at, bd) { var d = TET.map(norm), i, j, idx = d.map(function (v) { return at('P', v[0] * 1.1, v[1] * 1.1, v[2] * 1.1); }); for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) bd(idx[i], idx[j]); },
    s8: function (at, bd) { var k, idx = []; for (k = 0; k < 8; k++) idx.push(at('S', Math.cos(k * .785) * 1.8, (k % 2 ? .45 : -.45), Math.sin(k * .785) * 1.8)); for (k = 0; k < 8; k++) bd(idx[k], idx[(k + 1) % 8]); },
    /* фрагменты решёток как молекулы */
    diamond: function (at, bd) { var c = at('C', 0, 0, 0), d = TET.map(norm); d.forEach(function (v) { var x = at('C', v[0] * 1.55, v[1] * 1.55, v[2] * 1.55); bd(c, x); d.forEach(function (w) { if (w === v) return; bd(x, at('C', (v[0] - w[0]) * 1.55, (v[1] - w[1]) * 1.55, (v[2] - w[2]) * 1.55)); }); }); },
    graphite: function (at, bd) { var k, l, idx = {}; for (l = 0; l < 2; l++) for (k = 0; k < 6; k++) { var a = k * 1.0472; idx[l + '_' + k] = at('C', Math.cos(a) * 1.4 + l * 1.4, l * 1.6 - .8, Math.sin(a) * 1.4); } for (l = 0; l < 2; l++) for (k = 0; k < 6; k++) bd(idx[l + '_' + k], idx[l + '_' + ((k + 1) % 6)], 1); },
    sio2: function (at, bd) { var si = at('Si', 0, 0, 0), d = TET.map(norm); d.forEach(function (v) { var o = at('O', v[0] * 1.5, v[1] * 1.5, v[2] * 1.5); bd(si, o); bd(o, at('Si', v[0] * 3, v[1] * 3, v[2] * 3)); }); },
    metal: function (at, bd) { var i, j, k; for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) for (k = -1; k <= 1; k += 2) at('M', i * 1.1, j * 1.1, k * 1.1); at('M', 0, 0, 0); for (i = 0; i < 8; i++) bd(8, i, 1); },
    ice: function (at, bd) { var o = at('O', 0, 0, 0), d = TET.map(norm); bd(o, at('H', d[0][0] * .95, d[0][1] * .95, d[0][2] * .95)); bd(o, at('H', d[1][0] * .95, d[1][1] * .95, d[1][2] * .95)); d.forEach(function (v, i) { var o2 = at('O', v[0] * 2.75, v[1] * 2.75, v[2] * 2.75); bd(o2, at('H', v[0] * 2.75 + .6, v[1] * 2.75 + .6, v[2] * 2.75 - .3)); if (i > 1) bd(o, at('H', v[0] * 1.8, v[1] * 1.8, v[2] * 1.8)); }); }
  };
  /* молекулы: координаты в условных единицах, длина связи около 1,2 */
  function mol(name) {
    var A = [], B = [], k;
    function at(s, x, y, z) { A.push({ s: s, x: x, y: y, z: z }); return A.length - 1; }
    function bd(a, b, o) { B.push([a, b, o || 1]); }
    if (name === 'h2o' || name === 'd2o') {
      var h = name === 'd2o' ? 'D' : 'H', o = at('O', 0, -.15, 0), a = at(h, -.96, .62, 0), b = at(h, .96, .62, 0); bd(o, a); bd(o, b);
    } else if (name === 'ch4') {
      var c = at('C', 0, 0, 0);
      [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].forEach(function (v) { var d = norm(v); bd(c, at('H', d[0] * 1.2, d[1] * 1.2, d[2] * 1.2)); });
    } else if (name === 'co2') {
      var c2 = at('C', 0, 0, 0); bd(c2, at('O', -1.3, 0, 0), 2); bd(c2, at('O', 1.3, 0, 0), 2);
    } else if (name === 'nh3') {
      var n = at('N', 0, .35, 0);
      for (k = 0; k < 3; k++) { var an = k * 2.094395 + .4; bd(n, at('H', Math.cos(an) * .95, -.3, Math.sin(an) * .95)); }
    } else if (name === 'h2so4') {
      var s = at('S', 0, 0, 0);
      [[1, 1, 1], [1, -1, -1]].forEach(function (v) { var d = norm(v); bd(s, at('O', d[0] * 1.45, d[1] * 1.45, d[2] * 1.45), 2); });
      [[-1, 1, -1], [-1, -1, 1]].forEach(function (v, i) {
        var d = norm(v), o2 = at('O', d[0] * 1.45, d[1] * 1.45, d[2] * 1.45); bd(s, o2);
        bd(o2, at('H', d[0] * 2.05 + (i ? .3 : -.1), d[1] * 2.05 + (i ? -.55 : .55), d[2] * 2.05 + (i ? .55 : .2)));
      });
    } else if (name === 'o2') {
      var o1 = at('O', -.65, 0, 0); bd(o1, at('O', .65, 0, 0), 2);
    } else if (typeof name === 'object' && name) {
      /* своя молекула: { a: [['C', x, y, z], ...], b: [[0, 1, 2], ...] } */
      (name.a || []).forEach(function (q) { at(q[0], q[1], q[2], q[3]); }); (name.b || []).forEach(function (q) { bd(q[0], q[1], q[2]); });
    } else if (LIB[name]) LIB[name](at, bd);
    return { A: A, B: B };
  }

  function autoExt(S) { var m = 1; S.forEach(function (a) { m = Math.max(m, Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) + (a.r || 0)); }); return m * 1.18; }
  function buildMol(sp) {
    var m = mol(sp.m), S = [], Bn = [];
    m.A.forEach(function (a) { S.push({ x: a.x, y: a.y, z: a.z, r: RAD[a.s] || .5, c: PAL[a.s], l: a.s, k: 'a' }); });
    m.B.forEach(function (b) { Bn.push({ a: b[0], b: b[1], o: b[2] }); });
    return { S: S, Bn: Bn, ext: autoExt(S) };
  }
  function buildLat() {
    var S = [], Bn = [], idx = {}, i, j, k, g = 1.5;
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
      var na = (i + j + k) % 2 === 0; idx[i + ',' + j + ',' + k] = S.length;
      S.push({ x: i * g, y: j * g, z: k * g, r: na ? .42 : .62, c: na ? PAL.Na : PAL.Cl, k: 'a', l: '' });
    }
    Object.keys(idx).forEach(function (key) {
      var p = key.split(',').map(Number);
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (d) { var k2 = (p[0] + d[0]) + ',' + (p[1] + d[1]) + ',' + (p[2] + d[2]); if (idx[k2] != null) Bn.push({ a: idx[key], b: idx[k2], o: 1, thin: 1 }); });
    });
    return { S: S, Bn: Bn, ext: autoExt(S) };
  }
  /* атом: ядро и оболочки с электронами; hl — номер выделенной оболочки */
  function buildAtom(sp) {
    var S = [], Rg = [], E = [], sh = sp.sh || [], rn = Math.min(.3, .4 / (Math.cbrt(Math.max(1, sp.p + sp.n)) * 1.12));
    nucleons(S, 0, 0, 0, sp.p, sp.n, rn, 11);
    sh.forEach(function (cnt, i) {
      var R = .95 + .62 * i, ax = .5 + i * .55, az = i * .8, pts = [], u = rot([1, 0, 0], ax, az), v = rot([0, 0, 1], ax, az), q;
      for (q = 0; q <= 72; q++) { var a = q / 72 * Math.PI * 2; pts.push([R * (Math.cos(a) * u[0] + Math.sin(a) * v[0]), R * (Math.cos(a) * u[1] + Math.sin(a) * v[1]), R * (Math.cos(a) * u[2] + Math.sin(a) * v[2])]); }
      Rg.push({ pts: pts, hl: sp.hl === i });
      for (q = 0; q < cnt; q++) E.push({ R: R, u: u, v: v, a0: q / cnt * Math.PI * 2 + i * .7, sp: .5 / (1 + i * .45), hl: sp.hl === i });
    });
    return { S: S, Rg: Rg, E: E, ext: .95 + .62 * Math.max(0, sh.length - 1) + .3 };
  }
  function rot(v, ax, az) {
    var y = v[1] * Math.cos(ax) - v[2] * Math.sin(ax), z = v[1] * Math.sin(ax) + v[2] * Math.cos(ax), x = v[0];
    return [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az), z];
  }
  function buildNuc(sp) {
    var S = [], items = sp.it || [], gap = 0, W = [], i, ext = 0;
    items.forEach(function (it) { var rn = Math.min(.5, 1.7 / (Math.cbrt(Math.max(1, it.p + it.n)) * 1.12)); W.push(rn * Math.cbrt(Math.max(1, it.p + it.n)) * 1.12 + rn); });
    var total = W.reduce(function (a, b) { return a + b * 2 + .5; }, -.5), x = -total / 2;
    items.forEach(function (it, i) {
      var rn = Math.min(.5, 1.7 / (Math.cbrt(Math.max(1, it.p + it.n)) * 1.12)), cx = x + W[i];
      nucleons(S, cx, 0, 0, it.p, it.n, rn, 5 + i * 3); S.push({ x: cx, y: -W[i] - .35, z: 0, r: 0, c: '#000', l: it.l || '', k: 'lab' }); x += W[i] * 2 + .5;
    });
    return { S: S, ext: Math.max(2.2, total / 2 + .3) };
  }
  /* орбитали: облако точек, плотность задаёт угловая функция, знак лепестка даёт цвет */
  var ANG = {
    s: function () { return [1, 1]; },
    px: function (x) { return [x * x, x]; }, py: function (x, y) { return [y * y, y]; }, pz: function (x, y, z) { return [z * z, z]; },
    dz2: function (x, y, z) { var g = 3 * z * z - 1; return [g * g / 4, g]; },
    dxy: function (x, y) { return [4 * x * x * y * y, x * y]; }, dxz: function (x, y, z) { return [4 * x * x * z * z, x * z]; }, dyz: function (x, y, z) { return [4 * y * y * z * z, y * z]; },
    dx2: function (x, y) { var g = x * x - y * y; return [g * g, g]; }
  };
  function cloud(type, n, seed, ci) {
    var r = rng(seed), out = [], f = ANG[type], sc = type === 's' ? .5 : type[0] === 'p' ? .62 : .8, tries = 0;
    while (out.length < n && tries++ < n * 60) {
      var z = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - z * z), x = q * Math.cos(a), y = q * Math.sin(a), w = f(x, y, z);
      if (r() > w[0]) continue;
      var rr = sc * (-Math.log(r() * r() * r() + 1e-9)) * .78;
      out.push({ x: x * rr, y: y * rr, z: z * rr, c: ci != null ? AX[ci] : (w[1] >= 0 ? POS : NEG) });
    }
    return out;
  }
  function buildOrb(sp, type) {
    var C = [];
    if (type === 'p3') { C = cloud('px', 900, 3, 0).concat(cloud('py', 900, 4, 1), cloud('pz', 900, 5, 2)); }
    else C = cloud(type, type === 's' ? 1500 : 2400, 9);
    return { S: [{ x: 0, y: 0, z: 0, r: .07, c: '#222222', k: 'a', l: '' }], C: C, ext: type === 's' ? 2.1 : type[0] === 'p' ? 2.7 : 3.1, axes: true };
  }

  function build(sp, type) {
    if (sp.k === 'mol') return buildMol(sp); if (sp.k === 'lat') return buildLat(); if (sp.k === 'atom') return buildAtom(sp);
    if (sp.k === 'nuc') return buildNuc(sp); if (sp.k === 'orb') return buildOrb(sp, type);
    return { S: [], ext: 2 };
  }

  var live = [];
  function mount(el) {
    if (el.getAttribute('data-ok')) return; el.setAttribute('data-ok', '1');
    var sp; try { sp = JSON.parse(el.getAttribute('data-m3d')); } catch (e) { return; }
    var type = sp.sel || (sp.o && sp.o[0]) || 's', sc = build(sp, type);
    var h = '<div class="m3d-head"><b>' + esc(tr(sp.t || '')) + '</b><span>' + esc(tr('Потяните, чтобы повернуть')) + '</span></div>';
    if (sp.o && sp.o.length > 1) h += '<div class="m3d-sel">' + sp.o.map(function (o) { return '<button type="button" data-o="' + o + '"' + (o === type ? ' class="on"' : '') + '>' + esc(NAMES[o] || o) + '</button>'; }).join('') + '</div>';
    h += '<div class="m3d-wrap"><canvas tabindex="0" role="img" aria-label="' + esc(tr(sp.t || '3D')) + '"></canvas><div class="m3d-ctl"><button type="button" data-c="in" title="' + esc(tr('Приблизить')) + '">+</button><button type="button" data-c="out" title="' + esc(tr('Отдалить')) + '">−</button><button type="button" data-c="auto" title="' + esc(tr('Вращение вкл/выкл')) + '">⟳</button><button type="button" data-c="reset" title="' + esc(tr('Сбросить вид')) + '">⌂</button></div></div>';
    if (sp.leg) h += '<div class="m3d-leg">' + sp.leg.map(function (l) { return '<span><i style="background:' + l[0] + '"></i>' + esc(tr(l[1])) + '</span>'; }).join('') + '</div>';
    el.innerHTML = h;
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), st = { yaw: .6, pitch: .35, zoom: 1, auto: true, drag: false, t: 0, w: 0, h: 0, vis: true, sc: sc, type: type, ptr: {}, pd: 0 };
    function size() {
      var w = el.querySelector('.m3d-wrap').clientWidth, hh = w < 420 ? 260 : 320, d = Math.min(2, window.devicePixelRatio || 1);
      if (w && (w !== st.w || hh !== st.h)) { st.w = w; st.h = hh; cv.width = Math.round(w * d); cv.height = Math.round(hh * d); cv.style.height = hh + 'px'; st.d = d; }
    }
    function proj(x, y, z) {
      var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp2 = Math.sin(st.pitch);
      var x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp2, z2 = y * sp2 + z1 * cp;
      var D = 9, f = D / (D - z2), k = Math.min(st.w, st.h) / (2 * st.sc.ext) * .86 * st.zoom;
      return { x: st.w / 2 + x1 * f * k, y: st.h / 2 - y2 * f * k, z: z2, s: f * k };
    }
    function draw() {
      size(); if (!st.w) return;
      var d = st.d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, st.w, st.h);
      var cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ink').trim() || '#111', mu = cs.getPropertyValue('--muted').trim() || '#777', sc = st.sc, L = [], i;
      if (sc.axes) {
        [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (a) { var e = sc.ext * .95, p1 = proj(-a[0] * e, -a[1] * e, -a[2] * e), p2 = proj(a[0] * e, a[1] * e, a[2] * e); ctx.strokeStyle = mu; ctx.globalAlpha = .35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); ctx.globalAlpha = 1; });
      }
      (sc.Rg || []).forEach(function (rg) {
        ctx.beginPath(); rg.pts.forEach(function (q, j) { var p = proj(q[0], q[1], q[2]); if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
        ctx.strokeStyle = rg.hl ? '#e3a82a' : mu; ctx.globalAlpha = rg.hl ? .9 : .38; ctx.lineWidth = rg.hl ? 2 : 1; ctx.stroke(); ctx.globalAlpha = 1;
      });
      var cl = [];
      (sc.C || []).forEach(function (q) { var p = proj(q.x, q.y, q.z); cl.push({ x: p.x, y: p.y, z: p.z, c: q.c }); });
      cl.sort(function (a, b) { return a.z - b.z; });
      var ds = Math.max(1.6, 1.9 * st.zoom); ctx.globalAlpha = .62;
      cl.forEach(function (q) { ctx.fillStyle = q.c; ctx.fillRect(q.x - ds / 2, q.y - ds / 2, ds, ds); }); ctx.globalAlpha = 1;
      var P = sc.S.map(function (a) { var p = proj(a.x, a.y, a.z); return { p: p, a: a }; });
      P.forEach(function (o) { if (o.a.k !== 'lab') L.push({ z: o.p.z, t: 's', o: o }); });
      (sc.Bn || []).forEach(function (b) { var a = P[b.a].p, c = P[b.b].p; L.push({ z: (a.z + c.z) / 2, t: 'b', a: a, c: c, b: b }); });
      (sc.E || []).forEach(function (e) {
        var an = e.a0 + st.t * e.sp, ca = Math.cos(an) * e.R, sa = Math.sin(an) * e.R, p = proj(ca * e.u[0] + sa * e.v[0], ca * e.u[1] + sa * e.v[1], ca * e.u[2] + sa * e.v[2]);
        L.push({ z: p.z, t: 'e', p: p, e: e });
      });
      L.sort(function (a, b) { return a.z - b.z; });
      L.forEach(function (it) {
        if (it.t === 's') sphere(it.o.p.x, it.o.p.y, it.o.a.r * it.o.p.s, it.o.a.c, it.o.a.l, it.o.p.s);
        else if (it.t === 'e') sphere(it.p.x, it.p.y, .1 * it.p.s, it.e.hl ? '#e3a82a' : PAL.e);
        else {
          var dx = it.c.x - it.a.x, dy = it.c.y - it.a.y, ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / ln, ny = dx / ln, o = it.b.o, w = it.b.thin ? 1.3 : Math.max(3, .12 * it.a.s);
          for (var q = 0; q < o; q++) { var off = (q - (o - 1) / 2) * w * 1.7; ctx.strokeStyle = it.b.thin ? mu : '#8a94a3'; ctx.globalAlpha = it.b.thin ? .5 : 1; ctx.lineWidth = o > 1 ? w * .8 : w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(it.a.x + nx * off, it.a.y + ny * off); ctx.lineTo(it.c.x + nx * off, it.c.y + ny * off); ctx.stroke(); ctx.globalAlpha = 1; }
        }
      });
      P.forEach(function (o) { if (o.a.k === 'lab' && o.a.l) { ctx.fillStyle = ink; ctx.font = '700 14px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(o.a.l, o.p.x, o.p.y); } });
      function sphere(x, y, r, col, lab, s) {
        r = Math.max(1.5, r); var g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
        g.addColorStop(0, shade(col, .55)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.35));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
        if (lab && r > 9) { ctx.fillStyle = col === PAL.H || col === PAL.D || col === PAL.S ? '#1b2330' : '#fff'; ctx.font = '700 ' + Math.max(11, Math.min(18, r * .7)) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x, y); ctx.textBaseline = 'alphabetic'; }
      }
    }
    var last = 0;
    function frame(ts) {
      if (!el.isConnected) { live = live.filter(function (x) { return x !== st; }); return; }
      if (st.vis) { var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts; st.t += dt; if (st.auto && !st.drag) st.yaw += dt * .6; draw(); } else last = 0;
      requestAnimationFrame(frame);
    }
    st.draw = draw; live.push(st);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { st.vis = en[0].isIntersecting; }).observe(el);
    cv.addEventListener('pointerdown', function (e) { st.ptr[e.pointerId] = [e.clientX, e.clientY]; st.drag = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var p = st.ptr[e.pointerId]; if (!p) return; var ids = Object.keys(st.ptr);
      if (ids.length === 2) {
        var o = st.ptr[ids[0] == e.pointerId ? ids[1] : ids[0]], nd = Math.hypot(e.clientX - o[0], e.clientY - o[1]), od = Math.hypot(p[0] - o[0], p[1] - o[1]);
        st.zoom = Math.max(.5, Math.min(3, st.zoom * nd / (od || nd)));
      } else { st.yaw += (e.clientX - p[0]) * .012; st.pitch = Math.max(-1.4, Math.min(1.4, st.pitch + (e.clientY - p[1]) * .012)); }
      st.ptr[e.pointerId] = [e.clientX, e.clientY];
    });
    function up(e) { delete st.ptr[e.pointerId]; if (!Object.keys(st.ptr).length) st.drag = false; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { if (e.ctrlKey || e.metaKey) { e.preventDefault(); st.zoom = Math.max(.5, Math.min(3, st.zoom * (e.deltaY < 0 ? 1.1 : .9))); } }, { passive: false });
    cv.addEventListener('keydown', function (e) {
      var k = e.key, used = true;
      if (k === 'ArrowLeft') st.yaw -= .15; else if (k === 'ArrowRight') st.yaw += .15; else if (k === 'ArrowUp') st.pitch = Math.min(1.4, st.pitch + .12); else if (k === 'ArrowDown') st.pitch = Math.max(-1.4, st.pitch - .12);
      else if (k === '+' || k === '=') st.zoom = Math.min(3, st.zoom * 1.12); else if (k === '-') st.zoom = Math.max(.5, st.zoom / 1.12); else used = false;
      if (used) e.preventDefault();
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'), o = e.target.closest('[data-o]');
      if (b) { var c = b.dataset.c; if (c === 'in') st.zoom = Math.min(3, st.zoom * 1.2); else if (c === 'out') st.zoom = Math.max(.5, st.zoom / 1.2); else if (c === 'auto') st.auto = !st.auto; else { st.zoom = 1; st.yaw = .6; st.pitch = .35; st.auto = true; } }
      if (o) { st.type = o.dataset.o; st.sc = build(sp, st.type); [].forEach.call(el.querySelectorAll('[data-o]'), function (x) { x.classList.toggle('on', x === o); }); }
    });
    size(); draw(); requestAnimationFrame(frame);
  }
  window.M3D = { scan: function (root) { [].forEach.call((root || document).querySelectorAll('.m3d:not([data-ok])'), mount); } };
})();
