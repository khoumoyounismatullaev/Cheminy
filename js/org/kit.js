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
  var BOND = { '-': 1, '=': 1, '≡': 1, '|': 1, '‖': 1, '': 1 };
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
  var qn = 0;
  window.LK = {
    sf: sf, chain: chain,
    tag: function (t) { return '<span class="lk-tag">' + t + '</span>'; },
    def: function (t) { return '<p class="lk-def">' + t + '</p>'; },
    key: function (f, cap) { return '<div class="lk-key"><span>' + __('Запомни!') + '</span><b>' + f + '</b>' + (cap ? '<small>' + cap + '</small>' : '') + '</div>'; },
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
