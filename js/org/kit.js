/* Блоки для простых конспектов органики (раздел B).
   LK.sf(rows)       — структурная формула в svg. rows — строки из ячеек:
                       'CH₃' атом, '-' одинарная связь, '=' двойная, '≡' тройная, '|' связь вниз, '‖' двойная вниз,
                       '' пусто, '#2' маленький номер атома. Ячейка ['CH', 'g'] — цветная (g зелёная, r красная, b синяя).
   LK.def(t)         — определение крупно.            LK.tag(t)            — цветная метка над определением.
   LK.key(f, cap)    — рамка «Запомни!».              LK.tip(head, html)   — плашка «Простыми словами», «Ловушка» и т. п.
   LK.cards([...])   — карточки по 2 в ряд: { h, f (svg или текст), cap }.
   LK.steps([...])   — пронумерованные шаги.          LK.rx({ h, eq, cond, html }) — разбор одной реакции.
   LK.quiz([...])    — «Проверь себя»: { q, o: [...], a: номер верного, why }. Ответ проверяется сразу. */
(function () {
  var CH = 10, SUB = 6.4, SM = 7.5;
  function w(s) { var n = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; n += /[₀-₉]/.test(c) ? SUB : /[A-ZА-Я]/.test(c) ? CH : /[()]/.test(c) ? 5 : /[a-zа-я]/.test(c) ? SM : CH; } return n; }
  var BOND = { '-': 1, '=': 1, '≡': 1, '|': 1, '‖': 1, '/': 1, '\\': 1, '': 1 };
  function cell(x) { return typeof x === 'string' ? { t: x, c: '' } : { t: x[0], c: x[1] || '' }; }
  function sf(rows, label) {
    var R = rows.map(function (r) { return r.map(cell); }), nc = 0;
    R.forEach(function (r) { nc = Math.max(nc, r.length); });
    var L = [], Rt = [], rh = [];
    for (var j = 0; j < nc; j++) { L[j] = 9; Rt[j] = 9; }
    R.forEach(function (r, i) {
      var tall = false;
      r.forEach(function (x, j) {
        if (BOND[x.t] || x.t.charAt(0) === '#') return;
        tall = true;
        var k = x.t.indexOf('C'); if (k < 0 || x.t.length === 1) k = -1;
        var lw, rw;
        if (k < 0) { lw = rw = w(x.t) / 2; } else { lw = w(x.t.slice(0, k)) + CH / 2; rw = CH / 2 + w(x.t.slice(k + 1)); }
        L[j] = Math.max(L[j], lw + 3); Rt[j] = Math.max(Rt[j], rw + 3);
      });
      rh[i] = tall ? 24 : (r.some(function (x) { return x.t.charAt(0) === '#'; }) ? 14 : 18);
    });
    var cx = [], x0 = 4;
    for (j = 0; j < nc; j++) { cx[j] = x0 + L[j]; x0 += L[j] + Rt[j]; }
    var W = x0 + 4, ys = [], y0 = 4;
    rh.forEach(function (h, i) { ys[i] = y0; y0 += h; });
    var H = y0 + 4, s = '';
    /* край соседней ячейки в той же строке: у атома — край его подписи, иначе — граница колонки */
    function ext(t) { var k = t.indexOf('C'); if (k < 0 || t.length === 1) return [w(t) / 2, w(t) / 2]; return [w(t.slice(0, k)) + CH / 2, CH / 2 + w(t.slice(k + 1))]; }
    function edge(r, j, right) {
      if (j < 0) return cx[0] - L[0]; if (j >= nc) return cx[nc - 1] + Rt[nc - 1];
      var x = r[j], t = x ? x.t : '';
      if (t && !BOND[t] && t.charAt(0) !== '#') { var e = ext(t); return right ? cx[j] + e[1] + 2.5 : cx[j] - e[0] - 2.5; }
      return right ? cx[j] + Rt[j] : cx[j] - L[j];
    }
    R.forEach(function (r, i) {
      var cy = ys[i] + rh[i] / 2;
      r.forEach(function (x, j) {
        var t = x.t, cl = x.c ? ' ' + x.c : '';
        if (t === '') return;
        var a = edge(r, j - 1, 1), b = edge(r, j + 1, 0);
        if (t === '-') s += '<line class="sf-b' + cl + '" x1="' + a + '" y1="' + cy + '" x2="' + b + '" y2="' + cy + '"/>';
        else if (t === '=' || t === '≡') {
          var off = t === '=' ? [-2.6, 2.6] : [-4, 0, 4];
          off.forEach(function (o) { s += '<line class="sf-b' + cl + '" x1="' + a + '" y1="' + (cy + o) + '" x2="' + b + '" y2="' + (cy + o) + '"/>'; });
        } else if (t === '|' || t === '‖') {
          var top = ys[i] - 1, bot = ys[i] + rh[i] + 1;
          (t === '|' ? [0] : [-2.6, 2.6]).forEach(function (o) { s += '<line class="sf-b' + cl + '" x1="' + (cx[j] + o) + '" y1="' + top + '" x2="' + (cx[j] + o) + '" y2="' + bot + '"/>'; });
        } else if (t === '/' || t === '\\') {
          var atom = function (ii, jj) { var rr = R[ii]; if (!rr || jj < 0 || jj >= nc || !rr[jj]) return false; var tt = rr[jj].t; return tt && !BOND[tt] && tt.charAt(0) !== '#'; };
          var sl = t === '/' ? 1 : -1;
          var xt = atom(i - 1, j + sl) ? cx[j + sl] : cx[j], xb = atom(i + 1, j - sl) ? cx[j - sl] : cx[j];
          var yt = ys[i] - 3, yb = ys[i] + rh[i] + 3, dx = xb - xt, dy = yb - yt, ln = Math.sqrt(dx * dx + dy * dy) || 1, k2 = 5 / ln;
          s += '<line class="sf-b' + cl + '" x1="' + (xt + dx * k2).toFixed(1) + '" y1="' + (yt + dy * k2).toFixed(1) + '" x2="' + (xb - dx * k2).toFixed(1) + '" y2="' + (yb - dy * k2).toFixed(1) + '"/>';
        } else if (t.charAt(0) === '#') s += '<text class="sf-n' + cl + '" x="' + cx[j] + '" y="' + (cy + 4) + '" text-anchor="middle">' + t.slice(1) + '</text>';
        else {
          var k = t.indexOf('C'); if (k < 0 || t.length === 1) k = -1;
          var tx = k < 0 ? cx[j] - w(t) / 2 : cx[j] - CH / 2 - w(t.slice(0, k));
          s += '<text class="sf-a' + cl + '" x="' + tx.toFixed(1) + '" y="' + (cy + 5.5) + '">' + t + '</text>';
        }
      });
    });
    return '<svg class="sf" viewBox="0 0 ' + Math.ceil(W) + ' ' + Math.ceil(H) + '" width="' + Math.ceil(W) + '" role="img"' + (label ? ' aria-label="' + label + '"' : '') + '>' + s + '</svg>';
  }
  /* развёрнутая формула прямой цепи из n атомов C: все атомы H нарисованы */
  function chain(n, label) {
    var len = 2 * n + 3, mid = [], hh = [], vb = [];
    for (var i = 0; i < len; i++) { var isC = i >= 2 && i <= len - 3 && i % 2 === 0; mid.push(i === 0 || i === len - 1 ? 'H' : isC ? 'C' : '-'); hh.push(isC ? 'H' : ''); vb.push(isC ? '|' : ''); }
    return sf([hh, vb, mid, vb, hh], label);
  }
  /* LK.ring(n, o) — кольцо-многоугольник.
     o.lab: true — подписать все вершины CH₂ (или строка — своя подпись для всех); o.at: { номер: 'N' } — подпись вершины;
     o.sub: { номер: 'CH₃' } — заместитель наружу (o.dsub: { номер: 1 } — он на двойной связи); o.dbl: [номера рёбер] — двойные связи (ребро i: вершины i и i+1);
     o.circle — кружок внутри (бензол); o.cls: { номер: 'g' } — цвет подписи или заместителя; o.a0 — угол первой вершины. */
  function ring(n, o) {
    o = o || {};
    var R = o.r || (o.lab ? Math.max(36, 26 / Math.sin(Math.PI / n)) : 28), a0 = o.a0 != null ? o.a0 : -90, P = [], s = '', bx = [1e9, 1e9, -1e9, -1e9];
    function box(x, y, hw, hh) { bx[0] = Math.min(bx[0], x - hw); bx[1] = Math.min(bx[1], y - hh); bx[2] = Math.max(bx[2], x + hw); bx[3] = Math.max(bx[3], y + hh); }
    for (var i = 0; i < n; i++) { var an = (a0 + 360 * i / n) * Math.PI / 180; P.push([R * Math.cos(an), R * Math.sin(an)]); box(P[i][0], P[i][1], 2, 2); }
    function lab(i) { return (o.at && o.at[i]) || (o.lab === true ? 'CH₂' : (o.lab || '')); }
    function cls(i) { return o.cls && o.cls[i] ? ' ' + o.cls[i] : ''; }
    function L2(x1, y1, x2, y2, c) { s += '<line class="sf-b' + (c || '') + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>'; }
    for (i = 0; i < n; i++) {
      var p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], ln = Math.sqrt(dx * dx + dy * dy), ux = dx / ln, uy = dy / ln;
      var s1 = lab(i) ? Math.min(14, w(lab(i)) / 2 + 4) : 0, s2 = lab((i + 1) % n) ? Math.min(14, w(lab((i + 1) % n)) / 2 + 4) : 0;
      L2(p[0] + ux * s1, p[1] + uy * s1, q[0] - ux * s2, q[1] - uy * s2);
      if (o.dbl && o.dbl.indexOf(i) >= 0) {
        var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ml = Math.sqrt(mx * mx + my * my), ox = -mx / ml * 5, oy = -my / ml * 5, e1 = s1 + 6, e2 = s2 + 6;
        L2(p[0] + ux * e1 + ox, p[1] + uy * e1 + oy, q[0] - ux * e2 + ox, q[1] - uy * e2 + oy);
      }
    }
    if (o.circle) s += '<circle class="sf-b" cx="0" cy="0" r="' + (R * 0.56).toFixed(1) + '" fill="none"/>';
    for (i = 0; i < n; i++) {
      var t = lab(i), c = cls(i);
      if (t) { s += '<text class="sf-a' + c + '" x="' + P[i][0].toFixed(1) + '" y="' + (P[i][1] + 5.5).toFixed(1) + '" text-anchor="middle">' + t + '</text>'; box(P[i][0], P[i][1], w(t) / 2 + 2, 11); }
      var sb = o.sub && o.sub[i];
      if (sb) {
        var vl = Math.sqrt(P[i][0] * P[i][0] + P[i][1] * P[i][1]), vx = P[i][0] / vl, vy = P[i][1] / vl, st = t ? 12 : 0, en = st + 18, sw = w(sb);
        if (o.dsub && o.dsub[i]) { var px = -vy * 2.6, py = vx * 2.6; L2(P[i][0] + vx * st + px, P[i][1] + vy * st + py, P[i][0] + vx * en + px, P[i][1] + vy * en + py, c); L2(P[i][0] + vx * st - px, P[i][1] + vy * st - py, P[i][0] + vx * en - px, P[i][1] + vy * en - py, c); }
        else L2(P[i][0] + vx * st, P[i][1] + vy * st, P[i][0] + vx * en, P[i][1] + vy * en, c);
        var gx = P[i][0] + vx * en + vx * (sw / 2 + 4), gy = P[i][1] + vy * en + vy * 12 + 5;
        s += '<text class="sf-a' + c + '" x="' + gx.toFixed(1) + '" y="' + gy.toFixed(1) + '" text-anchor="middle">' + sb + '</text>';
        box(gx, gy - 5, sw / 2 + 2, 11);
      }
    }
    var W = bx[2] - bx[0] + 8, H = bx[3] - bx[1] + 8;
    return '<svg class="sf" viewBox="' + (bx[0] - 4).toFixed(1) + ' ' + (bx[1] - 4).toFixed(1) + ' ' + W.toFixed(1) + ' ' + H.toFixed(1) + '" width="' + Math.ceil(W) + '" role="img"' + (o.label ? ' aria-label="' + o.label + '"' : '') + '>' + s + '</svg>';
  }
  var qn = 0;
  window.LK = {
    sf: sf, chain: chain, ring: ring,
    tag: function (t) { return '<span class="lk-tag">' + t + '</span>'; },
    def: function (t) { return '<p class="lk-def">' + t + '</p>'; },
    key: function (f, cap) { return '<div class="lk-key' + (f.replace(/<[^>]+>/g, '').length > 14 ? ' txt' : '') + '"><span>' + __('Запомни!') + '</span><b>' + f + '</b>' + (cap ? '<small>' + cap + '</small>' : '') + '</div>'; },
    tip: function (head, html, kind) { return '<div class="lk-tip' + (kind ? ' ' + kind : '') + '"><b>' + head + '</b>' + html + '</div>'; },
    cards: function (list, one) { return '<div class="lk-cards' + (one ? ' one' : '') + '">' + list.map(function (c) { return '<div class="lk-card">' + (c.h ? '<h4>' + c.h.replace(/(\d)-/g, '$1\u2011') + '</h4>' : '') + '<div class="lk-fig">' + c.f + '</div>' + (c.cap ? '<p>' + c.cap + '</p>' : '') + '</div>'; }).join('') + '</div>'; },
    fig: function (f, cap) { return '<div class="lk-figbox"><div class="lk-fig">' + f + '</div>' + (cap ? '<p>' + cap + '</p>' : '') + '</div>'; },
    steps: function (list) { return '<ol class="lk-steps">' + list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; },
    eq: function (e, cond) {
      var m = /^(.*?)\s*(→|⇄)\s*(.*)$/.exec(e);
      if (!m) return '<div class="lk-eq">' + e + '</div>';
      var side = function (x) { return x.split(' + ').map(function (t) { return '<span class="lk-t">' + t + '</span>'; }).join(' + '); };
      return '<div class="lk-eq">' + side(m[1]) + ' <span class="lk-ar">' + (cond ? '<i>' + cond + '</i>' : '') + m[2] + '</span> ' + side(m[3]) + '</div>';
    },
    rx: function (o) {
      return '<div class="lk-rx"><h3>' + o.h + '</h3>' + (o.eq || []).map(function (e) { return LK.eq(e[0], e[1]); }).join('') + (o.html || '') + '</div>';
    },
    quiz: function (qs, head) {
      return '<div class="lk-quiz"><div class="lk-qh"><b>' + (head || __('Проверь себя')) + '</b><button type="button" class="btn ghost sm" data-act="lkReset">' + __('Сначала') + '</button></div>' + qs.map(function (q, i) {
        qn++;
        return '<div class="lk-q" data-a="' + q.a + '"><p><b>' + (i + 1) + '. ' + q.q + '</b></p><div class="lk-opts">' + q.o.map(function (o, j) {
          return '<button type="button" class="lk-o" data-act="lkPick" data-j="' + j + '"><span class="lk-dot"></span><span>' + o + '</span></button>';
        }).join('') + '</div><p class="lk-why" hidden data-why="' + String(q.why || '').replace(/"/g, '&quot;') + '"></p></div>';
      }).join('') + '<p class="lk-score" hidden></p></div>';
    }
  };
})();
