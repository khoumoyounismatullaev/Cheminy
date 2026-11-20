/* Экраны сайта: вход, регистрация, кабинеты ученика и родителя, админ-панель, темы и тесты */
(function () {
  var $app = document.getElementById('app'), esc = C.esc, T = window.TOPICS, N = T.length;
  var D = null, ME = null, quiz = null, filt = { q: '', g: '', sort: 'name' }, recovery = false;

  /* ---------- мелочи ---------- */
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.className = 'toast show'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = 'toast'; }, 2800); }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function nm(p) { return p ? (((p.first_name || '') + ' ' + (p.last_name || '')).trim() || p.email) : '—'; }
  function shortNm(p) { return p ? ((p.first_name || '') + (p.last_name ? ' ' + p.last_name[0] + '.' : '')).trim() || p.email : '—'; }
  function pById(id) { return D.profiles.filter(function (p) { return p.id === id; })[0]; }
  function gName(id) { var g = D.groups.filter(function (x) { return x.id === id; })[0]; return g ? g.name : ''; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent; }
  function isStaff() { return ME && (ME.role === 'admin' || ME.role === 'teacher'); }
  function canStudy(p) { return p && (p.role === 'admin' || p.role === 'teacher' || (p.role === 'student' && p.group_id)); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  function prog(uid) {
    var rs = D.reads.filter(function (r) { return r.user_id === uid; });
    var res = D.results.filter(function (r) { return r.user_id === uid; }).sort(function (a, b) { return b.created_at < a.created_at ? -1 : 1; });
    var read = rs.filter(function (r) { return r.read_at; }).map(function (r) { return r.topic_id; });
    var best = {}, att = {};
    res.forEach(function (r) {
      att[r.topic_id] = (att[r.topic_id] || 0) + 1;
      if (!best[r.topic_id] || r.score > best[r.topic_id].score) best[r.topic_id] = r;
    });
    var tested = Object.keys(best).length, sum = 0;
    Object.keys(best).forEach(function (k) { sum += pct(best[k].score, best[k].total); });
    return { rs: rs, read: read, res: res, best: best, att: att, tested: tested, avg: tested ? Math.round(sum / tested) : 0, last: res[0] || null,
      perfect: Object.keys(best).some(function (k) { return best[k].score === best[k].total; }),
      done: read.length >= N && tested >= N };
  }

  /* ---------- общая оболочка ---------- */
  function ribbon() {
    if (API.mode !== 'demo') return '';
    return '<div class="demo-ribbon"><span>Демо-режим: данные только в этом браузере</span><span><button data-act="go" data-h="#/demo">Сменить роль</button> <button data-act="demoReset">Сбросить</button></span></div>';
  }
  function authShell(inner, opt) {
    opt = opt || {};
    return '<div class="mol-bg">' + C.molBg() + '</div><div class="auth-wrap"><header class="auth-head"><a class="logo" href="#/">' + C.logoMark(40) + '<span class="wordmark">Химия с нуля</span></a>' +
      (opt.noLogin ? '<span></span>' : '<a class="link" href="#/login">Уже есть аккаунт? Войти</a>') + '</header><main class="auth-main">' + inner + '</main></div>' + ribbon();
  }
  function nvl(h, label, cur, cnt) { return '<a class="nv' + (cur === h ? ' on' : '') + '" href="' + h + '">' + label + (cnt ? '<span class="cnt">' + cnt + '</span>' : '') + '</a>'; }
  function shell(cur, main, banner) {
    var nav = '', r = ME.role, pend = D.links.filter(function (l) { return l.status === 'pending'; }).length;
    if (r === 'student') { nav = nvl('#/', 'Главная', cur); if (canStudy(ME)) nav += nvl('#/topics', 'Темы', cur) + nvl('#/tests', 'Тесты', cur); }
    else if (r === 'parent') nav = nvl('#/', 'Главная', cur);
    else {
      nav = '<div class="nav-h">Группы</div>' + nvl('#/admin', 'Ученики', cur) + nvl('#/admin/parents', 'Родители', cur) + nvl('#/admin/requests', 'Запросы родителей', cur, pend);
      if (r === 'admin') nav += nvl('#/admin/groups', 'Группы', cur) + nvl('#/admin/teachers', 'Учителя', cur);
      nav += '<div class="nav-h">Материалы</div>' + nvl('#/topics', 'Темы', cur);
    }
    nav += nvl('#/profile', 'Профиль', cur);
    var role = { student: 'Ученик', parent: 'Родитель', teacher: 'Учитель', admin: 'Администратор' }[r];
    return '<div class="shell"><aside class="side"><a class="site-logo" href="#/">' + C.logoMark(40) + '<span><b>Химия с нуля</b><small>Cheminy</small></span></a>' +
      '<nav class="nav">' + nav + '</nav><div class="side-foot"><a class="me" href="#/profile" title="Профиль">' + AVATARS.img(ME, 40) + '<span class="who"><b>' + esc(shortNm(ME)) + '</b><span>' + role + '</span></span></a><button class="btn ghost sm" data-act="logout">Выйти</button></div></aside>' +
      '<main class="main">' + (banner || '') + main + '</main></div>' + ribbon();
  }
  function paint(h) { $app.innerHTML = h; window.scrollTo(0, 0); }

  /* ---------- вход и регистрация ---------- */
  function pageSplash() {
    paint('<div class="mol-bg">' + C.molBg() + '</div><div class="splash" data-act="splashGo">' + C.logo('big', 210) + '<div class="hint">нажмите, чтобы продолжить</div></div>' + ribbon());
    clearTimeout(pageSplash.t); pageSplash.t = setTimeout(function () { if (document.querySelector('.splash')) splashGo(); }, 2600);
  }
  function splashGo() { clearTimeout(pageSplash.t); try { sessionStorage.setItem('chem_splash', '1'); } catch (e) {} go('#/role'); }

  function pageRole() {
    paint(authShell('<span class="label">Регистрация</span><h1>Кто вы на сайте?</h1><p class="muted sub">Выберите, кем вы являетесь, чтобы продолжить регистрацию.</p>' +
      '<div class="rolecards"><a class="rolecard" href="#/register/student"><span class="ic">' + C.icons.cap + '</span><h3>Я ученик</h3><p>Хочу учиться, проходить тесты и отслеживать свой прогресс.</p><span class="go">' + C.icons.arrow + '</span></a>' +
      '<a class="rolecard" href="#/register/parent"><span class="ic">' + C.icons.people + '</span><h3>Я родитель</h3><p>Хочу отслеживать успехи ребёнка и получать отчёты.</p><span class="go">' + C.icons.arrow + '</span></a></div>' +
      (API.mode === 'demo' ? '<p class="small muted" style="margin-top:26px">Демо-режим: посмотреть все роли можно <a href="#/demo">здесь</a>.</p>' : '')));
  }

  function pageRegister(role) {
    var par = role === 'parent', hint = '';
    if (API.mode === 'demo' && par) hint = '<div class="notice info">Демо: код ребёнка Айданы К. — <b class="mono">AID7K2</b>, Рустама К. — <b class="mono">RUS4M9</b>.</div>';
    paint(authShell('<div class="card authcard"><span class="label">' + (par ? 'Регистрация родителя' : 'Регистрация ученика') + '</span><h2>' + (par ? 'Здравствуйте! Создайте аккаунт родителя' : 'Здравствуйте! Создайте аккаунт ученика') + '</h2><p class="muted small">Почта нужна, чтобы подтвердить аккаунт и войти.</p><div id="msg"></div>' + hint +
      '<form data-form="register" data-role="' + role + '" autocomplete="on">' +
      '<div class="row"><label class="field"><span>Имя</span><input name="first" required maxlength="60" autocomplete="given-name"></label><label class="field"><span>Фамилия</span><input name="last" required maxlength="60" autocomplete="family-name"></label></div>' +
      '<label class="field"><span>Почта</span><input type="email" name="email" required autocomplete="email" inputmode="email"></label>' +
      '<label class="field"><span>Пароль (минимум 8 символов)</span><input type="password" name="password" required minlength="8" autocomplete="new-password"></label>' +
      (par ? '<label class="field"><span>Код ребёнка</span><input name="code" required maxlength="12" placeholder="Например, K7M2QX" style="text-transform:uppercase" autocomplete="off"><small class="muted">Код есть в кабинете ученика. Доступ откроется, когда администратор или учитель его подтвердит.</small></label>' : '') +
      '<button class="btn block" type="submit">Зарегистрироваться</button></form>' +
      '<p class="small center muted" style="margin:16px 0 0"><a href="#/role">← Назад</a> · <a href="#/login">Уже есть аккаунт</a></p></div>'));
  }

  function pageLogin() {
    paint(authShell('<div class="card authcard"><span class="label">Вход</span><h2>С возвращением</h2><div id="msg"></div>' +
      (API.mode === 'demo' ? '<div class="notice info">Демо-режим: пароль не проверяется. Быстрый вход — на <a href="#/demo">странице ролей</a>.</div>' : '') +
      '<form data-form="login"><label class="field"><span>Почта</span><input type="email" name="email" required autocomplete="email" inputmode="email"></label>' +
      '<label class="field"><span>Пароль</span><input type="password" name="password" ' + (API.mode === 'demo' ? '' : 'required ') + 'autocomplete="current-password"></label>' +
      '<button class="btn block" type="submit">Войти</button></form>' +
      '<p class="small center" style="margin:16px 0 0"><a href="#/forgot">Забыл пароль?</a> · <a href="#/role">Регистрация</a></p></div>'));
  }
  function pageForgot() {
    paint(authShell('<div class="card authcard"><span class="label">Пароль</span><h2>Восстановление</h2><p class="muted small">Укажите почту, мы отправим ссылку для нового пароля.</p><div id="msg"></div>' +
      '<form data-form="forgot"><label class="field"><span>Почта</span><input type="email" name="email" required></label><button class="btn block" type="submit">Отправить ссылку</button></form>' +
      '<p class="small center" style="margin:16px 0 0"><a href="#/login">← Назад ко входу</a></p></div>'));
  }
  function pageNewPass() {
    paint(authShell('<div class="card authcard"><span class="label">Пароль</span><h2>Новый пароль</h2><div id="msg"></div><form data-form="newpass"><label class="field"><span>Новый пароль (минимум 8 символов)</span><input type="password" name="password" required minlength="8" autocomplete="new-password"></label><button class="btn block" type="submit">Сохранить</button></form></div>', { noLogin: true }));
  }
  function pageConfirm(email) {
    paint(authShell('<div class="card authcard center"><span class="label">Почти готово</span><h2>Проверьте почту</h2><p class="muted">Мы отправили письмо на <b>' + esc(email) + '</b>. Откройте его и нажмите на ссылку, чтобы подтвердить аккаунт. Если письма нет, загляните в «Спам».</p><a class="btn block" href="#/login">Перейти ко входу</a></div>'));
  }
  function pageDemo() {
    var items = [['adm', 'Администратор', 'Хумоюн: все группы, ученики, родители, учителя'], ['tch', 'Учитель', 'Видит только открытую ему группу 105'], ['s1', 'Ученик в группе', 'Айдана К.: темы, тесты, достижения'],
      ['s4', 'Ученик ждёт группу', 'Дилноза Р.: видит только общий раздел'], ['p1', 'Родитель подтверждён', 'Гульнара К.: видит успехи Айданы'], ['p2', 'Родитель ждёт подтверждения', 'Бахтиёр К.: экран ожидания']];
    paint(authShell('<span class="label">Демо-режим</span><h1>Посмотрите на сайт глазами любой роли</h1><p class="muted sub">Данные вымышленные и хранятся только в этом браузере. Реальную регистрацию включим после согласия лицея.</p><div class="rolecards" style="max-width:820px;text-align:left">' +
      items.map(function (i) { return '<a class="rolecard" style="align-items:flex-start" href="#/demo" data-act="demoLogin" data-id="' + i[0] + '"><h3 style="font-size:20px">' + i[1] + '</h3><p style="margin:2px 0 0">' + i[2] + '</p></a>'; }).join('') + '</div>', { noLogin: false }));
  }

  /* ---------- кабинет ученика ---------- */
  function badge(on, ic, t, d) { return '<div class="badge' + (on ? ' on' : '') + '"><span class="m">' + ic + '</span><div><b>' + t + '</b><span>' + d + '</span></div></div>'; }
  function topicCards(pr, link) {
    return '<div class="tgrid">' + T.map(function (t) {
      var inner = '<span class="num">ТЕМА ' + t.id + '</span><h3>' + t.title + '</h3><p>' + t.subtitle + '</p><div class="chips">' +
        (pr.read.indexOf(t.id) >= 0 ? '<span class="chip ok">прочитано</span>' : '<span class="chip">не прочитано</span>') +
        (pr.best[t.id] ? '<span class="chip ' + (pr.best[t.id].score === pr.best[t.id].total ? 'ok' : 'brand') + '">тест ' + pr.best[t.id].score + ' из ' + pr.best[t.id].total + '</span>' : '<span class="chip">теста нет</span>') + '</div>';
      return link ? '<a class="tcard" href="#/topic/' + t.id + '">' + inner + '</a>' : '<div class="tcard">' + inner + '</div>';
    }).join('') + '</div>';
  }
  function studentDash(sid, viewing) {
    var s = pById(sid), pr = prog(sid), total = N * 2, doneN = pr.read.length + pr.tested, link = !viewing;
    var next = null;
    for (var i = 0; i < N && !next; i++) { var t = T[i]; if (pr.read.indexOf(t.id) < 0) next = { href: '#/topic/' + t.id, text: 'Прочитайте тему ' + t.id + ': ' + t.title }; else if (!pr.best[t.id]) next = { href: '#/topic/' + t.id + '/test', text: 'Пройдите тест по теме ' + t.id }; }
    var h = '';
    if (pr.done) h += '<div class="celebrate">' + C.icons.trophy + ' ' + (viewing ? esc(shortNm(s)) + ' прошёл' : 'Вы прошли') + ' все темы и тесты. Отличная работа!</div>';
    h += '<section class="hero"><span class="label">' + (viewing ? 'Кабинет ученика' : 'Личный кабинет') + '</span><h1>' + (viewing ? esc(nm(s)) : 'Здравствуйте, ' + esc(s.first_name || 'друг') + '!') + '</h1><p>' +
      (viewing ? 'Группа ' + esc(gName(s.group_id) || '—') + '.' : 'Группа ' + esc(gName(s.group_id) || '—') + '.') + ' Выполнено ' + doneN + ' из ' + total + ' шагов (чтение темы и тест считаются отдельно).</p><div class="bar"><i style="width:' + pct(doneN, total) + '%"></i></div>' +
      (next && !viewing ? '<p style="margin:18px 0 0"><a class="btn" style="background:#fff;color:#075e51" href="' + next.href + '">Продолжить ' + C.icons.arrow + '</a></p>' : '') + '</section>';
    h += '<div class="stats"><div class="stat"><div class="n">' + pr.read.length + ' <small>из ' + N + '</small></div><div class="t">Тем прочитано</div></div><div class="stat"><div class="n">' + pr.tested + ' <small>из ' + N + '</small></div><div class="t">Тестов пройдено</div></div>' +
      '<div class="stat"><div class="n">' + (pr.tested ? pr.avg + '<small>%</small>' : '—') + '</div><div class="t">Средний результат</div></div><div class="stat"><div class="n" style="font-size:24px;padding-top:8px">' + C.ago(s.last_seen).text + '</div><div class="t">Последний вход</div></div></div>';
    h += '<div class="cols"><div><div class="sec-h"><h2>Мои темы</h2>' + (link ? '<a class="link" href="#/topics">Все темы</a>' : '') + '</div>' + topicCards(pr, link) +
      '<div class="sec-h"><h2>Достижения</h2></div><div class="ach">' +
      badge(pr.read.length >= 1, C.icons.book, 'Первый шаг', 'прочитана первая тема') +
      badge(pr.tested >= 1, C.icons.flask, 'Первый тест', 'пройден хотя бы один тест') +
      badge(pr.perfect, C.icons.star, 'Без ошибок', 'тест на максимум') +
      badge(pr.read.length >= N, C.icons.check, 'Все темы', 'прочитаны все ' + N) +
      badge(pr.tested >= N, C.icons.trophy, 'Все тесты', 'пройдены все ' + N) + '</div></div>';
    h += '<aside>';
    if (!viewing) h += '<div class="card"><h3>Что дальше</h3><div class="todo" style="margin-top:12px"><span class="dot">' + C.icons.arrow + '</span><div>' + (next ? '<a href="' + next.href + '">' + esc(next.text) + '</a>' : 'Всё выполнено. Можно перечитать темы и улучшить результаты тестов.') + '</div></div></div>';
    if (s.parent_code) h += '<div class="card"><h3>Код для родителя</h3><p class="muted small" style="margin:6px 0 0">Покажите этот код родителю при регистрации. Доступ откроется после подтверждения администратором или учителем.</p><div class="code">' + esc(s.parent_code) + '</div></div>';
    h += '</aside></div>';
    return h;
  }
  function pageProfile() {
    var role = { student: 'Ученик', parent: 'Родитель', teacher: 'Учитель', admin: 'Администратор' }[ME.role], cur = AVATARS.get(ME).id, groups = {}, order = [];
    AVATARS.forRole(ME.role).forEach(function (x) { if (!groups[x.group]) { groups[x.group] = []; order.push(x.group); } groups[x.group].push(x); });
    var h = '<section class="prof-head">' + AVATARS.img(ME, 96) + '<div><h1>' + esc(nm(ME)) + '</h1><p class="muted">' + role + ' · ' + esc(ME.email) + '</p></div></section>' +
      '<div class="card" style="margin-top:22px"><h3>Аватар</h3><p class="muted small" style="margin:6px 0 0">Выберите маскота, который будет показан в вашем профиле.</p>' +
      order.map(function (g) {
        return '<div class="avgroup">' + g + '</div><div class="avgrid">' + groups[g].map(function (x) {
          return '<button class="avopt' + (x.id === cur ? ' on' : '') + '" data-act="setAvatar" data-id="' + x.id + '" aria-pressed="' + (x.id === cur) + '">' + AVATARS.img({ avatar: x.id, role: ME.role }, 76) + '<span>' + x.label + '</span></button>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    paint(shell('#/profile', h));
  }
  function pageStudentHome() {
    if (!ME.group_id) return paint(shell('#/', pendingStudent()));
    paint(shell('#/', studentDash(ME.id, false)));
  }
  function pendingStudent() {
    var h = '<section class="hero"><span class="label">Добро пожаловать</span><h1>Здравствуйте, ' + esc(ME.first_name || 'гость') + '!</h1><p>Аккаунт создан. Администратор скоро добавит вас в группу, и откроются темы и тесты. А пока почитайте то, что приготовила команда.</p><span class="chip" style="background:#fff;color:#075e51">Ждём добавления в группу</span></section>';
    h += '<div class="cols"><div><div class="sec-h"><h2>' + esc(GENERAL.title) + '</h2></div><p class="muted">' + esc(GENERAL.intro) + '</p>' +
      GENERAL.cards.map(function (c) { return '<div class="def" style="margin-bottom:12px"><b>' + esc(c.h) + '</b>' + esc(c.p) + '</div>'; }).join('') + '</div>' +
      '<aside><div class="card"><h3>Код для родителя</h3><p class="muted small" style="margin:6px 0 0">Покажите его родителю, чтобы он мог следить за вашими успехами.</p><div class="code">' + esc(ME.parent_code || '') + '</div></div></aside></div>';
    return h;
  }

  /* ---------- родитель ---------- */
  function childrenBlock(parentId, own) {
    var links = D.links.filter(function (l) { return l.parent_id === parentId; }), h = '';
    var ok = links.filter(function (l) { return l.status === 'approved'; });
    ok.forEach(function (l) {
      var s = pById(l.student_id); if (!s) return; var pr = prog(s.id);
      h += '<div class="card"><div class="sec-h" style="margin-top:0"><h2>' + esc(nm(s)) + '</h2><span class="chip brand">Группа ' + esc(gName(s.group_id) || '—') + '</span></div>' +
        '<div class="stats"><div class="stat"><div class="n">' + pr.read.length + ' <small>из ' + N + '</small></div><div class="t">Тем прочитано</div></div><div class="stat"><div class="n">' + pr.tested + ' <small>из ' + N + '</small></div><div class="t">Тестов пройдено</div></div>' +
        '<div class="stat"><div class="n">' + (pr.tested ? pr.avg + '<small>%</small>' : '—') + '</div><div class="t">Средний результат</div></div><div class="stat"><div class="n" style="font-size:24px;padding-top:8px">' + C.ago(s.last_seen).text + '</div><div class="t">Последний вход</div></div></div>' +
        '<div class="tblwrap"><table class="tbl"><thead><tr><th>Тема</th><th>Чтение</th><th>Тест (лучший)</th></tr></thead><tbody>' + T.map(function (t) {
          return '<tr><td>' + t.id + '. ' + t.title + '</td><td>' + (pr.read.indexOf(t.id) >= 0 ? '<span class="chip ok">прочитано</span>' : '<span class="chip">нет</span>') + '</td><td>' + (pr.best[t.id] ? pr.best[t.id].score + ' из ' + pr.best[t.id].total : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    });
    links.filter(function (l) { return l.status !== 'approved'; }).forEach(function (l) {
      var s = pById(l.student_id);
      h += '<div class="card flat"><div class="listrow" style="padding:0;border:0"><span>' + (s ? 'Ребёнок: ' + esc(nm(s)) : 'Запрос на доступ к ребёнку') + '</span><span class="chip ' + (l.status === 'rejected' ? 'bad' : 'warn') + '">' + (l.status === 'rejected' ? 'отклонено' : 'ждём подтверждения') + '</span></div></div>';
    });
    if (own) h += '<div class="card"><h3>Добавить ребёнка по коду</h3><form data-form="child" class="row" style="margin-top:12px;align-items:end"><label class="field" style="margin:0"><span>Код ребёнка</span><input name="code" required maxlength="12" style="text-transform:uppercase" autocomplete="off"></label><button class="btn" style="flex:0 0 auto">Отправить запрос</button></form><div id="msg" style="margin-top:12px"></div></div>';
    return h;
  }
  function pageParentHome() {
    var ok = D.links.some(function (l) { return l.status === 'approved'; });
    var h = '<section class="hero"><span class="label">Кабинет родителя</span><h1>' + (ok ? 'Успехи ребёнка' : 'Ждём подтверждения') + '</h1><p>' +
      (ok ? 'Здесь видно, какие темы прочитаны, как пройдены тесты и когда ребёнок заходил на сайт.' : 'Администратор или учитель проверит запрос и откроет доступ. Это нужно, чтобы данные ребёнка не попали к чужим людям.') + '</p></section>';
    if (!ok) h += '<div class="card"><h3>Что это за сайт</h3><p class="muted" style="margin:8px 0 0">«Химия с нуля» — конспекты и тесты по общей химии для первокурсников лицея. Ученик читает темы и проходит тесты, а вы после подтверждения видите его прогресс и результаты.</p></div>';
    paint(shell('#/', h + childrenBlock(ME.id, true)));
  }

  /* ---------- темы ---------- */
  function pageTopics() {
    var pr = prog(ME.id);
    var h = '<span class="label">' + N + ' тем из 63 готово к чтению</span><h1>Список тем</h1><p class="muted" style="max-width:640px;margin:10px 0 24px">Названия берём из учебной программы, с порядковым номером. Сейчас готовы первые ' + N + ' тем, остальные появятся по мере готовности.</p>' + topicCards(pr, true) +
      '<div class="card flat" style="border-style:dashed;margin-bottom:20px">Темы ' + (N + 1) + '–63 появятся здесь по мере готовности.</div><p class="foot-note">Тексты тем — черновики, химию ещё проверяет учитель.</p>';
    paint(shell('#/topics', h));
  }
  function tabsHtml(tid, cur) { return '<div class="tabs"><a class="' + (cur === 'read' ? 'on' : '') + '" href="#/topic/' + tid + '">Конспект</a><a class="' + (cur === 'test' ? 'on' : '') + '" href="#/topic/' + tid + '/test">Тест</a></div>'; }
  var SECS = [['defs', 'Определения'], ['expl', 'Объяснение'], ['ex', 'Примеры'], ['img', 'Изображения'], ['sum', 'Вывод'], ['more', 'Дополнительно']];
  function pageTopic(tid) {
    var t = T.filter(function (x) { return x.id === tid; })[0]; if (!t) return go('#/topics');
    var pr = prog(ME.id), isRead = pr.read.indexOf(tid) >= 0, own = ME.role === 'student';
    var h = '<a class="crumb link" href="#/topics">← Все темы</a><span class="label">Тема ' + t.id + (t.status === 'draft' ? ' · черновик' : '') + '</span><h1>' + t.title + '</h1><p class="muted" style="margin-top:8px">' + t.subtitle + '</p>' + tabsHtml(tid, 'read') +
      '<div class="secnav">' + SECS.map(function (s) { return '<button data-act="scroll" data-id="s-' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>';
    h += '<section class="sec" id="s-defs"><span class="label">1</span><h2>Определения</h2><div class="defs">' + t.defs.map(function (d) { return '<div class="def"><b>' + d.t + '</b>' + d.d + '</div>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="s-expl"><span class="label">2</span><h2>Объяснение</h2>' + t.steps.map(function (s, i) { return '<div class="step"><span class="no">' + (i + 1) + '</span><div><h3>' + s.h + '</h3><p>' + s.p + '</p></div></div>'; }).join('') + '</section>';
    h += '<section class="sec" id="s-ex"><span class="label">3</span><h2>Примеры</h2>' + t.examples.map(function (e, i) { return '<div class="ex"><span class="label">Пример ' + (i + 1) + '</span><h3>' + e.h + '</h3><p style="margin:6px 0 0">' + e.p + '</p></div>'; }).join('') + '</section>';
    h += '<section class="sec" id="s-img"><span class="label">4</span><h2>Изображения</h2>' + t.figures.map(function (f) { return '<figure>' + f.html + '<figcaption>' + f.cap + '</figcaption></figure>'; }).join('') + '</section>';
    h += '<section class="sec" id="s-sum"><span class="label">5</span><div class="summary"><h2>Вывод</h2><ul>' + t.summary.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></section>';
    h += '<section class="sec" id="s-more"><span class="label">6</span><h2>Дополнительно</h2>' + t.extra.map(function (x) { return '<details class="extra"><summary>' + x.h + '</summary><p>' + x.p + '</p></details>'; }).join('') + '</section>';
    h += '<div class="done-bar"><div>' + (own ? (isRead ? '<span class="chip ok">Тема отмечена как прочитанная</span>' : '<b>Дочитали до конца?</b><div class="muted small">Отметьте тему, чтобы это увидели в кабинете.</div>') : '<span class="muted">Просмотр материала (отметки чтения ведутся только у учеников).</span>') +
      '</div><div class="row" style="flex:0 0 auto;flex-wrap:nowrap">' + (own && !isRead ? '<button class="btn" data-act="markRead" data-id="' + tid + '">Отметить прочитанной</button>' : '') + '<a class="btn ' + (own && !isRead ? 'ghost' : '') + '" href="#/topic/' + tid + '/test">Пройти тест</a></div></div>' +
      '<p class="foot-note">Это черновик темы: текст написан как образец, химию ещё проверит учитель.</p>';
    paint(shell('#/topics', h));
    if (own) API.openTopic(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
  }

  /* ---------- тесты ---------- */
  function pageTests() {
    var pr = prog(ME.id);
    var h = '<span class="label">Проверьте себя</span><h1>Тесты</h1><p class="muted" style="margin:10px 0 24px">По одному тесту на каждую тему. Результаты видны в вашем кабинете. Тест можно проходить сколько угодно раз, считается лучший результат.</p><div class="tgrid">' +
      T.map(function (t) {
        var b = pr.best[t.id];
        return '<a class="tcard" href="#/topic/' + t.id + '/test"><span class="num">ТЕСТ ' + t.id + '</span><h3>' + t.title + '</h3><p>' + t.test.length + ' вопросов</p><div class="chips">' + (b ? '<span class="chip ' + (b.score === b.total ? 'ok' : 'brand') + '">лучший: ' + b.score + ' из ' + b.total + '</span><span class="chip">попыток: ' + pr.att[t.id] + '</span>' : '<span class="chip">ещё не проходил</span>') + '</div></a>';
      }).join('') + '</div>';
    paint(shell('#/tests', h));
  }
  function pageQuiz(tid) {
    var t = T.filter(function (x) { return x.id === tid; })[0]; if (!t) return go('#/tests');
    if (!quiz || quiz.tid !== tid) quiz = { tid: tid, i: 0, picks: [], fin: false, saved: false };
    var h = '<a class="crumb link" href="#/topic/' + tid + '">← К теме ' + tid + '</a><span class="label">Тема ' + tid + '</span><h1>' + t.title + '</h1>' + tabsHtml(tid, 'test');
    if (quiz.fin) {
      var wrong = [], score = 0;
      t.test.forEach(function (q, i) { if (quiz.picks[i] === q.a) score++; else wrong.push({ q: i, p: quiz.picks[i] }); });
      h += '<div class="card quiz"><span class="label">Результат</span><div class="score">' + score + '<small> из ' + t.test.length + '</small></div><p class="muted">' + (score === t.test.length ? 'Без ошибок. Отлично!' : score >= 3 ? 'Хороший результат. Разберите ошибки ниже.' : 'Перечитайте тему и попробуйте ещё раз.') + '</p>' +
        (ME.role !== 'student' ? '<div class="notice info">Результат не сохраняется, потому что вы не ученик.</div>' : '') +
        wrong.map(function (w) { var q = t.test[w.q]; return '<div class="explain"><b>' + q.q + '</b><div class="wrongq">Ваш ответ: ' + q.o[w.p] + '<br>Верно: <b>' + q.o[q.a] + '</b></div>' + q.e + '</div>'; }).join('') +
        '<div class="row" style="margin-top:14px"><button class="btn" data-act="restart">Пройти ещё раз</button><a class="btn ghost" href="#/topic/' + tid + '">К теме</a><a class="btn ghost" href="#/">В кабинет</a></div></div>';
      paint(shell('#/tests', h));
      if (ME.role === 'student' && !quiz.saved) {
        quiz.saved = true;
        API.saveResult(tid, score, t.test.length, wrong).then(function () { return API.loadAll(); }).then(function (d) { D = d; toast('Результат сохранён'); }).catch(function (e) { quiz.saved = false; toast(API.niceError(e)); });
      }
      return;
    }
    var q = t.test[quiz.i], picked = quiz.picks[quiz.i], has = picked !== undefined;
    h += '<div class="card quiz"><div class="qhead"><span class="label" style="margin:0">Вопрос ' + (quiz.i + 1) + ' из ' + t.test.length + '</span></div><div class="qprog">' +
      t.test.map(function (x, i) { return '<i class="' + (quiz.picks[i] !== undefined ? (quiz.picks[i] === x.a ? 'on' : 'bad') : (i === quiz.i ? 'on' : '')) + '" style="' + (i === quiz.i && !has ? 'opacity:.45' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="q">' + q.q + '</div><div class="opts">' + q.o.map(function (o, i) {
        var c = has ? (i === q.a ? ' right' : (i === picked ? ' wrong' : '')) : '';
        return '<button class="opt' + c + '" data-act="pick" data-i="' + i + '"' + (has ? ' disabled' : '') + '>' + o + '</button>';
      }).join('') + '</div>' + (has ? '<div class="explain"><b>' + (picked === q.a ? 'Верно. ' : 'Неверно. ') + '</b>' + q.e + '</div><button class="btn" data-act="next">' + (quiz.i + 1 < t.test.length ? 'Дальше' : 'Показать результат') + '</button>' : '') + '</div>';
    paint(shell('#/tests', h));
    window.scrollTo(0, 0);
  }

  /* ---------- панель администратора и учителя ---------- */
  function studentsOnly() { return D.profiles.filter(function (p) { return p.role === 'student'; }); }
  function stRow(s) {
    var pr = prog(s.id), ag = C.ago(s.last_seen), l = pr.last;
    return '<tr><td class="nm"><b>' + esc(nm(s)) + '</b><span>' + esc(s.email) + '</span></td><td>' + (s.group_id ? esc(gName(s.group_id)) : '<span class="chip warn">без группы</span>') + '</td><td class="mono">' + pr.read.length + ' из ' + N + '</td><td class="mono">' + (l ? l.score + ' из ' + l.total : 'нет') + '</td><td class="' + (ag.stale ? 'stale' : '') + '">' + ag.text + '</td><td><a class="btn sm ghost" href="#/view/student/' + s.id + '">Открыть</a></td></tr>';
  }
  function filteredStudents() {
    var q = filt.q.trim().toLowerCase();
    var list = studentsOnly().filter(function (s) {
      if (filt.g && (filt.g === 'none' ? s.group_id : s.group_id !== filt.g)) return false;
      return !q || (nm(s) + ' ' + s.email).toLowerCase().indexOf(q) >= 0;
    });
    list.sort(function (a, b) {
      if (filt.sort === 'seen') return String(a.last_seen || '') < String(b.last_seen || '') ? -1 : 1;
      if (filt.sort === 'read') return prog(b.id).read.length - prog(a.id).read.length;
      return nm(a).localeCompare(nm(b), 'ru');
    });
    return list;
  }
  function stBody() { var l = filteredStudents(); return l.length ? l.map(stRow).join('') : '<tr><td colspan="6" class="muted">Никого не найдено.</td></tr>'; }
  function pageAdminStudents() {
    var unassigned = ME.role === 'admin' ? studentsOnly().filter(function (s) { return !s.group_id; }) : [];
    var opts = D.groups.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
    var h = '<span class="label">' + (ME.role === 'admin' ? 'Панель администратора' : 'Панель учителя') + '</span><h1>Ученики</h1>';
    if (unassigned.length) {
      h += '<div class="card hl" style="margin:18px 0"><h3>Новые ученики без группы (' + unassigned.length + ')</h3>' + (D.groups.length ? '' : '<div class="notice info" style="margin-top:12px">Сначала создайте группу в разделе «Группы».</div>') +
        unassigned.map(function (s) { return '<div class="listrow"><div class="nm"><b>' + esc(nm(s)) + '</b><div class="muted small">' + esc(s.email) + '</div></div><div class="acts"><span class="muted small">почта подтверждена</span><select aria-label="Группа">' + opts + '</select><button class="btn sm" data-act="addToGroup" data-id="' + s.id + '"' + (D.groups.length ? '' : ' disabled') + '>Добавить</button></div></div>'; }).join('') + '</div>';
    }
    h += '<div class="card" style="margin-top:18px"><div class="toolbar"><input id="fq" type="search" placeholder="Поиск по имени или почте" value="' + esc(filt.q) + '"><select id="fg"><option value="">Все группы</option>' + opts + '<option value="none"' + (filt.g === 'none' ? ' selected' : '') + '>Без группы</option></select><select id="fs"><option value="name">По имени</option><option value="seen"' + (filt.sort === 'seen' ? ' selected' : '') + '>Давно не заходили</option><option value="read"' + (filt.sort === 'read' ? ' selected' : '') + '>Больше прочитано</option></select></div>' +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>Ученик</th><th>Группа</th><th>Прочитано тем</th><th>Последний тест</th><th>Заходил</th><th></th></tr></thead><tbody id="stb">' + stBody() + '</tbody></table></div></div>';
    paint(shell('#/admin', h));
    var g = document.getElementById('fg'); if (g && filt.g && filt.g !== 'none') g.value = filt.g;
  }
  function pageAdminParents() {
    var ps = D.profiles.filter(function (p) { return p.role === 'parent'; });
    var h = '<span class="label">Панель</span><h1>Родители</h1><div class="card" style="margin-top:18px"><div class="tblwrap"><table class="tbl"><thead><tr><th>Родитель</th><th>Дети</th><th>Заходил</th><th></th></tr></thead><tbody>' + (ps.length ? ps.map(function (p) {
      var ag = C.ago(p.last_seen), ls = D.links.filter(function (l) { return l.parent_id === p.id; });
      return '<tr><td class="nm"><b>' + esc(nm(p)) + '</b><span>' + esc(p.email) + '</span></td><td>' + (ls.length ? ls.map(function (l) { var s = pById(l.student_id); return esc(shortNm(s)) + ' <span class="chip ' + (l.status === 'approved' ? 'ok' : l.status === 'rejected' ? 'bad' : 'warn') + '">' + { approved: 'подтверждён', pending: 'ждёт', rejected: 'отклонён' }[l.status] + '</span>'; }).join('<br>') : '<span class="muted">не указан</span>') + '</td><td class="' + (ag.stale ? 'stale' : '') + '">' + ag.text + '</td><td><a class="btn sm ghost" href="#/view/parent/' + p.id + '">Открыть</a></td></tr>';
    }).join('') : '<tr><td colspan="4" class="muted">Родителей пока нет.</td></tr>') + '</tbody></table></div></div>';
    paint(shell('#/admin/parents', h));
  }
  function pageAdminRequests() {
    var rq = D.links.filter(function (l) { return l.status === 'pending'; });
    var h = '<span class="label">Панель</span><h1>Запросы родителей</h1><div class="card" style="margin-top:18px">' + (rq.length ? rq.map(function (l) {
      var p = pById(l.parent_id), s = pById(l.student_id);
      return '<div class="listrow"><div>Родитель <b>' + esc(nm(p)) + '</b> <span class="muted small">(' + esc(p ? p.email : '') + ')</span> просит доступ к ученику <b>' + esc(nm(s)) + '</b></div><div class="acts"><button class="btn sm" data-act="decide" data-id="' + l.id + '" data-v="approved">Подтвердить</button><button class="btn sm ghost" data-act="decide" data-id="' + l.id + '" data-v="rejected">Отклонить</button></div></div>';
    }).join('') : '<p class="muted" style="margin:0">Новых запросов нет.</p>') + '</div>';
    var ap = D.links.filter(function (l) { return l.status === 'approved'; });
    if (ap.length) h += '<div class="card"><h3>Подтверждённые связи</h3>' + ap.map(function (l) { return '<div class="listrow"><span>' + esc(nm(pById(l.parent_id))) + ' → ' + esc(nm(pById(l.student_id))) + '</span><button class="btn sm ghost" data-act="decide" data-id="' + l.id + '" data-v="rejected">Отозвать доступ</button></div>'; }).join('') + '</div>';
    paint(shell('#/admin/requests', h));
  }
  function pageAdminGroups() {
    var h = '<span class="label">Панель администратора</span><h1>Группы</h1><div class="card" style="margin-top:18px"><h3>Создать группу</h3><form data-form="group" class="row" style="margin-top:12px;align-items:end"><label class="field" style="margin:0"><span>Название (например, 105)</span><input name="name" required maxlength="40"></label><button class="btn" style="flex:0 0 auto">Создать группу</button></form><div id="msg" style="margin-top:12px"></div></div>';
    D.groups.forEach(function (g) {
      var ms = studentsOnly().filter(function (s) { return s.group_id === g.id; });
      h += '<div class="card"><div class="sec-h" style="margin:0 0 8px"><h3>Группа ' + esc(g.name) + '</h3><span class="muted small">' + ms.length + ' ' + C.plural(ms.length, ['ученик', 'ученика', 'учеников']) + '</span></div>' +
        (ms.length ? ms.map(function (s) { return '<div class="listrow"><span>' + esc(nm(s)) + '</span><span class="acts"><a class="btn sm ghost" href="#/view/student/' + s.id + '">Открыть</a><button class="btn sm ghost" data-act="removeFromGroup" data-id="' + s.id + '">Убрать из группы</button></span></div>'; }).join('') : '<p class="muted small" style="margin:0">В группе пока никого нет. Добавьте учеников в разделе «Ученики».</p>') + '</div>';
    });
    paint(shell('#/admin/groups', h));
  }
  function pageAdminTeachers() {
    var ts = D.profiles.filter(function (p) { return p.role === 'teacher'; });
    var h = '<span class="label">Панель администратора</span><h1>Учителя</h1><div class="card" style="margin-top:18px"><h3>Добавить учителя</h3><form data-form="teacher" style="margin-top:12px"><label class="field"><span>Почта учителя</span><input type="email" name="email" required placeholder="teacher@example.com"></label>' +
      '<span class="small" style="font-weight:700">Доступ</span><div class="checks"><label><input type="checkbox" name="all"> Все группы</label>' + D.groups.map(function (g) { return '<label><input type="checkbox" name="g" value="' + g.id + '"> Группа ' + esc(g.name) + '</label>'; }).join('') + '</div><button class="btn">Добавить</button>' +
      '<p class="muted small" style="margin:12px 0 0">Когда человек зарегистрируется с этой почтой и подтвердит её, он станет учителем.</p></form><div id="msg" style="margin-top:12px"></div></div>';
    h += '<div class="card"><h3>Учителя</h3>' + (ts.length || D.invites.length ? ts.map(function (t) {
      var gs = t.teacher_all ? 'все группы' : D.teacherGroups.filter(function (x) { return x.teacher_id === t.id; }).map(function (x) { return 'группа ' + gName(x.group_id); }).join(', ') || 'нет открытых групп';
      return '<div class="listrow"><div class="nm"><b>' + esc(nm(t)) + '</b><div class="muted small">' + esc(t.email) + ' · ' + esc(gs) + '</div></div><button class="btn sm ghost" data-act="removeTeacher" data-email="' + esc(t.email) + '">Убрать</button></div>';
    }).join('') + D.invites.map(function (i) {
      return '<div class="listrow"><div class="nm"><b>' + esc(i.email) + '</b><div class="muted small">ещё не зарегистрировался · ' + (i.all_groups ? 'все группы' : (i.group_ids || []).map(function (g) { return 'группа ' + gName(g); }).join(', ') || 'нет групп') + '</div></div><button class="btn sm ghost" data-act="removeTeacher" data-email="' + esc(i.email) + '">Отменить</button></div>';
    }).join('') : '<p class="muted" style="margin:8px 0 0">Учителей пока нет.</p>') + '</div>';
    paint(shell('#/admin/teachers', h));
  }

  function activityCard(sid) {
    var s = pById(sid), pr = prog(sid);
    var h = '<div class="card"><h3>Активность: ' + esc(nm(s)) + '</h3><p class="muted small" style="margin:4px 0 12px">' + esc(s.email) + ' · последний вход: ' + C.ago(s.last_seen).text + '</p><div class="tblwrap"><table class="tbl"><thead><tr><th>Тема</th><th>Открыл</th><th>Прочитал</th><th>Лучший тест</th><th>Попыток</th></tr></thead><tbody>' + T.map(function (t) {
      var r = pr.rs.filter(function (x) { return x.topic_id === t.id; })[0], b = pr.best[t.id];
      return '<tr><td>' + t.id + '. ' + t.title + '</td><td>' + (r ? C.fmtDate(r.opened_at) : '—') + '</td><td>' + (r && r.read_at ? C.fmtDate(r.read_at) : '—') + '</td><td>' + (b ? b.score + ' из ' + b.total : '—') + '</td><td>' + (pr.att[t.id] || 0) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    var errs = pr.res.filter(function (r) { return r.wrong && r.wrong.length; }).slice(0, 6);
    if (errs.length) h += '<h3 style="margin-top:18px">Ошибки в последних тестах</h3>' + errs.map(function (r) {
      var t = T.filter(function (x) { return x.id === r.topic_id; })[0];
      return '<details class="err"><summary>Тема ' + r.topic_id + ' · ' + r.score + ' из ' + r.total + ' · ' + C.fmtDate(r.created_at) + '</summary>' + r.wrong.map(function (w) { var q = t && t.test[w.q]; return q ? '<div class="wrongq"><b style="color:inherit">' + plain(q.q) + '</b><br>Ответил: ' + plain(q.o[w.p]) + '. Верно: ' + plain(q.o[q.a]) + '</div>' : ''; }).join('') + '</details>';
    }).join('');
    return h + '</div>';
  }
  function pageViewStudent(sid) {
    var s = pById(sid); if (!s) return go('#/admin');
    var banner = '<div class="banner"><span>Просмотр кабинета ученика: ' + esc(nm(s)) + '. Только чтение.</span><span class="acts" style="display:flex;gap:8px">' + (ME.role === 'admin' && s.group_id ? '<button class="btn sm ghost" data-act="removeFromGroup" data-id="' + s.id + '">Убрать из группы</button>' : '') + '<a class="btn sm" href="#/admin">Закрыть</a></span></div>';
    paint(shell('#/admin', activityCard(sid) + '<div style="height:22px"></div>' + (s.group_id ? studentDash(sid, true) : pendingViewNote(s)), banner));
  }
  function pendingViewNote(s) { return '<div class="card flat">Ученик пока без группы и видит общий раздел «' + esc(GENERAL.title) + '». Код для родителя: <b class="mono">' + esc(s.parent_code || '') + '</b></div>'; }
  function pageViewParent(pid) {
    var p = pById(pid); if (!p) return go('#/admin/parents');
    var banner = '<div class="banner"><span>Просмотр кабинета родителя: ' + esc(nm(p)) + '. Только чтение.</span><a class="btn sm" href="#/admin/parents">Закрыть</a></div>';
    var ok = D.links.some(function (l) { return l.parent_id === pid && l.status === 'approved' && pById(l.student_id); });
    var h = '<section class="hero"><span class="label">Кабинет родителя</span><h1>' + esc(nm(p)) + '</h1><p>' + (ok ? 'Так родитель видит успехи ребёнка.' : 'Родитель ещё не подтверждён и видит экран ожидания.') + '</p></section>' + childrenBlock(pid, false);
    paint(shell('#/admin/parents', h, banner));
  }

  /* ---------- маршрутизация ---------- */
  function route() {
    quizGuard();
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), a = parts[0] || '';
    if (recovery) return pageNewPass();
    if (!ME) {
      if (a === 'login') return pageLogin();
      if (a === 'register') return pageRegister(parts[1] === 'parent' ? 'parent' : 'student');
      if (a === 'forgot') return pageForgot();
      if (a === 'role') return pageRole();
      if (a === 'demo' && API.mode === 'demo') return pageDemo();
      var seen = false; try { seen = sessionStorage.getItem('chem_splash') === '1'; } catch (e) {}
      return (a === '' && !seen) ? pageSplash() : pageRole();
    }
    if (a === 'demo' && API.mode === 'demo') return pageDemo();
    var r = ME.role;
    if (a === 'profile') return pageProfile();
    if (a === 'topics' || a === 'topic' || a === 'tests') {
      if (!canStudy(ME)) return go('#/');
      if (a === 'topics') return pageTopics();
      if (a === 'tests') return pageTests();
      var tid = parseInt(parts[1], 10);
      return parts[2] === 'test' ? pageQuiz(tid) : pageTopic(tid);
    }
    if (a === 'admin' || a === 'view') {
      if (!isStaff()) return go('#/');
      if (a === 'view') return parts[1] === 'parent' ? pageViewParent(parts[2]) : pageViewStudent(parts[2]);
      var b = parts[1] || '';
      if (b === 'parents') return pageAdminParents();
      if (b === 'requests') return pageAdminRequests();
      if (b === 'groups' && r === 'admin') return pageAdminGroups();
      if (b === 'teachers' && r === 'admin') return pageAdminTeachers();
      return pageAdminStudents();
    }
    if (r === 'student' || r === 'parent') softRefresh();
    if (r === 'student') return pageStudentHome();
    if (r === 'parent') return pageParentHome();
    return pageAdminStudents();
  }
  function sig(d) { return JSON.stringify([d.me && d.me.group_id, d.links.map(function (l) { return l.id + l.status; })]); }
  function softRefresh() {
    var before = sig(D);
    API.loadAll().then(function (d) { var changed = sig(d) !== before; D = d; ME = d.me; if (changed && ME && (location.hash === '' || location.hash === '#/')) route(); }).catch(function () {});
  }
  function quizGuard() { if (!/#\/topic\/\d+\/test/.test(location.hash)) quiz = null; }

  function refresh() { return API.loadAll().then(function (d) { D = d; ME = d.me; route(); }); }
  function fail(e) { toast(API.niceError(e)); }
  function msg(h, kind) { var m = document.getElementById('msg'); if (m) m.innerHTML = h ? '<div class="notice ' + (kind || 'err') + '">' + h + '</div>' : ''; }

  /* ---------- действия ---------- */
  var acts = {
    splashGo: splashGo,
    setAvatar: function (el) { API.setAvatar(el.dataset.id).then(refresh).then(function () { toast('Аватар изменён'); }).catch(fail); },
    go: function (el) { go(el.dataset.h); },
    logout: function () { API.signOut().then(function () { ME = null; D = null; quiz = null; try { sessionStorage.removeItem('chem_splash'); } catch (e) {} go('#/role'); route(); }); },
    demoLogin: function (el) { API.loginAs(el.dataset.id).then(function () { return init(true); }).then(function () { go('#/'); }); },
    demoReset: function () { if (confirm('Сбросить все демо-данные до начальных?')) API.resetDemo().then(function () { ME = null; return init(true); }).then(function () { go('#/demo'); }); },
    scroll: function (el) { var n = document.getElementById(el.dataset.id); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    markRead: function (el) { API.markRead(parseInt(el.dataset.id, 10)).then(refresh).then(function () { toast('Тема отмечена как прочитанная'); }).catch(fail); },
    pick: function (el) { quiz.picks[quiz.i] = parseInt(el.dataset.i, 10); pageQuiz(quiz.tid); },
    next: function () { var t = T.filter(function (x) { return x.id === quiz.tid; })[0]; if (quiz.i + 1 < t.test.length) quiz.i++; else quiz.fin = true; pageQuiz(quiz.tid); },
    restart: function () { var id = quiz.tid; quiz = null; pageQuiz(id); },
    addToGroup: function (el) { var sel = el.closest('.listrow').querySelector('select'); API.setGroup(el.dataset.id, sel.value).then(refresh).then(function () { toast('Ученик добавлен в группу'); }).catch(fail); },
    removeFromGroup: function (el) { if (confirm('Убрать ученика из группы? Он снова увидит только общий раздел.')) API.setGroup(el.dataset.id, null).then(refresh).then(function () { if (/#\/view/.test(location.hash)) go('#/admin'); }).catch(fail); },
    decide: function (el) { API.decideLink(el.dataset.id, el.dataset.v).then(refresh).then(function () { toast(el.dataset.v === 'approved' ? 'Доступ подтверждён' : 'Доступ закрыт'); }).catch(fail); },
    removeTeacher: function (el) { if (confirm('Убрать доступ учителя?')) API.removeTeacher(el.dataset.email).then(refresh).catch(fail); }
  };
  var forms = {
    login: function (f) { msg(''); API.signIn(f.get('email'), f.get('password')).then(function () { return init(true); }).then(function () { go('#/'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    register: function (f, form) {
      msg(''); var role = form.dataset.role, code = String(f.get('code') || '').trim();
      var go1 = function () {
        return API.signUp({ role: role, email: f.get('email'), password: f.get('password'), first: String(f.get('first')).trim(), last: String(f.get('last')).trim(), childCode: code }).then(function (r) {
          if (r.needConfirm) return pageConfirm(f.get('email'));
          return init(true).then(function () { go('#/'); });
        });
      };
      (role === 'parent' ? API.checkChildCode(code).then(function (ok) { if (!ok) throw new Error('Код ребёнка не найден. Проверьте код в кабинете ученика.'); }) : Promise.resolve()).then(go1).catch(function (e) { msg(esc(API.niceError(e))); });
    },
    forgot: function (f) { API.resetPassword(f.get('email')).then(function () { msg('Если такая почта есть, мы отправили на неё письмо со ссылкой.', 'ok'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    newpass: function (f) { API.updatePassword(f.get('password')).then(function () { recovery = false; return init(true); }).then(function () { go('#/'); toast('Пароль изменён'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    child: function (f, form) { API.requestChild(f.get('code')).then(refresh).then(function () { toast('Запрос отправлен'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    group: function (f) { API.createGroup(f.get('name')).then(refresh).then(function () { toast('Группа создана'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    teacher: function (f, form) {
      var gids = Array.prototype.map.call(form.querySelectorAll('input[name=g]:checked'), function (x) { return x.value; }), all = !!form.querySelector('input[name=all]:checked');
      if (!all && !gids.length) return msg('Выберите группы или «Все группы».');
      API.addTeacher(f.get('email'), all, gids).then(refresh).then(function () { toast('Учитель добавлен'); }).catch(function (e) { msg(esc(API.niceError(e))); });
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || !acts[el.dataset.act]) return;
    if (el.tagName === 'A' && el.dataset.act !== 'demoLogin') e.preventDefault();
    if (el.dataset.act === 'demoLogin') e.preventDefault();
    acts[el.dataset.act](el);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
    var fn = forms[f.dataset.form]; if (fn) fn(new FormData(f), f);
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'fq') { filt.q = e.target.value; var b = document.getElementById('stb'); if (b) b.innerHTML = stBody(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'fg') { filt.g = e.target.value; var b = document.getElementById('stb'); if (b) b.innerHTML = stBody(); }
    if (e.target.id === 'fs') { filt.sort = e.target.value; var b2 = document.getElementById('stb'); if (b2) b2.innerHTML = stBody(); }
  });
  var ready = false;
  window.addEventListener('hashchange', function () { if (ready) route(); });

  /* ---------- запуск ---------- */
  var inited = false;
  function init(again) {
    var p = inited && !again ? Promise.resolve() : API.init();
    return p.then(function () { inited = true; return API.loadAll(); }).then(function (d) { D = d; ME = d.me; });
  }
  API.onRecovery = function () { recovery = true; route(); };
  init().then(function () { ready = true; route(); }).catch(function (e) {
    $app.innerHTML = '<div class="loading"><div class="card" style="max-width:480px"><h3>Не удалось запустить сайт</h3><p class="muted">' + esc(API.niceError(e)) + '</p><button class="btn" onclick="location.reload()">Обновить страницу</button></div></div>';
  });
})();
