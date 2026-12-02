/* Сайт не масштабируется пальцами: запрещаем щипок, двойное касание и масштаб жестом трекпада (Ctrl + колесо).
   3D-модели в темах сами приближаются кнопками и жестами, поэтому их холст не трогаем. */
(function () {
  function in3d(t) { return t && t.closest && t.closest('.m3d'); }
  /* iOS Safari не слушается user-scalable=no, поэтому отменяем жесты вручную */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!in3d(e.target)) e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1 && !in3d(e.target)) e.preventDefault();
  }, { passive: false });
  /* двойное касание отключено в CSS (touch-action: manipulation), так быстрые нажатия на кнопки не теряются */
  window.addEventListener('wheel', function (e) { if (e.ctrlKey && !in3d(e.target)) e.preventDefault(); }, { passive: false });
})();
