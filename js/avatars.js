/* Аватары для профиля (маскот Cheminy). Картинки лежат в img/avatars/<id>.webp.
   roles: если указано, аватар доступен только этим ролям. */
window.AVATARS = (function () {
  var A = [
    ['cheerful', 'Весёлый', 'Настроение'], ['happy', 'Радостный', 'Настроение'], ['calm', 'Спокойный', 'Настроение'],
    ['curious', 'Любопытный', 'Настроение'], ['thinking', 'Задумчивый', 'Настроение'], ['surprised', 'Удивлённый', 'Настроение'],
    ['shock', 'В шоке', 'Настроение'], ['shy', 'Смущённый', 'Настроение'], ['tired', 'Усталый', 'Настроение'],
    ['sad', 'Грустный', 'Настроение'], ['sad2', 'Печальный', 'Настроение'], ['angry', 'Сердитый', 'Настроение'],
    ['glasses', 'В очках', 'С предметами'], ['graduate', 'В шапочке выпускника', 'С предметами'], ['flask', 'С колбой', 'С предметами'],
    ['book', 'С книгой', 'С предметами'], ['lens', 'С лупой', 'С предметами'], ['labcoat', 'В халате учёного', 'С предметами'],
    ['teacher', 'С указкой', 'Для вашей роли', ['teacher', 'admin']], ['parent', 'С чашкой чая', 'Для вашей роли', ['parent']],
    ['admin_tablet', 'С планшетом', 'Для вашей роли', ['admin']], ['admin_crown', 'С короной', 'Для вашей роли', ['admin']]
  ].map(function (a) { return { id: a[0], label: a[1], group: a[2], roles: a[3] || null, src: 'img/avatars/' + a[0] + '.webp' }; });
  var byId = {}; A.forEach(function (a) { byId[a.id] = a; });
  var DEFAULT = { student: 'cheerful', parent: 'parent', teacher: 'teacher', admin: 'admin_crown' };
  A.byId = byId;
  A.forRole = function (role) { return A.filter(function (a) { return !a.roles || a.roles.indexOf(role) >= 0; }); };
  A.get = function (p) {
    var a = p && byId[p.avatar];
    if (a && (!a.roles || a.roles.indexOf(p.role) >= 0)) return a;
    return byId[DEFAULT[p && p.role] || 'cheerful'];
  };
  A.img = function (p, size, cls) {
    var a = A.get(p);
    return '<span class="avatar ' + (cls || '') + '" style="width:' + size + 'px;height:' + size + 'px"><img src="' + a.src + '" alt="' + a.label + '" width="' + size + '" height="' + size + '" loading="lazy"></span>';
  };
  return A;
})();
