/* Знак раздела «История»: астролябия, палитра «Гранатовый сад», без фона внутри (как атом химии).
   C.histMark(size) рисует два варианта: для светлой и для тёмной темы; CSS показывает нужный. */
(function () {
  var LIGHT = { d: '#6b0f1a', m: '#b5172b', a: '#e8590c', l: '#fab005', t: '#ffe066' };
  var DARK = { d: '#ffb070', m: '#e5383b', a: '#e8590c', l: '#fab005', t: '#ffe066' };
  var uid = 0;
  function F(x) { return (+x).toFixed(1); }
  function pol(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function line(p1, p2, col, w) { return '<line x1="' + F(p1[0]) + '" y1="' + F(p1[1]) + '" x2="' + F(p2[0]) + '" y2="' + F(p2[1]) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function draw(p) {
    var id = ++uid, cx = 60, cy = 64, s = '';
    // подвес
    s += '<circle cx="60" cy="6" r="4.6" fill="none" stroke="' + p.m + '" stroke-width="3"/>' +
      '<path d="M49 20 C50 13 54 10 60 10 C66 10 70 13 71 20 Z" fill="' + p.m + '"/><circle cx="60" cy="15" r="2.2" fill="' + p.l + '"/>';
    // обод и шкала градусов
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="47" fill="none" stroke="' + p.m + '" stroke-width="4.6"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="39" fill="none" stroke="' + p.d + '" stroke-width="1.3"/>';
    for (var g = 0; g < 360; g += 10) { var big = g % 30 === 0; s += line(pol(cx, cy, big ? 39.5 : 41.5, g), pol(cx, cy, 45, g), p.d, big ? 2.4 : 1.1); }
    // линии горизонта на диске
    s += '<defs><clipPath id="hmc' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="38"/></clipPath>' +
      '<radialGradient id="hmr' + id + '" cx=".35" cy=".3"><stop offset="0" stop-color="' + p.t + '"/><stop offset="1" stop-color="' + p.a + '"/></radialGradient></defs>' +
      '<g clip-path="url(#hmc' + id + ')" fill="none" stroke="' + p.l + '" stroke-width="1.4"><circle cx="60" cy="86" r="22"/><circle cx="60" cy="94" r="34"/><path d="M22 64 H98"/></g>';
    // сетка со звёздными указателями
    s += '<circle cx="' + cx + '" cy="' + (cy - 2) + '" r="26" fill="none" stroke="' + p.m + '" stroke-width="3"/>';
    [[20, 10], [95, 9], [150, 10], [215, 9], [290, 10]].forEach(function (st) {
      var b = pol(cx, cy - 2, 27, st[0]), t = pol(cx, cy - 2, 27 + st[1], st[0] + 9), s1 = pol(cx, cy - 2, 26, st[0] - 11), s2 = pol(cx, cy - 2, 26, st[0] + 11);
      s += '<path d="M' + F(s1[0]) + ' ' + F(s1[1]) + ' Q' + F(b[0]) + ' ' + F(b[1]) + ' ' + F(t[0]) + ' ' + F(t[1]) + ' Q' + F(b[0]) + ' ' + F(b[1]) + ' ' + F(s2[0]) + ' ' + F(s2[1]) + ' Z" fill="' + p.a + '"/>';
    });
    // эллипс-«орбита», как у атома
    s += '<ellipse cx="60" cy="70" rx="31" ry="13" fill="none" stroke="' + p.a + '" stroke-width="3.4" transform="rotate(-18 60 70)"/>';
    // линейка с прицелами
    var e1 = pol(cx, cy, 46, 50), e2 = pol(cx, cy, 46, 230), v1 = pol(cx, cy, 33, 50), v2 = pol(cx, cy, 33, 230), n = pol(0, 0, 4.2, 140);
    s += line(e1, e2, p.d, 4.4) + line([v1[0] - n[0], v1[1] - n[1]], [v1[0] + n[0], v1[1] + n[1]], p.d, 3.2) + line([v2[0] - n[0], v2[1] - n[1]], [v2[0] + n[0], v2[1] + n[1]], p.d, 3.2);
    // центр
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="8.5" fill="url(#hmr' + id + ')" stroke="' + p.d + '" stroke-width="1.6"/><circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="' + p.d + '"/>';
    return s;
  }
  C.histMark = function (size) {
    var o = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" aria-hidden="true" class="hm ';
    return '<span class="histmark" style="width:' + size + 'px;height:' + size + 'px">' + o + 'hm-l">' + draw(LIGHT) + '</svg>' + o + 'hm-d">' + draw(DARK) + '</svg></span>';
  };
})();
