/* Аватары для профиля: две простые картинки (человечек в кружке).
   Серая для мальчиков, розовая для девочек. Позже можно добавить другие. */
I18N.data(function () {
window.AVATARS = (function () {
  var A = [
    { id: 'boy', label: __('Мальчик'), bg: '#aeb6bf', fg: '#eef1f4' },
    { id: 'girl', label: __('Девочка'), bg: '#f3a6bd', fg: '#fff3f7' }
  ];
  var byId = {}; A.forEach(function (a) { byId[a.id] = a; });
  A.byId = byId;
  A.forRole = function () { return A; };
  A.get = function (p) { return (p && byId[p.avatar]) || byId.boy; };
  A.svg = function (a) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="' + a.bg + '"/><circle cx="50" cy="38" r="17" fill="' + a.fg + '"/>' +
      '<path d="M15 90c3-18 17-27 35-27s32 9 35 27a50 50 0 0 1-70 0z" fill="' + a.fg + '"/></svg>';
  };
  A.img = function (p, size, cls) {
    var a = A.get(p);
    return '<span class="avatar ' + (cls || '') + '" role="img" aria-label="' + a.label + '" style="width:' + size + 'px;height:' + size + 'px">' + A.svg(a) + '</span>';
  };
  return A;
})();
});
