/* Общие помощники интерфейса: экранирование, даты, логотип Cheminy, фон с молекулами, иконки */
(function () {
  var C = window.C = {};

  C.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  C.plural = function (n, f) {
    if (window.I18N && I18N.lang !== 'ru') return (I18N.lang === 'uz' || Math.abs(n) === 1) ? f[0] : f[2];
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  };

  /* «вчера», «3 дня назад», «больше недели» */
  C.ago = function (iso) {
    if (!iso) return { text: __('ещё не заходил'), stale: true };
    var d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
    if (d <= 0) return { text: __('сегодня'), stale: false };
    if (d === 1) return { text: __('вчера'), stale: false };
    if (d < 5) return { text: d + __(' дня назад'), stale: false };
    if (d <= 7) return { text: d + __(' дней назад'), stale: false };
    if (d <= 30) return { text: __('больше недели'), stale: true };
    return { text: __('больше месяца'), stale: true };
  };

  C.fmtDate = function (iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleDateString(I18N.loc, { day: 'numeric', month: 'short' }) + ', ' +
      d.toLocaleTimeString(I18N.loc, { hour: '2-digit', minute: '2-digit' });
  };

  /* ---------- Логотип Cheminy: атом + слово с большой буквы C ---------- */
  var lid = 0;
  function ep(rot, t, rx, ry) {
    var a = rot * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t);
    return [60 + x * Math.cos(a) - y * Math.sin(a), 60 + x * Math.sin(a) + y * Math.cos(a)];
  }
  C.logoMark = function (size) {
    var id = 'lg' + (++lid), id2 = 'lh' + lid;
    var orbit = function (rot) {
      return '<ellipse cx="60" cy="60" rx="21" ry="50" transform="rotate(' + rot + ' 60 60)" fill="none" stroke="url(#' + id + ')" stroke-width="3.4"/>';
    };
    var dot = function (p, r, f) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + f + '"/>'; };
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14534a"/><stop offset=".6" stop-color="#2f8f72"/><stop offset="1" stop-color="#9fd8bd"/></linearGradient>' +
      '<radialGradient id="' + id2 + '" cx=".35" cy=".3"><stop offset="0" stop-color="#52b58f"/><stop offset="1" stop-color="#1f7a5e"/></radialGradient></defs>' +
      '<g class="orbits">' + orbit(0) + orbit(60) + orbit(-60) +
      dot(ep(-60, -1.6, 21, 50), 5.2, '#14534a') + dot(ep(-60, -1.18, 21, 50), 5.2, '#14534a') +
      dot(ep(-60, 1.2, 21, 50), 4.6, '#86cdb0') + dot(ep(-60, 1.6, 21, 50), 4.6, '#b6e3cf') +
      '</g><circle cx="60" cy="60" r="12.5" fill="url(#' + id2 + ')"/></svg>';
  };
  C.logo = function (cls, size) {
    size = size || (cls === 'big' ? 190 : 46);
    return '<span class="logo ' + (cls || '') + '">' + C.logoMark(size) + '<span class="wordmark">Cheminy</span></span>';
  };

  /* ---------- Фон с молекулами ---------- */
  C.molBg = function () {
    var clusters = [
      { atoms: [[120, 170, 34], [230, 120, 24], [215, 250, 20], [90, 300, 16]], bonds: [[0, 1], [0, 2], [0, 3]] },
      { atoms: [[1030, 140, 30], [1110, 230, 22], [960, 250, 18], [1060, 60, 14]], bonds: [[0, 1], [0, 2], [0, 3]] },
      { atoms: [[170, 600, 44], [290, 690, 26], [90, 710, 20], [330, 560, 16]], bonds: [[0, 1], [0, 2], [0, 3]] },
      { atoms: [[1000, 590, 52], [900, 700, 22], [1100, 690, 26], [1120, 520, 16], [880, 520, 14]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
      { atoms: [[600, 760, 18], [680, 720, 12], [520, 730, 12]], bonds: [[0, 1], [0, 2]] },
      { atoms: [[620, 60, 16], [710, 100, 11], [540, 100, 11]], bonds: [[0, 1], [0, 2]] }
    ];
    var s = '<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<radialGradient id="sph" cx=".35" cy=".3" r=".8"><stop offset="0" style="stop-color:var(--mol1)"/><stop offset="1" style="stop-color:var(--mol2)"/></radialGradient></defs>';
    clusters.forEach(function (c) {
      c.bonds.forEach(function (b) {
        s += '<line class="bond" x1="' + c.atoms[b[0]][0] + '" y1="' + c.atoms[b[0]][1] + '" x2="' + c.atoms[b[1]][0] + '" y2="' + c.atoms[b[1]][1] + '"/>';
      });
      c.atoms.forEach(function (a) { s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + a[2] + '" fill="url(#sph)"/>'; });
    });
    /* бензольное кольцо */
    var hex = [], cx = 380, cy = 160, r = 46;
    for (var i = 0; i < 6; i++) hex.push((cx + r * Math.cos(i * Math.PI / 3)).toFixed(1) + ',' + (cy + r * Math.sin(i * Math.PI / 3)).toFixed(1));
    s += '<polygon points="' + hex.join(' ') + '" fill="none" stroke="var(--mol-line)" stroke-width="4" stroke-linejoin="round"/>';
    s += '<text x="760" y="140" font-size="34">H₂O</text><text x="90" y="460" font-size="30">CO₂</text><text x="880" y="420" font-size="30">NaCl</text><text x="430" y="690" font-size="30">CH₄</text><text x="1060" y="370" font-size="26">O₃</text><text x="500" y="420" font-size="24">H₂</text>';
    return s + '</svg>';
  };

  /* ---------- Иконки ---------- */
  C.icons = {
    cap: '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5"/><path d="M22 9v6"/></svg>',
    people: '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><circle cx="5.2" cy="10" r="2.3"/><circle cx="18.8" cy="10" r="2.3"/><path d="M6.5 19c0-3.2 2.6-5.2 5.5-5.2s5.5 2 5.5 5.2"/><path d="M1.8 17.5c0-2 1.4-3.3 3.4-3.3"/><path d="M22.2 17.5c0-2-1.4-3.3-3.4-3.3"/></svg>',
    arrow: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>',
    star: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/></svg>',
    flask: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 006.2 21.5h11.6a2 2 0 001.7-3L14 9V3"/></svg>',
    trophy: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20h8"/></svg>'
  };
})();
