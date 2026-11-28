/* Общие помощники для файлов тем. Каждая тема живёт в своём файле t1.js ... tN.js */
I18N.data(function () { window.TOPICS = []; });

/* Ядро в виде записи: массовое число сверху, заряд снизу. Пример: nuc(238, 92, 'U') */
window.nuc = function (A, Z, sym) {
  return '<span class="nuc"><span class="ss"><span>' + A + '</span><span>' + Z + '</span></span>' + sym + '</span>';
};

/* Таблица для раздела «Изображения» (html-рисунок) */
window.figTable = function (head, rows) {
  var h = '<div class="figtbl"><table class="tbl fig"><thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
  rows.forEach(function (r) { h += '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; });
  return h + '</tbody></table></div>';
};

/* Обёртка для svg-рисунка: цвета берутся из классов, поэтому работают в светлой и тёмной теме */
window.svgFig = function (viewBox, inner) {
  return '<div class="svgfig"><svg viewBox="' + viewBox + '" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg></div>';
};
