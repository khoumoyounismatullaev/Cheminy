/* Экраны сайта: вход, регистрация, кабинеты ученика и родителя, админ-панель, темы и тесты */
(function () {
  var $app = document.getElementById('app'), esc = C.esc, T = window.TOPICS, N = T.length;
  var D = null, ME = null, filt = { q: '', g: '', sort: 'name' }, recovery = false;

  /* ---------- мелочи ---------- */
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.className = 'toast show'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = 'toast'; }, 2800); }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function nm(p) { return p ? (((p.first_name || '') + ' ' + (p.last_name || '')).trim() || p.email) : '—'; }
  function shortNm(p) { return p ? ((p.first_name || '') + (p.last_name ? ' ' + p.last_name[0] + '.' : '')).trim() || p.email : '—'; }
  function pById(id) { return D.profiles.filter(function (p) { return p.id === id; })[0]; }
  function gName(id) { var g = D.groups.filter(function (x) { return x.id === id; })[0]; return g ? g.name : ''; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent; }
  function isStaff() { return ME && (ME.role === 'admin' || ME.role === 'teacher'); }
  /* История: организаторы и все, кому администратор открыл доступ командой history_grant */
  function canHist() { return !!(ME && (isStaff() || ME.history_access)); }
  /* Доступ к материалам химии: администратор видит всё. Остальным (ученикам, учителям) открыты только темы 1–5 раздела A;
     разделы B, C, E и темы 6+ видны, но закрыты, пока администратор не откроет доступ по почте (страница «Доступ к материалам» или chem_grant в SQL) */
  var FREE_TOPICS = 5;
  /* разделы, которые открыты только администратору (выдать по почте нельзя). Сейчас пусто: B, C, D выдаются в «Доступ к материалам». */
  var ADMIN_ONLY = [];
  /* раздел E (педагогическая химия) по умолчанию открыт всем, кого приняли; администратор может закрыть его блокировкой */
  var FREE_E = true;
  /* новые примеры к формулам: пока учитель их не проверил, видят только администратор и учителя. Проверили — поставить true */
  var FEX_OK = false;
  function hasSec(s) { if (!ME) return false; if (ME.role === 'admin') return true; if (ADMIN_ONLY.indexOf(s) >= 0) return false; if (secLocked(s)) return false; if (s === 'E' && FREE_E && starter()) return true; if (ME.role === 'student' && !isApproved()) return false; return (ME.chem_access || []).indexOf(s) >= 0 || accHas(s); }
  /* раздел открыт по доступу (куплен, пробный или выдан), без бесплатного раздела E */
  function paidSec(s) { if (!ME) return false; if (ME.role === 'admin') return true; if (ME.role === 'student' && !isApproved()) return false; if (secLocked(s)) return false; return (ME.chem_access || []).indexOf(s) >= 0 || accHas(s); }
  /* формулы и справочные таблицы открыты, если открыт хотя бы один раздел; закрыты все разделы — закрыты и формулы */
  /* администратор может открыть формулы отдельно (раздел F в «Доступе к материалам») или закрыть их блокировкой F */
  function formOpen() { if (!ME) return false; if (isStaff()) return true; if (!starter() || secLocked('F')) return false; return ['A', 'B', 'C', 'D'].some(paidSec) || (ME.chem_access || []).indexOf('F') >= 0 || accHas('F'); }
  /* стартовый доступ (бесплатные темы, педагогическая химия) — каждому, кто зарегистрировался и вошёл; группа и одобрение не нужны */
  function starter() { return !!ME; }
  /* раздел временно закрыт администратором для группы ученика (результаты при этом сохраняются) */
  function LOCKNOTE() { var on = ['A', 'B', 'C', 'D', 'E'].some(secLocked); return on ? '<div class="notice info" style="margin:8px 0 0">🛠 ' + __('Раздел временно закрыт на обновление. Ваши результаты сохранены — всё вернётся, когда раздел откроют.') + '</div>' : ''; }
  function secLocked(s) { return !!ME && ME.role === 'student' && !!ME.acc && (ME.acc.locks || []).some(function (l) { return (l.secs || []).indexOf(s) >= 0 && (!l.until || dayStr() <= String(l.until).slice(0, 10)); }); }
  /* оплаты (billing.sql): менеджер, одобрение ученика, подписки на 30 дней и пробный доступ группы */
  function isMgr() { return !!ME && ME.role === 'manager'; }
  function canBill() { return !!ME && (ME.role === 'admin' || ME.role === 'manager'); }
  function isApproved(p) { p = p || ME; return !p || p.role !== 'student' || p.approved_at !== null; }
  function dayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tms(x) { var t = new Date(x).getTime(); return isNaN(t) ? 0 : t; }
  function accHas(s, acc) {
    var a = acc || (ME && ME.acc); if (!a) return false; var now = Date.now();
    if ((a.subs || []).some(function (x) { return x.sec === s && tms(x.until) > now && (!x.starts_at || tms(x.starts_at) <= now); })) return true;
    return !!(a.trial && (a.trial.secs || []).indexOf(s) >= 0 && dayStr() <= String(a.trial.until).slice(0, 10));
  }
  /* без доступа открыты первые темы: общая химия — 1–5, неорганика — 1–4, органика — 1–3 (если раздел не закрыт администратором) */
  var FREE_C = 4, FREE_B = 3;
  function topicOpen(tid) { if (isCT(tid)) { var sc = secOf(tid); return hasSec(sc) || (starter() && tid - secBase(tid) <= (sc === 'C' ? FREE_C : FREE_B) && !secLocked(sc)); } return isHT(tid) || (starter() && tid <= FREE_TOPICS && !secLocked('A')) || hasSec('A'); }
  function lockChip() { return '<span class="chip lockc">🔒 ' + __('доступ закрыт') + '</span>'; }
  function inHist() { return location.hash.indexOf('#/h') === 0; }
  function isHT(tid) { return tid >= 600; }               /* id теста по истории = класс*100 + номер темы */
  function isCT(tid) { return tid > 200 && tid < 400; }   /* разделы C (неорганика, id = 200 + n) и B (органика, id = 300 + n) — темы одного устройства */
  function secOf(tid) { return tid > 300 ? 'B' : 'C'; }
  function secBase(tid) { return tid > 300 ? 300 : 200; }
  function isET(tid) { return tid > 400 && tid < 500; }   /* раздел E: статья n академической химии = 400 + n */
  function isAT(tid) { return !isHT(tid) && !isCT(tid) && !isET(tid); }
  function hTid(g, n) { return g * 100 + n; }
  function hOf(tid) { return { g: Math.floor(tid / 100), n: tid % 100 }; }
  function tNum(tid) { return isET(tid) ? tid - 400 : isCT(tid) ? (tid - secBase(tid)) : isHT(tid) ? tid % 100 : (window.topicNum ? topicNum(tid) : tid); }
  function isCombo(tid) { var t = isAT(tid) && T.filter(function (x) { return x.id === tid; })[0]; return !!(t && t.combo); }
  function readable() { return T.filter(function (t) { return !t.combo; }); }
  function tUrl(tid, kind) { if (isCT(tid)) return '#/' + secOf(tid).toLowerCase() + '/t/' + (tid - secBase(tid)) + (kind ? '/' + kind : ''); if (!isHT(tid)) return '#/topic/' + tid + (kind ? '/' + kind : ''); var o = hOf(tid); return '#/h/' + o.g + '/t/' + o.n + (kind ? '/' + kind : ''); }
  function resUrl(id, tid) { return (isHT(tid) ? '#/h/result/' : '#/result/') + id; }
  function wasRead(uid, tid) { return D.reads.some(function (r) { return r.user_id === uid && r.topic_id === tid && r.read_at; }); }
  var HMIN = 100, RUNRE = /#\/(topic\/\d+|h\/\d+\/t\/\d+|c\/t\/\d+)\/run/;
  function canStudy(p) { return p && (p.role === 'admin' || p.role === 'teacher' || p.role === 'student'); }
  function pct(a, b) { return b ? a / b * 100 : 0; }   /* без округления: показывается через TS.fmtPct (правило ,5) */

  function prog(uid) {
    var rs = D.reads.filter(function (r) { return r.user_id === uid && isAT(r.topic_id); });
    var res = D.results.filter(function (r) { return r.user_id === uid && isAT(r.topic_id); }).sort(function (a, b) { return b.created_at < a.created_at ? -1 : 1; });
    var read = rs.filter(function (r) { return r.read_at && !isCombo(r.topic_id); }).map(function (r) { return r.topic_id; });
    var best = {}, att = {};
    res.forEach(function (r) {
      att[r.topic_id] = (att[r.topic_id] || 0) + 1;
      if (!best[r.topic_id] || pct(r.score, r.total) > pct(best[r.topic_id].score, best[r.topic_id].total)) best[r.topic_id] = r;
    });
    var tested = Object.keys(best).length, sum = 0;
    Object.keys(best).forEach(function (k) { sum += pct(best[k].score, best[k].total); });
    return { rs: rs, read: read, res: res, best: best, att: att, tested: tested, avg: tested ? sum / tested : 0, last: res[0] || null,
      perfect: Object.keys(best).some(function (k) { return best[k].score === best[k].total; }),
      done: readable().every(function (t) { return read.indexOf(t.id) >= 0; }) && tested >= N };
  }

  /* ---------- общая оболочка ---------- */
  function ribbon() { return ''; }
  function authShell(inner, opt) {
    opt = opt || {};
    return '<div class="mol-bg">' + C.molBg() + '</div><div class="auth-wrap"><header class="auth-head"><a class="logo" href="#/">' + C.logoMark(40) + __('<span class="wordmark">Химия</span></a>') +
      (opt.noLogin ? '<span></span>' : __('<a class="link" href="#/role">← Выбрать роль</a>')) + '</header><main class="auth-main">' + inner + '</main></div>' + ribbon();
  }
  /* «Раскрытие» — длинный список строк: видны первые 3, 4-я наполовину, остальные по кнопке со стрелкой; состояние запоминается */
  var clipOpen = {};
  function clipList(key, rows) {
    if (rows.length <= 4) return rows.join('');
    var open = !!clipOpen[key];
    return '<div class="cliplist' + (open ? '' : ' clip') + '" data-k="' + key + '">' + rows.join('') + '</div>' +
      '<button type="button" class="morebtn cliptog" data-act="clipTog" data-k="' + key + '" data-n="' + rows.length + '" aria-expanded="' + open + '">' + clipLbl(open, rows.length) + '</button>';
  }
  function clipLbl(open, n) { return open ? __('Свернуть') + ' ▴' : __('Показать всех') + ' (' + n + ') ▾'; }
  function adminProfCnt() { return D.changes.filter(function (c) { return c.status === 'pending'; }).length + D.feedback.filter(function (f) { return f.status === 'new' && f.user_id !== ME.id; }).length; }
  function nvl(h, label, cur, cnt) { return '<a class="nv' + (cur === h ? ' on' : '') + '" href="' + h + '">' + label + (cnt ? '<span class="cnt">' + cnt + '</span>' : '') + '</a>'; }
  function langTop() { return '<div class="langtop" role="group" aria-label="Language">' + [['uz', 'UZ'], ['ru', 'RU']].map(function (x) { return '<button type="button" data-lang="' + x[0] + '"' + (x[0] === I18N.lang ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
  var navSum = 0;
  function shell(cur, main, banner) {
    if (/^#\/admin\/(music|changes|inbox|settings)$/.test(cur)) cur = '#/profile';  /* эти страницы открываются из профиля */
    var mh = /^#\/([bc])(\/|$)/.exec(location.hash), sk = mh ? mh[1] : secChosen() === 'C' ? 'c' : secChosen() === 'B' ? 'b' : '', tpH = sk ? '#/' + sk : '#/topics', tsH = sk ? '#/' + sk + '/tests' : '#/tests';
    var nav = '', r = ME.role, pend = D.links.filter(function (l) { return l.status === 'pending'; }).length;
    var waitSt = r === 'student' && !isApproved();
    if (r === 'student') { nav = nvl('#/sections', __('Разделы'), cur) + nvl('#/', __('Главная'), cur); if (canStudy(ME)) nav += nvl(tpH, __('Темы'), cur) + nvl('#/formulas', __('Формулы'), cur) + nvl(tsH, __('Тесты'), cur); }
    else if (r === 'parent') nav = nvl('#/', __('Главная'), cur);
    else if (r === 'manager') nav = '<div class="nav-h">' + __('Менеджер') + '</div>' + nvl('#/admin/billing', __('Группы и оплаты'), cur) + nvl('#/admin', __('Новые ученики'), cur, D.profiles.filter(function (p) { return p.role === 'student' && !isApproved(p); }).length) + nvl('#/admin/parents', __('Родители'), cur);
    else {
      nav = __('<div class="nav-h">Группы</div>') + nvl('#/admin', __('Ученики'), cur) + nvl('#/admin/parents', __('Родители'), cur, pend);
      /* музыка, запросы на изменение, сообщения и настройки тестов — в профиле администратора */
      if (r === 'admin') nav += nvl('#/admin/groups', __('Группы'), cur) + nvl('#/admin/teachers', __('Учителя'), cur) + nvl('#/admin/access', __('Доступ к материалам'), cur) + nvl('#/admin/billing', __('Группы и оплаты'), cur, cashPending().length);
      nav += __('<div class="nav-h">Материалы</div>') + nvl('#/sections', __('Разделы'), cur) + nvl(tpH, __('Темы'), cur) + (sk ? nvl(tsH, __('Тесты'), cur) : '') + nvl('#/formulas', __('Формулы'), cur);
    }
    if (r !== 'parent' && r !== 'manager' && (r !== 'student' || ME.group_id) && !waitSt) nav += nvl('#/group', __('Группа'), cur);
    var lockedSt = (r === 'student' && !ME.group_id) || r === 'manager' || waitSt;
    if (!lockedSt && (r !== 'parent' || D.exams.length)) nav += nvl('#/exams', __('Экзамены'), cur) + nvl('#/journal', __('Журнал'), cur);
    nav += (lockedSt ? '' : '<a class="nv' + (cur === '#/messages' ? ' on' : '') + __('" href="#/messages">Сообщения<span class="cnt" id="dmbadge" style="display:none"></span></a>') + nvl('#/calendar', __('Календарь'), cur)) + nvl('#/profile', __('Профиль'), cur, r === 'admin' ? adminProfCnt() : 0) + nvl('#/info', __('Информация'), cur);
    var role = { student: __('Ученик'), parent: __('Родитель'), teacher: __('Учитель'), admin: __('Администратор'), manager: __('Менеджер') }[r];
    var back = !isHome() ? '<button type="button" class="backbtn" data-act="back" aria-label="' + __('Назад') + '">' + BACK_IC + '<span>' + __('Назад') + '</span></button>' : '';
    /* у учителя, администратора и тех, кому открыта история, логотип открывает выбор предмета (Химия / История) */
    var logoSide = canHist() ? subjBtn(C.logoMark(40), __('Химия')) : '<a class="site-logo" href="' + homeHash() + '">' + C.logoMark(40) + __('<span><b>Химия</b><small>Cheminy</small></span></a>');
    var logoTop = canHist() ? subjBtnTop(C.logoMark(32), __('Химия')) : '<a class="mb-logo" href="' + homeHash() + '">' + C.logoMark(32) + '<b>' + __('Химия') + '</b></a>';
    /* телефон и планшет: верхняя панель (назад, логотип, языки, меню); разделы открываются кнопкой меню */
    /* красные счётчики меню (запросы, оплаты, сообщения…) складываются на кнопке меню, чтобы их было видно и при закрытом меню */
    navSum = 0; nav.replace(/<span class="cnt">(\d+)<\/span>/g, function (m, n) { navSum += +n; return m; });
    var topnav = true;  /* у всех ролей: верхняя панель, меню разделов открывается кнопкой */
    var meTop = topnav ? '<a class="mb-me" href="#/profile" title="' + __('Профиль') + '">' + AVATARS.img(ME, 34) + '<span class="who"><b>' + esc(shortNm(ME)) + '</b><span>' + role + '</span></span></a>' : '';
    var mbar = '<header class="mbar">' + back + logoTop + meTop + langTop() +
      '<button type="button" class="mb-menu" data-act="menu" aria-label="' + __('Меню') + '" aria-expanded="false">' + MENU_IC + '<span class="cnt" id="menubadge"' + (navSum ? '' : ' style="display:none"') + '>' + (navSum || '') + '</span></button></header>';
    return '<div class="shell' + (topnav ? ' topnav' : '') + '">' + mbar + '<div class="scrim" data-act="menuClose"></div><aside class="side" id="sidenav"><div class="side-top">' + logoSide +
      '<button type="button" class="side-x" data-act="menuClose" aria-label="' + __('Закрыть') + '">×</button></div>' +
      '<nav class="nav">' + nav + '</nav><div class="side-foot">' + cdHtml() + __('<a class="me" href="#/profile" title="Профиль">') + AVATARS.img(ME, 40) + '<span class="who"><b>' + esc(shortNm(ME)) + '</b><span>' + role + '</span></span></a>' + langTop() + '</div></aside>' +
      '<main class="main">' + (back ? '<div class="backrow">' + back + '</div>' : '') + (banner || '') + main + '</main></div>' + ribbon();
  }
  var BACK_IC = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var MENU_IC = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

  /* ---------- кнопка «Назад» ---------- */
  var navStack = [];
  function curHash() { return location.hash && location.hash !== '#' ? location.hash : '#/'; }
  function homeHash() { return isMgr() ? '#/admin/billing' : isStaff() ? '#/admin' : '#/'; }
  function isHome(h) { h = h || curHash(); return h === '#/' || (isStaff() && /^#\/admin\/?$/.test(h)) || (isMgr() && /^#\/admin\/billing$/.test(h)); }
  function trackNav() {
    var h = curHash();
    if (navStack[navStack.length - 1] === h) return;
    if (navStack.length > 1 && navStack[navStack.length - 2] === h) { navStack.pop(); return; }
    navStack.push(h); if (navStack.length > 60) navStack.shift();
  }
  /* куда вести, если до этой страницы на сайте ничего не открывали (например, зашли по ссылке) */
  function parentHash(h) {
    var p = h.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'topic') return p[2] ? '#/topic/' + p[1] : '#/topics';
    if (p[0] === 'result') return ME.role === 'student' ? '#/tests' : homeHash();
    if (p[0] === 'exam') return '#/exams';
    if (p[0] === 'messages' && p[1]) return '#/messages';
    if (p[0] === 'view') return p[1] === 'parent' ? '#/admin/parents' : isMgr() ? '#/admin/billing' : '#/admin';
    if (p[0] === 'admin' && p[1]) return '#/admin';
    if (p[0] === 'profile' && p[1]) return '#/profile';
    if (p[0] === 'child') return '#/';
    if (p[0] === 'h') return p[2] ? '#/h/' + p[1] : '#/h';
    if (p[0] === 'c' || p[0] === 'b') return p[1] === 't' && p[3] ? '#/' + p[0] + '/t/' + p[2] : p[1] ? '#/' + p[0] : '#/sections';
    return homeHash();
  }
  function goBack() {
    menuClose();
    if (navStack.length > 1) history.back();
    else { var to = parentHash(curHash()); navStack = [to]; location.replace(to); }
  }
  function menuOpen() { document.body.classList.add('menu-open'); var b = document.querySelector('.mb-menu'); if (b) b.setAttribute('aria-expanded', 'true'); }
  function menuClose() { document.body.classList.remove('menu-open'); var b = document.querySelector('.mb-menu'); if (b) b.setAttribute('aria-expanded', 'false'); }
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M2 2l20 20"/></svg>';
  function eyes() {
    $app.querySelectorAll('input[type=password]').forEach(function (i) {
      if (i.parentNode.classList && i.parentNode.classList.contains('pw')) return;
      var w = document.createElement('span'); w.className = 'pw'; i.parentNode.insertBefore(w, i); w.appendChild(i);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pweye'; b.setAttribute('aria-label', __('Показать пароль')); b.title = __('Показать пароль'); b.innerHTML = EYE;
      b.addEventListener('click', function () { var show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE; var t = show ? __('Скрыть пароль') : __('Показать пароль'); b.setAttribute('aria-label', t); b.title = t; i.focus(); });
      w.appendChild(b);
    });
  }
  var keepScroll = false;
  /* единицы и обозначения, оставшиеся по-русски внутри формул и чисел (г, мл, кПа, Э, ₚᵣ…): для uz/en меняем в текстовых узлах */
  var ULOC = { 'г': ['g', 'g'], 'кг': ['kg', 'kg'], 'мг': ['mg', 'mg'], 'мкг': ['mkg', 'µg'], 'т': ['t', 't'], 'моль': ['mol', 'mol'], 'ммоль': ['mmol', 'mmol'], 'кмоль': ['kmol', 'kmol'], 'Ммоль': ['Mmol', 'Mmol'], 'л': ['l', 'L'], 'мл': ['ml', 'mL'], 'дм': ['dm', 'dm'], 'см': ['sm', 'cm'], 'мм': ['mm', 'mm'], 'м': ['m', 'm'], 'км': ['km', 'km'], 'га': ['ga', 'ha'], 'кДж': ['kJ', 'kJ'], 'Дж': ['J', 'J'], 'кПа': ['kPa', 'kPa'], 'Па': ['Pa', 'Pa'], 'МПа': ['MPa', 'MPa'], 'ГПа': ['GPa', 'GPa'], 'атм': ['atm', 'atm'], 'Кл': ['Kl', 'C'], 'нм': ['nm', 'nm'], 'пм': ['pm', 'pm'], 'мин': ['min', 'min'], 'ч': ['soat', 'h'], 'сут': ['sutka', 'days'], 'М': ['M', 'M'], 'н': ['n', 'N'], 'Э': ['E', 'E'], 'э': ['ekv', 'eq'], 'э1': ['ekv1', 'eq1'], 'э2': ['ekv2', 'eq2'], 'н1': ['n1', 'N1'], 'н2': ['n2', 'N2'], 'ЭО': ['EM', 'EN'], 'пр': ['toʻgʻ', 'fwd'], 'обр': ['tes', 'rev'], 'равн': ['muv', 'eq'], 'исх': ['boshl', 'init'], 'прореаг': ['reaks', 'react'], 'практ': ['amal', 'act'], 'теор': ['naz', 'theor'], 'ср': ['oʻrt', 'avg'], 'возд': ['havo', 'air'], 'пл': ['suyuq', 'm'], 'кип': ['qayn', 'b'], 'тв': ['q', 's'], 'ж': ['s', 'l'], 'р-ра': ['eritma', 'soln'], 'р-р': ['eritma', 'soln'], 'в-ва': ['modda', 'subst'], 'ПДК': ['REK', 'MPC'], 'Д': ['D', 'D'], 'д': ['d', 'd'], 'А': ['A', 'A'], 'прим': ['aral', 'imp'], 'чист': ['toza', 'pure'], 'техн': ['texn', 'tech'], 'р-ля': ['erituvchi', 'solv'], 'а.е.м.': ['m.a.b.', 'amu'] };
  var ULOC_RE = /а\.е\.м\.|р-ра|р-ля|р-р|в-ва|[А-Яа-яЁё]+\d?/g;
  function uLocText(t) {
    var i = I18N.lang === 'en' ? 1 : 0;
    /* в тексте остались настоящие русские слова (имена, сообщения пользователей) — не трогаем */
    if ((t.match(/[А-Яа-яЁё]{3,}/g) || []).some(function (w) { return !ULOC[w]; })) return t;
    return t.replace(ULOC_RE, function (w, at, all) {
      var prev = all.charAt(at - 1), next = all.charAt(at + w.length);
      if (/[А-Яа-яЁё]/.test(prev) || /[А-Яа-яЁё]/.test(next)) return w;
      if (w === 'с') return (/[\d·\/]\s?$/.test(all.slice(Math.max(0, at - 2), at)) || /^[⁻¹²³]/.test(all.slice(at + 1)) || all.trim() === 'с') ? 's' : w;
      var v = ULOC[w]; return v ? v[i] : w;
    });
  }
  function uLocOn() { return window.I18N && I18N.lang !== 'ru' && !/^#\/h(\/|$)/.test(location.hash); }
  function uLocDom(root) {
    if (!root || !uLocOn()) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, a = [];
    while ((n = w.nextNode())) if (/[А-Яа-яЁё]/.test(n.nodeValue) && !(n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))) a.push(n);
    a.forEach(function (x) { var v = x.nodeValue, k = v.trim(), t = v; if (k && /[А-Яа-яЁё]/.test(k)) { var tr = __(k); if (tr !== k && !/</.test(tr)) t = v.replace(k, tr); } t = uLocText(t); if (t !== v) x.nodeValue = t; });
  }
  function uLoc(h) { return h; }
  function paint(h) { document.body.classList.remove('menu-open', 'test-mode'); $app.innerHTML = h; uLocDom($app); eyes(); if (!keepScroll) window.scrollTo(0, 0); }

  /* ---------- вход и регистрация ---------- */
  var splashOn = false;
  function pageSplash() {
    splashOn = true;
    paint('<div class="mol-bg">' + C.molBg() + '</div><div class="splash" data-act="splashGo">' + C.logo('big', 210) + __('<div class="hint">нажмите, чтобы продолжить</div></div>'));
    clearTimeout(pageSplash.t); pageSplash.t = setTimeout(function () { if (document.querySelector('.splash')) splashGo(); }, 2200);
  }
  function splashGo() { clearTimeout(pageSplash.t); splashOn = false; route(); }

  function pageRole() {
    paint(authShell(__('<span class="label">Добро пожаловать</span><h1>Кто вы на сайте?</h1><p class="muted sub">Выберите, кем вы являетесь, чтобы продолжить.</p>') +
      '<div class="rolecards"><a class="rolecard" href="#/auth/student"><span class="ic">' + C.icons.cap + __('</span><h3>Я ученик</h3><p>Хочу учиться, проходить тесты и отслеживать свой прогресс.</p><span class="go">') + C.icons.arrow + '</span></a>' +
      '<a class="rolecard" href="#/auth/parent"><span class="ic">' + C.icons.people + __('</span><h3>Я родитель</h3><p>Хочу отслеживать успехи ребёнка.</p><span class="go">') + C.icons.arrow + '</span></a></div>', { noLogin: true }));
  }
  function inAppNote() {
    return API.inApp && API.inApp() ? '<div class="notice warn small" style="margin:0 0 12px">' + __('Сайт открыт внутри приложения. Чтобы не входить каждый раз заново, откройте его в Chrome: меню ⋮ → «Открыть в браузере».') + '</div>' : '';
  }
  function authTabs(role, tab) {
    return '<div class="authtabs"><a class="' + (tab === 'login' ? 'on' : '') + '" href="#/auth/' + role + __('">Войти</a><a class="') + (tab === 'register' ? 'on' : '') + '" href="#/auth/' + role + __('/register">Зарегистрироваться</a></div>');
  }
  function pageAuth(role, tab) {
    var par = role === 'parent', h = '<div class="card authcard"><span class="label">' + (par ? __('Я родитель') : __('Я ученик')) + '</span>' + authTabs(role, tab) + inAppNote() + '<div id="msg"></div>';
    if (tab === 'login') {
      h += __('<h2>С возвращением</h2><form data-form="login"><label class="field"><span>Почта</span><input type="email" name="email" required autocomplete="email" inputmode="email"></label>') +
        __('<label class="field"><span>Пароль</span><input type="password" name="password" required autocomplete="current-password"></label>') +
        __('<button class="btn block" type="submit">Войти</button></form>') +
        __('<p class="small center" style="margin:16px 0 0"><a href="#/forgot">Забыли пароль?</a></p>') + (par ? '' : __('<p class="small center muted" style="margin:10px 0 0">Учителя и администратор входят здесь же, с почтой, которую им указал администратор.</p>'));
    } else {
      h += '<h2>' + (par ? __('Здравствуйте! Создайте аккаунт родителя') : __('Здравствуйте! Создайте аккаунт ученика')) + '</h2>' +
        '<form data-form="register" data-role="' + role + __('" autocomplete="on"><div class="row"><label class="field"><span>Имя</span><input name="first" required maxlength="60" autocomplete="given-name"></label><label class="field"><span>Фамилия</span><input name="last" required maxlength="60" autocomplete="family-name"></label></div>') +
        __('<label class="field"><span>Почта</span><input type="email" name="email" required autocomplete="email" inputmode="email"></label>') +
        __('<label class="field"><span>Пароль (минимум 8 символов)</span><input type="password" name="password" required minlength="8" autocomplete="new-password"></label>') +
        (par ? __('<label class="field"><span>Код ребёнка</span><input name="code" required maxlength="12" placeholder="Например, K7M2QX" style="text-transform:uppercase" autocomplete="off"><small class="muted">Код есть в кабинете ученика. Доступ откроется, когда администратор или учитель его подтвердит.</small></label>') : '') +
        __('<button class="btn block" type="submit">Зарегистрироваться</button></form>');
    }
    paint(authShell(h + '</div>'));
  }
  function pageForgot() {
    paint(authShell(__('<div class="card authcard"><span class="label">Пароль</span><h2>Восстановление</h2><p class="muted small">Укажите почту, мы отправим ссылку для нового пароля.</p><div id="msg"></div>') +
      __('<form data-form="forgot"><label class="field"><span>Почта</span><input type="email" name="email" required></label><button class="btn block" type="submit">Отправить ссылку</button></form>') +
      __('<p class="small center" style="margin:16px 0 0"><a href="#/auth/student">← Назад ко входу</a></p></div>')));
  }
  function pageNewPass() {
    paint(authShell(__('<div class="card authcard"><span class="label">Пароль</span><h2>Новый пароль</h2><div id="msg"></div><form data-form="newpass"><label class="field"><span>Новый пароль (минимум 8 символов)</span><input type="password" name="password" required minlength="8" autocomplete="new-password"></label><button class="btn block" type="submit">Сохранить</button></form></div>'), { noLogin: true }));
  }
  function pageConfirm(email) {
    paint(authShell(__('<div class="card authcard center"><span class="label">Почти готово</span><h2>Проверьте почту</h2><p class="muted">Мы отправили письмо на <b>') + esc(email) + __('</b>. Откройте его и нажмите на ссылку, чтобы подтвердить аккаунт. Если письма нет, загляните в «Спам».</p><a class="btn block" href="#/login">Перейти ко входу</a></div>')));
  }
  function pageDemo() {
    var items = [['adm', __('Администратор'), __('Хумоюн: все группы, ученики, родители, учителя')], ['tch', __('Учитель'), __('Видит только открытую ему группу 105')], ['s1', __('Ученик в группе'), __('Айдана К.: темы, тесты, достижения')],
      ['mgr', __('Менеджер'), __('Малика Ю.: ученики, оплаты, активность')], ['s6', __('Ученик ждёт одобрения'), __('Шахзода А.: зарегистрировалась, ждёт администратора')],
      ['s4', __('Ученик ждёт группу'), __('Дилноза Р.: видит только общий раздел')], ['p1', __('Родитель подтверждён'), __('Гульнара К.: видит успехи Айданы')], ['p2', __('Родитель ждёт подтверждения'), __('Бахтиёр К.: экран ожидания')]];
    paint(authShell(__('<span class="label">Временная страница</span><h1>Проверка ролей</h1><p class="muted sub">Эта страница не показывается пользователям и исчезнет, когда будет подключён Supabase. Здесь можно открыть сайт глазами любой роли.</p><div class="rolecards" style="max-width:820px;text-align:left">') +
      items.map(function (i) { return '<a class="rolecard" style="align-items:flex-start" href="#/roles-check" data-act="demoLogin" data-id="' + i[0] + '"><h3 style="font-size:20px">' + i[1] + '</h3><p style="margin:2px 0 0">' + i[2] + '</p></a>'; }).join('') + '</div>', { noLogin: false }));
  }

  /* ---------- кабинет ученика ---------- */
  function badge(on, ic, t, d) { return '<div class="badge' + (on ? ' on' : '') + '"><span class="m">' + ic + '</span><div><b>' + t + '</b><span>' + d + '</span></div></div>'; }
  function topicCard(t, pr, link) {
    var lk = link && !topicOpen(t.id);
    var b = pr.best[t.id], inner = (t.combo ? __('<span class="num">РАЗДЕЛ ') : __('<span class="num">ТЕМА ')) + t.num + '</span><h3>' + t.title + '</h3><p>' + t.subtitle + '</p><div class="chips">' +
      (lk ? lockChip() : t.combo ? '<span class="chip brand">' + __('только тест') + '</span>' : (pr.read.indexOf(t.id) >= 0 ? __('<span class="chip ok">прочитано</span>') : __('<span class="chip">не прочитано</span>'))) +
      (lk ? '' : b ? '<span class="chip ' + 'pc-' + TS.band(pct(b.score, b.total)) + __('">тест ') + TS.fmtPct(pct(b.score, b.total)) + '</span>' : __('<span class="chip">теста нет</span>')) + '</div>';
    var href = '#/topic/' + t.id + (t.combo ? '/test' : '');
    return link ? '<a class="tcard' + (t.combo ? ' combo' : '') + (lk ? ' locked' : '') + '" href="' + href + '">' + inner + '</a>' : '<div class="tcard' + (t.combo ? ' combo' : '') + '">' + inner + '</div>';
  }
  function topicCards(pr, link) {
    return '<div class="tgrid">' + T.map(function (t) { return topicCard(t, pr, link); }).join('') + '</div>';
  }
  /* в кабинете ученика видны первые 4 темы (2×2 на компьютере, столбиком на телефоне); остальные открывает стрелка внизу */
  var dashAll = false;
  function topicCardsShort(sid, pr, link) {
    if (T.length <= 4) return topicCards(pr, link);
    return '<div class="tgrid' + (dashAll ? '' : ' clip') + '" id="dashtopics">' + T.map(function (t) { return topicCard(t, pr, link); }).join('') + '</div>' +
      '<div class="moretopics"><button type="button" class="morebtn" data-act="dashAll" aria-expanded="' + (dashAll ? 'true' : 'false') + '"><span>' + (dashAll ? __('Свернуть') : __('Все темы') + ' (' + T.length + ')') + '</span><i aria-hidden="true">' + (dashAll ? '▴' : '▾') + '</i></button></div>';
  }
  function studentDash(sid, viewing) {
    var s = pById(sid), pr = prog(sid), RN = readable().length, rdN = readable().filter(function (t) { return pr.read.indexOf(t.id) >= 0; }).length, total = RN + N, doneN = rdN + pr.tested, link = !viewing;
    var next = null;
    for (var i = 0; i < N && !next; i++) { var t = T[i]; if (!topicOpen(t.id)) continue; if (!t.combo && pr.read.indexOf(t.id) < 0) next = { href: '#/topic/' + t.id, text: __('Прочитайте тему ') + t.num + ': ' + t.title }; else if (!pr.best[t.id]) next = { href: '#/topic/' + t.id + '/test', text: __('Пройдите тест по теме ') + t.id }; }
    var h = '';
    if (pr.done) h += '<div class="celebrate">' + C.icons.trophy + ' ' + (viewing ? esc(shortNm(s)) + __(' прошёл') : __('Вы прошли')) + __(' все темы и тесты. Отличная работа!</div>');
    h += '<section class="hero"><span class="label">' + (viewing ? __('Кабинет ученика') : __('Личный кабинет')) + '</span><h1>' + (viewing ? esc(nm(s)) : __('Здравствуйте, ') + esc(s.first_name || __('друг')) + '!') + '</h1><p>' +
      (viewing ? __('Группа ') + esc(gName(s.group_id) || '—') + '.' : __('Группа ') + esc(gName(s.group_id) || '—') + '.') + __(' Выполнено ') + doneN + __(' из ') + total + __(' шагов (чтение темы и тест считаются отдельно).</p><div class="bar"><i style="width:') + pct(doneN, total) + '%"></i></div>' +
      (next && !viewing ? '<p style="margin:18px 0 0"><a class="btn" style="background:#fff;color:#075e51" href="' + next.href + __('">Продолжить ') + C.icons.arrow + '</a></p>' : '') + '</section>';
    h += '<div class="stats"><div class="stat"><div class="n">' + rdN + __(' <small>из ') + RN + __('</small></div><div class="t">Тем прочитано</div></div><div class="stat"><div class="n">') + pr.tested + __(' <small>из ') + N + __('</small></div><div class="t">Тестов пройдено</div></div>') +
      '<div class="stat"><div class="n">' + (pr.tested ? TS.pctNum(pr.avg) + '<small>%</small>' : '—') + __('</div><div class="t">Средний результат</div></div><div class="stat"><div class="n" style="font-size:24px;padding-top:8px">') + C.ago(s.last_seen).text + __('</div><div class="t">Последний вход</div></div></div>');
    h += __('<div class="cols"><div><div class="sec-h"><h2>Мои темы</h2>') + (link ? __('<a class="link" href="#/topics">Все темы</a>') : '') + '</div>' + topicCardsShort(sid, pr, link) +
      __('<div class="sec-h"><h2>Достижения</h2></div><div class="ach">') +
      badge(pr.read.length >= 1, C.icons.book, __('Первый шаг'), __('прочитана первая тема')) +
      badge(pr.tested >= 1, C.icons.flask, __('Первый тест'), __('пройден хотя бы один тест')) +
      badge(pr.perfect, C.icons.star, __('Без ошибок'), __('тест на максимум')) +
      badge(rdN >= RN, C.icons.check, __('Все темы'), __('прочитаны все ') + RN) +
      badge(pr.tested >= N, C.icons.trophy, __('Все тесты'), __('пройдены все ') + N) + '</div></div>';
    h += '<aside>';
    if (!viewing) h += __('<div class="card"><h3>Что дальше</h3><div class="todo" style="margin-top:12px"><span class="dot">') + C.icons.arrow + '</span><div>' + (next ? '<a href="' + next.href + '">' + esc(next.text) + '</a>' : __('Всё выполнено. Можно перечитать темы и улучшить результаты тестов.')) + '</div></div></div>';
    if (s.parent_code) h += __('<div class="card"><h3>Код для родителя</h3><p class="muted small" style="margin:6px 0 0">Покажите этот код родителям при регистрации. Доступ откроется после подтверждения администратором или учителем.</p><div class="code">') + esc(s.parent_code) + '</div></div>';
    h += '</aside></div>';
    return h;
  }
  /* Профиль: каждый раздел — отдельная карточка, раскрывается на месте по нажатию. Открытые помним, чтобы после сохранения они не закрывались. */
  /* ---------- тема: светлая, тёмная или как на устройстве (хранится на этом устройстве) ---------- */
  var THEME = (function () {
    var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
    function get() { try { return localStorage.getItem('cheminy_theme') || 'auto'; } catch (e) { return 'auto'; } }
    function apply() {
      var t = get(), dark = t === 'dark' || (t === 'auto' && !!(mq && mq.matches));
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }
    if (mq) { var on = function () { if (get() === 'auto') apply(); }; if (mq.addEventListener) mq.addEventListener('change', on); else if (mq.addListener) mq.addListener(on); }
    apply();
    return { get: get, apply: apply, set: function (v) { try { localStorage.setItem('cheminy_theme', v); } catch (e) {} apply(); } };
  })();
  var THEME_IC = {
    light: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 6.5a5.5 5.5 0 000 11z" fill="currentColor"/></svg>'
  };
  function themeName(v) { return { light: __('Светлая'), dark: __('Тёмная'), auto: __('Как на устройстве') }[v]; }
  function themeInner() {
    var cur = THEME.get();
    return '<div class="thpick" role="radiogroup" aria-label="' + __('Тема оформления') + '">' + ['light', 'dark', 'auto'].map(function (v) {
      return '<button type="button" class="thopt' + (v === cur ? ' on' : '') + '" role="radio" aria-checked="' + (v === cur) + '" data-act="setTheme" data-v="' + v + '">' + THEME_IC[v] + '<span>' + themeName(v) + '</span></button>';
    }).join('') + '</div><p class="muted small" style="margin:10px 0 0">' + __('«Как на устройстве» — тема меняется вместе с настройкой телефона или компьютера. Выбор сохраняется на этом устройстве.') + '</p>';
  }
  var profOpen = {};
  function pageProfile(focus) {
    var inData = ['phone', 'tg', 'pass', 'online'].indexOf(focus) >= 0;  /* эти части теперь внутри «Мои данные» */
    if (focus) profOpen[inData ? 'data' : focus] = true;
    var role = { student: __('Ученик'), parent: __('Родитель'), teacher: __('Учитель'), admin: __('Администратор'), manager: __('Менеджер') }[ME.role], cur = AVATARS.get(ME).id, groups = {}, order = [];
    var avs = AVATARS.forRole(ME.role), curAv = avs.filter(function (x) { return x.id === cur; })[0];
    var h = '<section class="prof-head">' + AVATARS.img(ME, 72) + '<div class="ph-main"><h1>' + esc(nm(ME)) + '</h1><p class="muted">' + role + ' · ' + esc(ME.email) + '</p></div></section>';
    var avInner = '<div class="avpick" role="group" aria-label="' + __('Аватар') + '">' + avs.map(function (x) {
      return '<button class="avopt' + (x.id === cur ? ' on' : '') + '" data-act="setAvatar" data-id="' + x.id + '" aria-pressed="' + (x.id === cur) + '">' + AVATARS.img({ avatar: x.id }, 40) + '<span>' + esc(x.label) + '</span></button>';
    }).join('') + '</div>';
    var chs = D.changes.filter(function (c) { return c.user_id === ME.id; }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }), pend = chs.filter(function (c) { return c.status === 'pending'; })[0], appr = chs.filter(function (c) { return c.status === 'approved'; })[0], lastc = chs.filter(function (c) { return c.status !== 'rejected'; })[0];
    var nextOk = lastc ? new Date(new Date(lastc.created_at).getTime() + 3 * 864e5) : null, wait = nextOk && nextOk.getTime() > Date.now();
    var dataCard = __('<div class="card" style="margin-top:18px"><h3>Мои данные</h3><div id="msg9" style="margin-top:8px"></div>') +
      __('<div class="listrow"><span class="muted">Имя</span><b>') + esc(ME.first_name || '') + __('</b></div><div class="listrow"><span class="muted">Фамилия</span><b>') + esc(ME.last_name || '') + __('</b></div><div class="listrow"><span class="muted">Почта</span><b>') + esc(ME.email) + '</b></div>' +
      (pend ? __('<div class="notice info" style="margin-top:12px">Запрос на изменение отправлен администратору: ') + esc(pend.new_first + ' ' + pend.new_last + ', ' + pend.new_email) + __('. Ждём решения.</div>') :
        appr ? __('<div class="notice ok" style="margin-top:12px">Администратор одобрил изменение. Новое имя уже применено. Чтобы сменить почту на <b>') + esc(appr.new_email) + __('</b>, нажмите кнопку: мы отправим письмо с подтверждением.<div class="row" style="margin-top:10px"><button class="btn sm" data-act="chgFinish" data-id="') + appr.id + __('">Подтвердить новую почту</button></div></div>') :
        wait ? __('<p class="muted small" style="margin:12px 0 0">Менять данные можно раз в 3 дня. Следующая возможность: ') + nextOk.toLocaleDateString(I18N.loc) + '.</p>' :
        __('<div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="chgOpen">Изменить</button></div><form data-form="chgreq" id="chgform" hidden style="margin-top:12px"><div class="row"><label class="field" style="flex:1;min-width:160px"><span>Имя</span><input name="first" required maxlength="60" value="') + esc(ME.first_name || '') + __('"></label><label class="field" style="flex:1;min-width:160px"><span>Фамилия</span><input name="last" required maxlength="60" value="') + esc(ME.last_name || '') + __('"></label></div><label class="field"><span>Почта</span><input type="email" name="email" required maxlength="120" value="') + esc(ME.email) + __('"></label><p class="muted small">Изменение отправится администратору на проверку. Менять данные можно раз в 3 дня. Новая почта подтверждается письмом.</p><button class="btn" type="submit">Отправить запрос</button></form>')) +
      (chs.filter(function (c) { return c.status === 'rejected'; })[0] && !pend ? __('<p class="muted small" style="margin:12px 0 0">Последний запрос был отклонён. Если это ошибка, напишите администратору.</p>') : '') + '</div>';
    var passCard = __('<div class="card" style="margin-top:18px"><h3>Пароль</h3><p class="muted small" style="margin:6px 0 0">Пароль не показывается: он хранится в зашифрованном виде. Его можно только сменить.</p><div id="msg10" style="margin-top:8px"></div><form data-form="chgpass" style="margin-top:10px"><div class="row"><label class="field" style="flex:1;min-width:180px"><span>Старый пароль</span><input type="password" name="old" required autocomplete="current-password"></label><label class="field" style="flex:1;min-width:180px"><span>Новый пароль (минимум 8 символов)</span><input type="password" name="new" required minlength="8" autocomplete="new-password"></label></div><button class="btn" type="submit">Сменить пароль</button></form></div>');
    var onlineCard = __('<div class="card" style="margin-top:18px"><h3>Статус «Онлайн»</h3><label class="check" style="margin-top:10px"><input type="checkbox" id="hideon"') + (ME.hide_online ? '' : ' checked') + __('> <span>Показывать участникам группы, что я сейчас на сайте</span></label></div>');
    var ps = phoneState(ME), hasPhone = ME.role === 'student' || ME.role === 'teacher' || ME.role === 'parent';
    var secs0 = [
      hasPhone ? { k: 'phone', ic: PS_IC.phone, t: __('Телефон'), st: ps === 'ok' ? phoneFmt(ME.phone) + ' · ' + __('подтверждён') : ps === 'manual' ? __('ждём подтверждения') : __('не добавлен'), inner: cardInner(phoneCard()) } : null,
      ME.role !== 'teacher' && ME.acc ? { k: 'tg', ic: PS_IC.contact, t: __('Уведомления в Telegram'), st: ME.acc.tg ? __('подключены') : __('не подключены'), inner: '<p class="muted small" style="margin:0 0 10px">' + (ME.role === 'parent' ? __('Сюда придут напоминания об оплате ребёнка: за 5, 3 и 1 день до конца оплаченного периода и каждый день, если оплата просрочена.') : canBill() ? __('Сюда придут напоминания об оплатах, новые покупки и предупреждения о нарушениях.') : __('Сюда придут напоминания об оплате: за 5, 3 и 1 день до конца оплаченного периода и каждый день, если оплата просрочена.')) + '</p>' + (ME.acc.tg ? '<span class="chip ok">✓ ' + __('подключены') + '</span> ' : '') + '<button class="btn sm' + (ME.acc.tg ? ' ghost' : '') + '" data-act="tgLink">' + (ME.acc.tg ? __('Подключить заново') : __('Подключить')) + '</button>' } : null,
    ].filter(Boolean);
    /* «Мои данные» собирает в одном месте имя и почту, телефон, Telegram, пароль и статус «Онлайн» */
    var sub = [{ k: 'pass', ic: PS_IC.pass, t: __('Пароль'), st: '••••••••', inner: cardInner(passCard) }, { k: 'tg' }, { k: 'phone' },
      { k: 'online', ic: PS_IC.online, t: __('Статус «Онлайн»'), st: ME.hide_online ? __('скрыт') : __('показывается'), inner: cardInner(onlineCard) }].map(function (x) {
        return x.inner ? x : secs0.filter(function (y) { return y.k === x.k; })[0];
      }).filter(Boolean);
    var dataInner = '<div class="pd-sub"><h4><span class="ps-ic">' + PS_IC.avatar + '</span>' + __('Имя и почта') + '</h4>' + cardInner(dataCard) + '</div>' + sub.map(function (x) {
      return '<div class="pd-sub" id="pd-' + x.k + '"><h4><span class="ps-ic">' + x.ic + '</span>' + esc(x.t) + (x.st ? ' <small>' + esc(x.st) + '</small>' : '') + '</h4>' + x.inner + '</div>';
    }).join('');
    var dataSt = (pend ? __('запрос отправлен') : nm(ME)) + ' · ' + __('телефон, Telegram, пароль');
    var secs = [
      { k: 'avatar', ic: PS_IC.avatar, t: __('Аватар'), st: curAv ? curAv.label : '', inner: avInner },
      { k: 'data', ic: PS_IC.data, t: __('Мои данные'), st: dataSt, inner: dataInner },
      ME.role === 'student' && ME.acc && accCard() ? { k: 'pay', ic: PS_IC.data, t: __('Оплата и доступ'), st: accSum(), inner: cardInner(accCard()) } : null,
      { k: 'theme', ic: THEME_IC[THEME.get()].replace('width="22" height="22"', 'width="20" height="20"'), t: __('Тема оформления'), st: themeName(THEME.get()), inner: themeInner() },
      { k: 'music', ic: PS_IC.music, t: __('Музыка'), st: musicState(), inner: cardInner(musicCard()), id: 'musiccard' },
      ME.role === 'admin' ? null : { k: 'contact', ic: PS_IC.contact, t: __('Связь с администратором'), st: __('чат, почта, идеи'), inner: cardInner(contactHtml()), id: 'contact' }
    ].filter(Boolean);
    if (ME.role === 'admin') {
      var nch = D.changes.filter(function (c) { return c.status === 'pending'; }).length, nfb = D.feedback.filter(function (f) { return f.status === 'new' && f.user_id !== ME.id; }).length;
      var lk = function (href, ic, t, st, cnt) { return '<a class="pcard plink" href="' + href + '"><span class="ps-ic">' + ic + '</span><span class="ps-t"><b>' + esc(t) + '</b><small>' + esc(st) + '</small></span>' + (cnt ? '<span class="cnt">' + cnt + '</span>' : '') + PS_ARR + '</a>'; };
      h += '<div class="sec-h plinks-h"><h2>' + __('Администрирование') + '</h2></div><div class="plinks">' +
        lk('#/admin/changes', PS_IC.data, __('Запросы на изменение'), nch ? __('ждут решения') + ': ' + nch : __('новых нет'), nch) +
        lk('#/admin/inbox', PS_IC.contact, __('Сообщения и идеи'), nfb ? __('новых') + ': ' + nfb : __('новых нет'), nfb) +
        lk('#/admin/settings', PS_IC.pass, __('Настройки тестов'), __('время, попытки, защита'), 0) +
        lk('#/admin/music', PS_IC.music, __('Музыка пользователей'), __('ссылки на музыку участников'), 0) + '</div>';
    }
    h += secs.map(pcard).join('');
    h += '<div class="notice info pd-where">ℹ️ ' + __('Ваши данные — имя, почта, телефон, Telegram, пароль и статус «Онлайн» — собраны в разделе «Мои данные». Нажмите на него, чтобы посмотреть или изменить.') + '</div>';
    h += __('<div style="margin-top:26px"><button class="btn danger" data-act="logoutConfirm">Выйти из аккаунта</button><p class="muted small" style="margin:8px 0 0">Пока вы не вышли, сайт запоминает вас на этом устройстве и при следующем заходе сразу откроет ваш аккаунт.</p></div>');
    paint(inHist() ? histShell('#/h/profile', h) : shell('#/profile', h));
    if (focus) { var fc = inData ? document.getElementById('pd-' + focus) : document.querySelector('.pcard[data-k="' + focus + '"]'); if (fc) fc.scrollIntoView({ block: 'start' }); }
  }
  /* карточка раздела профиля: строка (значок, название, состояние, стрелка), под ней содержимое */
  function pcard(x) {
    return '<details class="pcard" data-k="' + x.k + '"' + (profOpen[x.k] ? ' open' : '') + '><summary><span class="ps-ic">' + x.ic + '</span><span class="ps-t"><b>' + esc(x.t) + '</b>' + (x.st ? '<small>' + esc(x.st) + '</small>' : '') + '</span>' + PS_ARR + '</summary>' +
      '<div class="pc-body"' + (x.id ? ' id="' + x.id + '"' : '') + '>' + x.inner + '</div></details>';
  }
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.classList && d.classList.contains('pcard')) profOpen[d.dataset.k] = d.open; }, true);
  var PS_IC = (function () {
    function i(d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
    return { avatar: i('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>'), data: i('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16c.6-1.5 1.6-2.2 2.7-2.2s2.1.7 2.7 2.2M14 10h4M14 14h3"/>'),
      phone: i('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), pass: i('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>'),
      online: i('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'), music: i('<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
      contact: i('<path d="M4 6.5h16v10H9l-5 4z"/>') };
  })();
  var PS_ARR = '<svg class="ps-arr" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  /* из готовой карточки берём содержимое без рамки и заголовка: заголовок уже есть в строке раздела */
  function cardInner(html) {
    var t = document.createElement('div'); t.innerHTML = html; var c = t.firstElementChild; if (!c) return '';
    var hh = c.querySelector('h2,h3'); if (hh && (hh.parentNode === c)) hh.remove();
    c.removeAttribute('id'); return c.innerHTML;
  }
  function musicState() { return MUSIC.isPlaying() ? __('играет') : MUSIC.isOn() ? __('на паузе') : ME.music_url ? __('ссылка сохранена') : __('выключена'); }

  function phoneCard() {
    var ps = phoneState(ME);
    return '<div class="card" style="margin-top:18px"><h3>' + __('Телефон') + '</h3>' +
      (ps === 'ok' ? '<div class="listrow"><span class="muted">' + __('Номер') + '</span><b>' + esc(phoneFmt(ME.phone)) + ' <span class="chip ok">' + __('подтверждён') + '</span></b></div><div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="phoneOpen">' + __('Изменить') + '</button></div>' :
       ps === 'manual' ? '<div class="notice info" style="margin-top:10px">' + __('Запрос на ручное подтверждение отправлен. Ждём учителя или администратора.') + '</div>' :
       '<p class="muted small" style="margin:6px 0 0">' + __('Номер не добавлен. Подтвердите его кодом из Telegram.') + '</p><div class="row" style="margin-top:12px"><button class="btn sm" data-act="phoneOpen">' + __('Добавить телефон') + '</button></div>') + '</div>';
  }
  function musicCard() {
    var on = MUSIC.isOn(), pl = MUSIC.isPlaying(), lk = MUSIC.isLocked();
    return __('<div class="card" style="margin-top:18px" id="musiccard"><h3>Музыка</h3><p class="muted small" style="margin:6px 0 0">Вставьте ссылку на видео или плейлист YouTube. Музыка играет прямо на сайте, по умолчанию она выключена.</p>') +
      __('<div id="msg5" style="margin-top:10px"></div><form data-form="music" class="row" style="margin-top:12px;align-items:end"><label class="field" style="margin:0;flex:1;min-width:220px"><span>Ссылка</span><input name="url" value="') + esc(ME.music_url || '') + '" placeholder="https://www.youtube.com/watch?v=…" maxlength="300"' + (lk ? ' disabled' : '') + '></label>' +
      '<button class="btn" type="submit"' + (lk ? ' disabled' : '') + '>' + (on ? __('Сменить и включить') : __('Включить')) + '</button></form>' +
      __('<p class="muted small" style="margin:8px 0 0">Некоторые видео защищены авторскими правами или запрещены для встраивания: такая ссылка может не проиграться. Если в видео есть реклама, она тоже прозвучит вместе с музыкой.</p>') +
      '<div class="row" style="margin-top:12px">' + (ME.music_url && !on ? __('<button class="btn ghost" data-act="musicOn">Включить сохранённую</button>') : '') + (on ? '<button class="btn ghost" data-act="musicOff"' + (lk ? ' disabled' : '') + __('>Выключить музыку</button>') : '') + (ME.music_url ? '<button class="btn ghost" data-act="musicDel"' + (lk ? ' disabled' : '') + __('>Убрать ссылку</button>') : '') + '</div>' +
      (MUSIC.PRESETS.length ? __('<h4 style="margin:18px 0 8px">Готовые варианты</h4><div class="row">') + MUSIC.PRESETS.map(function (x, i) { return '<button class="btn sm ghost" data-act="musicPreset" data-i="' + i + '"' + (lk ? ' disabled' : '') + '>' + esc(x.title) + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }
  function musicStart(url) {
    var m = document.getElementById('msg5'); if (m) m.innerHTML = '';
    if (!MUSIC.play(url)) return;
    API.setMusic(url).then(refresh).catch(fail);
  }
  MUSIC.onerror = function (t) { var m = document.getElementById('msg5'); if (m) m.innerHTML = '<div class="notice err">' + esc(t) + '</div>'; else toast(t); };
  MUSIC.onchange = function () {
    var c = document.getElementById('musiccard'); if (!c || c.contains(document.activeElement)) return;
    c.innerHTML = cardInner(musicCard());
  };
  /* Перед тестом: если музыка играет, спрашиваем; во время теста плеер заблокирован. */
  function musicGate(next) {
    if (!MUSIC.isPlaying()) return next();
    var o = document.createElement('div'); o.className = 'mdlg'; o.innerHTML = __('<div class="card mdlg-in" role="dialog" aria-modal="true"><h3>Музыка играет</h3><p>Во время теста музыку нельзя будет выключить или переключить. Подумайте.</p><div class="row" style="margin-top:14px"><button class="btn" data-g="off">Выключить музыку</button><button class="btn ghost" data-g="keep">Оставить как есть</button></div></div>');
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { var g = e.target.dataset && e.target.dataset.g; if (!g) return; if (g === 'off') MUSIC.stop(); o.remove(); next(); });
  }
  /* общий раздел: круг учёбы, пирамида обучения, Блум, Менделеев, буквы элементов (js/general.js).
     who: 's' — ученику (обращение на «вы»), 'p' — родителю (советы о ребёнке) */
  function gsecBody(sc, who) {
    var P = who === 'p', intro = P && sc.introP ? sc.introP : sc.intro;
    return (sc.fig ? '<figure class="gfig"><div class="svgfig">' + sc.fig + '</div>' + (sc.cap ? '<figcaption>' + esc(sc.cap) + '</figcaption>' : '') + '</figure>' : '') +
      (intro ? '<p class="gintro">' + esc(intro) + '</p>' : '') +
      '<div class="gcards">' + sc.cards.filter(function (c) { return !c.only || c.only === who; }).map(function (c) {
        return '<div class="def"><b>' + esc(P && c.hP ? c.hP : c.h) + '</b><p>' + esc(P && c.pP ? c.pP : c.p) + '</p></div>'; }).join('') + '</div>';
  }
  function generalHtml(who, title, intro) {
    return '<div class="general"><div class="sec-h"><h2>' + esc(title) + '</h2></div><p class="muted" style="max-width:720px">' + esc(intro) + '</p>' +
      GENERAL.sections.map(function (sc, i) {
        return '<section class="gsec"><h3 class="gh"><span class="gnum">' + (i + 1) + '</span>' + esc(sc.h) + '</h3>' + gsecBody(sc, who) + '</section>';
      }).join('') + '</div>';
  }
  /* то же для ученика в «Информации»: каждый раздел раскрывается по нажатию */
  function generalFaq() {
    return '<div class="card helpsec gfaqs"><h2>' + esc(GENERAL.titleInfo) + '</h2><p class="muted small" style="margin:4px 0 6px;max-width:680px">' + esc(GENERAL.introInfo) + '</p>' +
      GENERAL.sections.map(function (sc, i) {
        return '<details class="faq gfaq"' + (i ? '' : ' open') + '><summary><span class="gnum">' + (i + 1) + '</span>' + esc(sc.h) + '</summary><div>' + gsecBody(sc, 's') + '</div></details>';
      }).join('') + '</div>';
  }
  /* ---------- выбор раздела после входа ---------- */
  function secKey() { return 'cheminy_sec_' + (ME ? ME.id : ''); }
  function secChosen() { try { return sessionStorage.getItem(secKey()); } catch (e) { return null; } }
  function pageSections() {
    var S = window.SECTIONS, h = '<div class="secpage"><header class="sec-head"><a class="logo" href="#/sections">' + C.logoMark(36) + '<span class="wordmark">Cheminy</span></a>' + langTop().replace('class="langtop"', 'class="langtop show"') + '</header>' +
      '<main class="sec-main">' + accNotice() + '<span class="label sec-kicker">Cheminy · ' + __('Химия') + '</span><h1>' + __('Выберите раздел') + '</h1><p class="muted">' + __('Темы, тесты и статьи. Один раздел пока скрыт.') + '</p><div class="seccards">';
    S.list.forEach(function (x) {
      var cls = 'seccard' + (x.locked ? ' locked' : '') + (x.dark ? ' dark' : '');
      var shut = !x.locked && x.id !== 'A' && !hasSec(x.id) && !((x.id === 'B' || x.id === 'C') && !secLocked(x.id));   /* в B и C первые темы открыты всем */
      if (shut) cls += ' closed';
      var foot = x.locked ? '<span class="sc-go muted">🔒 ' + __('Пока недоступно') + '</span>' : shut ? '<span class="sc-lock">🔒 ' + __('Доступ закрыт') + '</span>' :
        '<span class="sc-go">' + __('Открыть') + ' →</span>';
      var inner = '<div class="sc-art">' + S.art(x.id) + '</div><div class="sc-body"><span class="label">' + __('Раздел') + ' ' + x.id + '</span><h3>' + x.title + '</h3><p>' + x.text + '</p>' + foot + '</div>';
      h += x.locked ? '<div class="' + cls + '" aria-disabled="true">' + inner + '</div>' : '<a class="' + cls + '" href="#/sections" data-act="pickSec" data-s="' + x.id + '">' + inner + '</a>';
    });
    paint(h + '</div></main></div>');
  }
  /* вход с чужого устройства для аккаунта с открытым доступом */
  function pageDeviceBlocked() {
    var lbl = ME.device_label ? ' (' + esc(ME.device_label) + ')' : '';
    paint(authShell('<div class="card authcard" style="max-width:520px"><h1 style="font-size:28px">🔒 ' + __('Новое устройство') + '</h1>' +
      '<p class="muted" style="margin:10px 0 0">' + __('Аккаунт работает на ваших устройствах') + lbl + '. ' + __('Администратор получил запрос на это устройство. Когда он разрешит, нажмите «Обновить».') + '</p>' + inAppNote().replace('margin:0 0 12px', 'margin:12px 0 0') +
      '<div class="row" style="margin-top:18px"><button class="btn" onclick="location.reload()">' + __('Обновить') + '</button><button class="btn ghost" data-act="logout">' + __('Выйти') + '</button></div></div>', { noLogin: true }));
  }
  function pageSecSoon(id) {
    var x = window.SECTIONS.list.filter(function (s) { return s.id === id; })[0]; if (!x || x.locked) return go('#/sections');
    paint(shell('#/sections', '<a class="crumb link" href="#/sections">← ' + __('Все разделы') + '</a><span class="label">' + __('Раздел') + ' ' + x.id + '</span><h1>' + x.title + '</h1><p class="muted" style="margin-top:8px">' + x.text + '</p>' +
      (!hasSec(x.id) ? '<div class="card lockcard" style="margin-top:22px"><h3>🔒 ' + __('Доступ закрыт') + '</h3>' + LOCKNOTE() + '<p class="muted" style="margin:8px 0 16px">' + __('Раздел виден в списке, но доступ к нему пока закрыт.') + '</p><div class="row"><a class="btn" href="#/sections" data-act="pickSec" data-s="A">' + __('Перейти к общей химии') + '</a><a class="btn ghost" href="#/sections">' + __('Все разделы') + '</a></div></div>' :
      '<div class="card" style="margin-top:22px"><h3>' + __('Раздел готовится') + '</h3><p class="muted" style="margin:8px 0 16px">' + __('Темы и тесты этого раздела появятся позже. Сейчас открыт раздел A — общая химия.') + '</p><div class="row"><a class="btn" href="#/sections" data-act="pickSec" data-s="A">' + __('Перейти к общей химии') + '</a><a class="btn ghost" href="#/sections">' + __('Все разделы') + '</a></div></div>')));
  }
  /* раздел D: годы → варианты → вопросы (только вопросы с вариантами ответов) */
  function pageCert(parts) {
    if (!window.CERT) return go('#/sections');
    if (!(hasSec('D') || isStaff())) return pageSecSoon('D');
    var y = parseInt(parts[1], 10), v = parseInt(parts[2], 10), C = window.CERT, ttl = __('Подготовка к сертификату'), h;
    if (C.YEARS.indexOf(y) < 0 || (!C.list(y).length && !C.planned(y))) {
      h = '<span class="label">' + __('Раздел') + ' D</span><h1>' + ttl + '</h1><p class="muted">' + __('Варианты по годам; 2019–2022 годы — полные сборники по темам. Выберите год.') + '</p>' + C.years();
      return paint(shell('#/d', h));
    }
    var vs = C.list(y), tp = C.isTopics(y), k = vs.indexOf(v);
    if (k < 0) {
      h = '<span class="label">' + __('Раздел') + ' D · ' + ttl + '</span><h1>' + y + '</h1>' + (vs.length ? '<p class="muted">' + (tp ? __('Выберите тему.') : __('Выберите вариант.')) + '</p>' : '') + C.variants(y);
      return paint(shell('#/d', h));
    }
    var lab = function (n) { return tp ? __('Тема') + ' ' + n : __('Вариант') + ' ' + n; };
    var nav = '<div class="cert-nav">' + (k > 0 ? '<a class="btn ghost sm" href="#/d/' + y + '/' + vs[k - 1] + '">← ' + lab(vs[k - 1]) + '</a>' : '<span></span>') +
      '<a class="btn ghost sm" href="#/d/' + y + '">' + (tp ? __('Все темы') : __('Все варианты')) + ' ' + y + '</a>' +
      (k < vs.length - 1 ? '<a class="btn ghost sm" href="#/d/' + y + '/' + vs[k + 1] + '">' + lab(vs[k + 1]) + ' →</a>' : '<span></span>') + '</div>';
    var t = C.title(y, v);
    h = '<span class="label">' + __('Раздел') + ' D · ' + ttl + '</span><h1>' + y + ' · ' + (tp ? __(t) : __('Вариант') + ' ' + v) + '</h1>' +
      (!tp && t ? '<p class="muted">' + __(t) + '</p>' : '') + C.questions(y, v) + nav;
    paint(shell('#/d', h));
  }
  function pageStudentHome() {
    if (!ME.group_id) return paint(shell('#/', pendingStudent()));
    paint(shell('#/', accNotice() + studentDash(ME.id, false)));
  }
  function freeBtn() { return '<a class="chip" style="background:#fff;color:#075e51;text-decoration:none" href="#/sections">' + __('Выбрать раздел') + ' →</a>'; }
  function pendingStudent() {
    var h = __('<section class="hero"><span class="label">Добро пожаловать</span><h1>Здравствуйте, ') + esc(ME.first_name || __('гость')) + '!</h1><p>' + __('Аккаунт создан. Бесплатные темы уже открыты — выберите раздел. Когда администратор добавит вас в группу, откроются группа, экзамены и журнал.') + '</p>' + freeBtn() + '</section>';
    /* шаги и код для родителя — рядом; ниже общие материалы (на широком экране в две колонки) */
    h += pendTop() + generalHtml('s', GENERAL.title, GENERAL.intro).replace('<div class="general">', '<div class="general gen2">');
    return h;
  }
  /* три карточки в ряд: шаги, данные аккаунта, код для родителя */
  function pendTop() {
    var ps = phoneState(ME), tg = ME.acc && ME.acc.tg;
    var row = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    var acc = '<div class="card pend-acc"><h3>' + __('Ваш аккаунт') + '</h3><dl class="pend-dl">' +
      row(__('Имя'), esc(nm(ME))) +
      (ME.email ? row(__('Почта'), '<span class="pend-mail">' + esc(ME.email) + '</span>') : '') +
      row(__('Телефон'), ME.phone ? esc(phoneFmt(ME.phone)) + (ps === 'ok' ? ' <span class="pend-ok">✓</span>' : ' <span class="muted">· ' + __('не подтверждён') + '</span>') : '<span class="muted">' + __('не указан') + '</span>') +
      row('Telegram', tg ? '<span class="pend-ok">✓ ' + __('подключён') + '</span>' : tg === false ? '<button class="btn sm" data-act="tgLink">' + __('Подключить') + '</button>' : '<span class="muted">—</span>') +
      '</dl><a class="btn ghost sm pend-prof" href="#/profile">' + __('Открыть профиль') + ' →</a></div>';
    var code = ME.parent_code ? '<div class="card pend-code"><span class="pend-ic" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7.5" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17.5" cy="9" r="2.4"/><path d="M15.6 14.4c.6-.2 1.2-.3 1.9-.3 2.5 0 4.5 2 4.5 4.6"/></svg></span><h3>' + __('Код для родителя') + '</h3><p class="muted small">' + __('Покажите его родителям, чтобы они могли следить за вашими успехами.') + '</p><div class="code">' + esc(ME.parent_code) + '</div>' +
      '<button class="btn ghost sm" data-act="copyCode" data-code="' + esc(ME.parent_code) + '">' + __('Скопировать') + '</button></div>' : '';
    return '<div class="pend-top">' + stepper(ME) + acc + code + '</div>';
  }


  /* ---------- телефон и лента шагов ---------- */
  function phoneFmt(p) { var d = String(p || '').replace(/\D/g, ''); return d.length === 12 ? '+' + d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10) : (p || ''); }
  function phoneState(u) { return u.phone_verified_at ? 'ok' : u.phone_manual ? 'manual' : 'none'; }
  function stepper(u) {
    var ps = phoneState(u), hasG = !!u.group_id && isApproved(u);
    var st2 = ps === 'ok' ? 'done' : 'cur', st3 = hasG ? 'done' : (ps === 'ok' ? 'cur' : 'wait');
    var d2 = ps === 'ok' ? esc(phoneFmt(u.phone)) + __(' · подтверждён') : ps === 'manual' ? __('Ждём, пока учитель или администратор подтвердит номер') : __('Укажите номер телефона: код придёт в Telegram. Через этого же бота будут приходить напоминания об оплате.');
    var btn2 = ps === 'none' ? '<button class="btn sm" data-act="phoneOpen">' + __('Подтвердить номер') + '</button>' : '';
    return __('<div class="card stepper"><h3>Ваш путь к занятиям</h3><ol>') +
      '<li class="done"><i>✓</i><div><b>' + __('Регистрация') + '</b><span>' + __('Аккаунт создан') + '</span></div></li>' +
      '<li class="' + st2 + '"><i>' + (st2 === 'done' ? '✓' : '2') + '</i><div><b>' + __('Подтверждение телефона') + '</b><span>' + d2 + '</span>' + btn2 + '</div></li>' +
      '<li class="' + st3 + '"><i>' + (st3 === 'done' ? '✓' : '3') + '</i><div><b>' + __('Одобрение администратором') + '</b><span>' + (hasG ? __('Вы в группе') : !isApproved(u) ? __('Ждём одобрения администратора') : __('Администратор добавит вас в группу: откроются группа, экзамены и журнал')) + '</span></div></li></ol></div>';
  }
  var ph = null;
  function phoneClose() { var o = document.getElementById('phov'); if (o) o.remove(); ph = null; }
  function phoneRender() {
    var o = document.getElementById('phov'); if (!ph) return;
    if (!o) { o = document.createElement('div'); o.id = 'phov'; o.className = 'ph-ov'; document.body.appendChild(o); }
    var demo = API.mode === 'demo', h = '<div class="ph-card" role="dialog" aria-modal="true"><button type="button" class="ph-x" data-act="phoneClose" aria-label="' + __('Закрыть') + '">×</button>';
    var err = ph.err ? '<div class="notice err" style="margin:10px 0">' + esc(ph.err) + '</div>' : '';
    if (ph.step === 'enter') {
      h += '<span class="label">' + (ph.mode === 'change' ? __('Изменить телефон') : __('Добавить телефон')) + '</span><h2>' + __('Ваш номер телефона') + '</h2><p class="muted small">' + __('Код подтверждения придёт в Telegram от нашего бота. Номер должен быть привязан к вашему Telegram.') + '</p>' + err +
        '<label class="field"><span>' + __('Телефон') + '</span><input id="phin" type="tel" inputmode="tel" placeholder="+998 90 123 45 67" value="' + esc(ph.phone || '+998 ') + '" autocomplete="tel"></label>' +
        '<button type="button" class="btn block" data-act="phoneStart">' + __('Получить код в Telegram') + '</button>' +
        '<p class="ph-small">' + __('Нет Telegram или номера в нём?') + ' <a href="#" data-act="phoneManual">' + __('Подтвердить вручную') + '</a></p>';
    } else if (ph.step === 'code') {
      h += '<span class="label">' + __('Шаг 2 из 2') + '</span><h2>' + __('Введите код из Telegram') + '</h2>' + err;
      if (demo) h += '<div class="notice info"><b>' + __('Демо-режим.') + '</b> ' + __('Бот ещё не подключён, поэтому код показан здесь: ') + '<b class="ph-code">' + esc(ph.demoCode) + '</b></div>';
      else h += '<ol class="ph-steps"><li>' + __('Нажмите «Открыть Telegram» и запустите бота (кнопка Start).') + '</li><li>' + __('Нажмите «Поделиться номером»: бот проверит, что номер ваш.') + '</li><li>' + __('Бот пришлёт 6-значный код. Введите его ниже.') + '</li></ol><p><a class="btn ghost" target="_blank" rel="noopener noreferrer" href="https://t.me/' + esc(ph.bot) + '?start=' + esc(ph.token) + '">' + __('Открыть Telegram') + '</a></p>';
      h += '<label class="field"><span>' + __('Код') + ' (' + esc(phoneFmt(ph.phone)) + ')</span><input id="phcode" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456"></label>' +
        '<button type="button" class="btn block" data-act="phoneCheck">' + __('Подтвердить') + '</button>' +
        '<p class="ph-small"><a href="#" data-act="phoneStart">' + __('Отправить код заново') + '</a> · <a href="#" data-act="phoneBack">' + __('Изменить номер') + '</a></p>';
    } else if (ph.step === 'manual') {
      h += '<span class="label">' + __('Запрос отправлен') + '</span><h2>' + __('Ждём подтверждения') + '</h2><p class="muted">' + __('Учитель или администратор проверит ваш номер и подтвердит его вручную. Это может занять некоторое время, сайт пока можно читать.') + '</p><button type="button" class="btn block" data-act="phoneClose">' + __('Понятно') + '</button>';
    } else {
      h += '<span class="label">' + __('Готово') + '</span><h2>' + __('Номер подтверждён') + ' ✓</h2><p class="muted">' + esc(phoneFmt(ph.phone)) + '</p><button type="button" class="btn block" data-act="phoneClose">' + __('Закрыть') + '</button>';
    }
    o.innerHTML = h + '</div>';
    var f = o.querySelector('input'); if (f) f.focus();
  }
  function phoneErr(e) { if (ph) { ph.err = API.niceError(e); phoneRender(); } }
  function phoneVal() { var i = document.getElementById('phin'); if (i) ph.phone = i.value; return ph.phone; }

  /* ---------- родитель ---------- */
  /* only: показать только этого ребёнка; brief: краткие карточки со ссылкой на страницу ребёнка */
  function childrenBlock(parentId, own, only, brief) {
    var links = D.links.filter(function (l) { return l.parent_id === parentId; }), h = '';
    var ok = links.filter(function (l) { return l.status === 'approved' && (!only || l.student_id === only); });
    ok.forEach(function (l) {
      var s = pById(l.student_id); if (!s) return; var pr = prog(s.id);
      if (brief) {
        h += '<a class="card kidcard" href="#/child/' + s.id + '">' + AVATARS.img(s, 56) + '<div class="kc-main"><b>' + esc(nm(s)) + '</b><span class="muted small">' + __('Группа ') + esc(gName(s.group_id) || '—') + ' · ' + C.ago(s.last_seen).text + '</span>' +
          '<div class="chips"><span class="chip">' + __('Тем прочитано') + ': ' + pr.read.length + '/' + readable().length + '</span><span class="chip">' + __('Тестов пройдено') + ': ' + pr.tested + '/' + N + '</span>' + (pr.tested ? '<span class="chip pc-' + TS.band(pr.avg) + '">' + TS.fmtPct(pr.avg) + '</span>' : '') + '</div></div>' +
          '<span class="btn sm">' + __('Открыть успехи') + ' ' + C.icons.arrow + '</span></a>';
        return;
      }
      h += '<div class="card"><div class="sec-h" style="margin-top:0"><h2>' + esc(nm(s)) + __('</h2><span class="chip brand">Группа ') + esc(gName(s.group_id) || '—') + '</span></div>' +
        '<div class="stats"><div class="stat"><div class="n">' + pr.read.length + __(' <small>из ') + readable().length + __('</small></div><div class="t">Тем прочитано</div></div><div class="stat"><div class="n">') + pr.tested + __(' <small>из ') + N + __('</small></div><div class="t">Тестов пройдено</div></div>') +
        '<div class="stat"><div class="n">' + (pr.tested ? TS.pctNum(pr.avg) + '<small>%</small>' : '—') + __('</div><div class="t">Средний результат</div></div><div class="stat"><div class="n" style="font-size:24px;padding-top:8px">') + C.ago(s.last_seen).text + __('</div><div class="t">Последний вход</div></div></div>') +
        __('<div class="tblwrap"><table class="tbl"><thead><tr><th>Тема</th><th>Чтение</th><th>Тест (лучший)</th></tr></thead><tbody>') + T.map(function (t) {
          return '<tr><td>' + t.num + '. ' + t.title + '</td><td>' + (t.combo ? '—' : pr.read.indexOf(t.id) >= 0 ? __('<span class="chip ok">прочитано</span>') : __('<span class="chip">нет</span>')) + '</td><td>' + (pr.best[t.id] ? pctChip(pr.best[t.id].score, pr.best[t.id].total) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (pr.res.length ? __('<h3 style="margin:18px 0 8px">Пройденные тесты</h3>') + attemptRows(pr.res, true) : '') + '</div>';
    });
    if (!only) links.filter(function (l) { return l.status !== 'approved'; }).forEach(function (l) {
      var s = pById(l.student_id);
      h += '<div class="card flat"><div class="listrow" style="padding:0;border:0"><span>' + (s ? __('Ребёнок: ') + esc(nm(s)) : __('Запрос на доступ к ребёнку')) + '</span><span class="chip ' + (l.status === 'rejected' ? 'bad' : 'warn') + '">' + (l.status === 'rejected' ? __('отклонено') : __('ждём подтверждения')) + '</span></div></div>';
    });
    if (own) h += __('<div class="card"><h3>Добавить ребёнка по коду</h3><form data-form="child" class="row" style="margin-top:12px;align-items:end"><label class="field" style="margin:0"><span>Код ребёнка</span><input name="code" required maxlength="12" style="text-transform:uppercase" autocomplete="off"></label><button class="btn" style="flex:0 0 auto">Отправить запрос</button></form><div id="msg" style="margin-top:12px"></div></div>');
    return h;
  }
  /* родитель: идёт экзамен у ребёнка — кнопка наблюдения */
  function liveKidNotice(only) {
    var h = '';
    D.links.filter(function (l) { return l.parent_id === ME.id && l.status === 'approved' && (!only || l.student_id === only); }).forEach(function (l) {
      var s = pById(l.student_id); if (!s) return;
      D.exams.filter(function (e) { return e.status === 'live' && e.group_id === s.group_id && (e.absent || []).indexOf(s.id) < 0 && !exDone(e.id, s.id); }).forEach(function (e) {
        h += '<div class="notice warn livekid"><div><b>' + __('Сейчас идёт экзамен: ') + esc(e.title) + '</b><div class="small">' + esc(nm(s)) + ' · ' + __('ответы видны в реальном времени') + '</div></div>' +
          '<a class="btn sm" href="#/exam/' + e.id + '/watch/' + s.id + '">' + __('Следить за ответами') + '</a></div>';
      });
    });
    return h;
  }
  function pageParentHome() {
    var ok = D.links.some(function (l) { return l.status === 'approved'; });
    var h = __('<section class="hero"><span class="label">Кабинет родителя</span><h1>') + (ok ? __('Успехи ребёнка') : __('Ждём подтверждения')) + '</h1><p>' +
      (ok ? __('Нажмите на карточку ребёнка, чтобы увидеть его темы, тесты, экзамены и календарь. Ниже — о том, как помочь ребёнку учиться.') : __('Администратор или учитель проверит запрос и откроет доступ. Это нужно, чтобы данные ребёнка не попали к чужим людям.')) + '</p></section>';
    if (!ok) h += __('<div class="card"><h3>Что это за сайт</h3><p class="muted" style="margin:8px 0 0">«Химия» — конспекты и тесты по общей химии для учеников лицея. Ученик читает темы и проходит тесты, а вы после подтверждения видите его прогресс и результаты.</p></div>');
    paint(shell('#/', tgNotice() + h + liveKidNotice() + childrenBlock(ME.id, true, null, true) + '<div style="margin-top:26px">' + generalHtml('p', ok ? GENERAL.titleParent : GENERAL.titleParentWait, ok ? GENERAL.introParent : GENERAL.introParentWait) + '</div>'));
  }
  /* страница ребёнка у родителя: вся информация об успехах */
  function pageChild(sid) {
    var l = D.links.filter(function (x) { return x.parent_id === ME.id && x.student_id === sid && x.status === 'approved'; })[0], s = pById(sid);
    if (!l || !s) return go('#/');
    paint(shell('#/', '<span class="label">' + __('Кабинет родителя') + '</span><h1 style="margin-bottom:18px">' + __('Успехи ребёнка') + '</h1>' + liveKidNotice(sid) + childrenBlock(ME.id, false, sid)));
  }

  /* ---------- темы ---------- */
  function pageTopics() {
    var pr = prog(ME.id), ready = 0, h = '';
    /* весь план по книге: главы, заголовки групп (9, 11, 24, 42) и сами пункты; ещё не готовые темы видны, но не открываются */
    var plan = window.PLAN || T.map(function (t) { return { id: t.id, num: String(t.id) }; }), open = false, gp = '';
    plan.forEach(function (p) {
      var t = T.filter(function (x) { return x.id === p.id; })[0];
      /* подпункты группы (9.1, 9.2…) идут своим блоком; после них новый блок */
      var endGr = gp && p.num.indexOf(gp) !== 0;
      if (p.ch || p.group || endGr) { if (open) h += '</div>'; open = false; gp = ''; }
      if (p.group) gp = p.num.split('.')[0] + '.';
      if (p.ch) h += '<h2 class="plan-ch">' + p.ch + '</h2>';
      if (p.group) h += '<h3 class="plan-gr">' + p.group + '</h3>';
      if (!open) { h += '<div class="tgrid">'; open = true; }
      if (t) { ready++; h += topicCard(t, pr, true); return; }
      h += '<div class="tcard soon" aria-disabled="true"><span class="num">' + __('ТЕМА ') + p.num + '</span><h3>' + p.title + '</h3><div class="chips"><span class="chip">' + __('готовится') + '</span></div></div>';
    });
    if (open) h += '</div>';
    h = '<span class="label">' + __('Готово: ') + ready + __(' из ') + plan.length + '</span><h1>' + __('Список тем') + '</h1><p class="muted" style="max-width:640px;margin:10px 0 24px">' +
      __('По книге «Оптима — Химия», раздел «Общая химия».') + '</p>' + h +
      __('<p class="foot-note">Тексты тем — черновики, химию ещё проверяет учитель.</p>');
    paint(shell('#/topics', h));
  }
  function tabsHtml(tid, cur) { if (isCT(tid)) return '<div class="tabs"><a class="' + (cur === 'read' ? 'on' : '') + '" href="' + tUrl(tid) + '">' + __('Конспект') + '</a><a class="' + (cur === 'test' ? 'on' : '') + '" href="' + tUrl(tid, 'test') + '">' + __('Тест') + '</a></div>'; if (isHT(tid)) { var o = hOf(tid); return hTabs(o.g, o.n, cur); } if (isCombo(tid)) return '<div style="height:18px"></div>'; return '<div class="tabs"><a class="' + (cur === 'read' ? 'on' : '') + '" href="#/topic/' + tid + __('">Конспект</a><a class="') + (cur === 'test' ? 'on' : '') + '" href="#/topic/' + tid + __('/test">Тест</a></div>'); }
  function mkSecs() { return [['defs', __('Определения')], ['form', __('Формулы')], ['expl', __('Объяснение')], ['ex', __('Примеры')], ['img', __('Изображения')], ['sum', __('Вывод')], ['more', __('Дополнительно')]]; }
  var SECS = mkSecs();
  /* автоотметка «прочитано»: пролистать до конца, провести на странице время, ответить на 2 контрольных вопроса */
  var rd = null, rdTimer = null, READ_SECS = 45;
  var READ_GATE = false;   /* ожидания после чтения выключены: тесты открыты сразу вместе с темами */
  function readBar(href) { return '<div class="done-bar"><div></div><div class="row" style="flex:0 0 auto"><a class="btn" href="' + href + '">' + __('Пройти тест') + '</a></div></div>'; }
  function localGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function localSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function pickQs(t) { var idx = t.test.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }); return idx.slice(0, Math.min(2, idx.length)); }
  function readState() { return rd ? { scroll: rd.scrolled, time: rd.secs >= READ_SECS, ctl: rd.qs.every(function (_, k) { return rd.ok[k]; }) } : null; }
  function readUpdate() {
    var st = readState(), el = document.getElementById('readchk'), b = document.getElementById('readbtn'); if (!st || !el) return;
    var left = Math.max(0, READ_SECS - rd.secs);
    el.innerHTML = '<span>' + (st.scroll ? '✓' : '○') + __(' Долистали до конца</span> · <span>') + (st.time ? '✓' : '○') + __(' Время на странице') + (st.time ? '' : __(' (ещё ') + left + __(' с)')) + '</span> · <span>' + (st.ctl ? '✓' : '○') + __(' Верные ответы на 2 вопроса</span>');
    if (b) b.disabled = !(st.scroll && st.time && st.ctl);
  }
  function readScroll() { if (!rd || rd.scrolled) return; var bar = document.querySelector('.done-bar'); if (bar && bar.getBoundingClientRect().top < window.innerHeight + 40 && document.documentElement.scrollHeight > 0) { rd.scrolled = true; readUpdate(); } }
  /* счётчик не перезапускается при каждой перерисовке страницы: иначе секунды не набираются */
  var rdTimerTid = null;
  function readStart() {
    if (!rd) return;
    readUpdate(); window.removeEventListener('scroll', readScroll); window.addEventListener('scroll', readScroll, { passive: true });
    if (!rdTimer || rdTimerTid !== rd.id) {
      clearInterval(rdTimer); rdTimerTid = rd.id;
      rdTimer = setInterval(function () {
        if (!rd || rd.id !== rdTimerTid || !/^#\/(topic\/\d+|h\/\d+\/t\/\d+|c\/t\/\d+)$/.test(location.hash)) { clearInterval(rdTimer); rdTimer = null; window.removeEventListener('scroll', readScroll); return; }
        if (document.hidden || rd.secs >= READ_SECS) return;
        rd.secs++; try { sessionStorage.setItem('cheminy_rt_' + ME.id + '_' + rd.id, String(rd.secs)); } catch (e) {} readUpdate();
      }, 1000);
    }
    setTimeout(readScroll, 300);
  }
  function needReadToast(tid) { toast(__('Сначала прочитайте тему ') + tid + __(': долистайте до конца и ответьте на два вопроса.')); }
  function isLocked(tid) { return READ_GATE && ME && ME.role === 'student' && !isCombo(tid) && !wasRead(ME.id, tid); }

  function defLink(term) { var l = __(' — это '); if (I18N.lang === 'en') { var p = term.replace(/<[^>]*>/g, '').trim(); if (/ and |s$/i.test(p) && !/(ss|us|ics)$/i.test(p)) l = ' are '; } return l; }
  /* с заглавной — только если начало обычное слово; формулы (n = m / M, pV, sp³, σ-связь) не трогаем */
  function capFirst(x) { var w = String(x).split(/[\s,.:;]/)[0]; return /^([а-яё]+|[a-zʻ'ʼ]{3,})$/i.test(w) ? x.charAt(0).toUpperCase() + x.slice(1) : x; }
  /* рисунок под блоком темы (js/figs.js); 3D-модели убраны */
  function figDec(h) { return I18N.lang === 'ru' ? h : h.replace(/>([^<]+)</g, function (m, t) { return '>' + t.replace(/(\d),(\d)/g, '$1.$2') + '<'; }); }
  function figsOpen() { try { return localStorage.getItem('cheminy_figs_open') === '1'; } catch (e) { return false; } }
  function figWrap(inner) { return '<details class="m3dbox figbox"' + (figsOpen() ? ' open' : '') + '><summary><span class="m3-show">' + __('Показать рисунок') + '</span><span class="m3-hide">' + __('Скрыть рисунок') + '</span></summary>' + inner + '</details>'; }
  function figAllWire() {
    var allf = document.getElementById('allfig'); if (!allf) return;
    allf.onclick = function () {
      var open = !figsOpen(); try { localStorage.setItem('cheminy_figs_open', open ? '1' : '0'); } catch (e) {}
      allf.textContent = __(open ? 'Скрыть все рисунки' : 'Показать все рисунки');
      [].forEach.call(document.querySelectorAll('details.figbox'), function (d) { d.open = open; });
    };
  }
  function figBlk(tid, kind, i) {
    var f = window.FIGS && FIGS[tid] && FIGS[tid][kind] && FIGS[tid][kind][i]; if (!f) return '';
    /* рисунок можно свернуть и развернуть, выбор «все рисунки» запоминается на устройстве */
    var h = figWrap('<figure class="bf">' + figDec(__(f.s)) + '<figcaption>' + figDec(__(f.cap)) + '</figcaption></figure>');
    return h;
  }
  /* ---------- формулы (js/formulas.js) ---------- */
  function fMath(x) { return String(x).replace(/\{([^{}|]+)\|([^{}]+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>'); }
  /* параграфы, к которым относится формула или таблица: кнопки «§ 15 Моль…» */
  function tabTopics(k) { return Object.keys(FORM.T).filter(function (id) { return (FORM.T[id].r || []).indexOf(k) >= 0; }).map(Number); }
  function parLinks(ids, cur) {
    var other = ids.filter(function (id) { return id !== cur; }); if (!other.length) return '';
    return '<div class="fc-links"><span class="fc-k">' + (cur ? __('Ещё в параграфах') : __('Параграфы')) + '</span><div class="pchips">' + other.map(function (id) {
      var t = T.filter(function (x) { return x.id === id; })[0]; return '<a class="pchip" href="#/topic/' + id + '"><b>§ ' + tNum(id) + '</b>' + (t ? ' ' + t.title : '') + '</a>';
    }).join('') + '</div></div>';
  }
  /* пример с полным решением: условие, «дано», шаги решения словами и ответ */
  function fExample(e) {
    var h = '<div class="fc-ex fx"><span class="fc-k">' + __('Пример') + '</span>';
    if (e.q) h += '<p class="fx-q">' + fMath(e.q) + '</p>';
    var b = '';
    if (e.d && e.d.length) b += '<div class="fx-h">' + __('Дано') + '</div><ul class="fx-d">' + e.d.map(function (x) { return '<li>' + fMath(x) + '</li>'; }).join('') + '</ul>';
    if (e.s && e.s.length) b += '<div class="fx-h">' + __('Решение') + '</div><ol class="fx-s">' + e.s.map(function (x) { return '<li><span>' + fMath(x[0]) + '</span>' + (x[1] ? '<span class="fx-m">' + fMath(x[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol>';
    if (e.a) b += '<div class="fx-a"><b>' + __('Ответ') + ':</b> ' + fMath(e.a) + '</div>';
    /* решение свёрнуто, чтобы карточка не занимала много места */
    if (b) h += '<details class="fx-det"><summary><span class="fx-open">' + __('Показать решение') + '</span><span class="fx-close">' + __('Скрыть решение') + '</span></summary>' + b + '</details>';
    return h + '</div>';
  }
  function fCard(k, links, cur) {
    var f = window.FORM && FORM.F[k]; if (!f) return '';
    if (!formOpen()) return '<div class="fcard locked" data-fk="' + k + '" data-tp=",' + f.topics.join(',') + ',"><div class="fc-name">' + f.n + '</div><div class="chips" style="margin:4px 0 0">' + lockChip() + '</div>' + (links || cur ? parLinks(f.topics, cur) : '') + '</div>';
    var h = '<div class="fcard" data-fk="' + k + '" data-tp=",' + f.topics.join(',') + ',"><div class="fc-name">' + f.n + '</div><div class="fc-math">' + fMath(f.f) + '</div>';
    if (f.v && f.v.length) h += '<dl class="fc-vars">' + f.v.map(function (v) { return '<div><dt>' + v[0] + '</dt><dd>' + v[1] + (v[2] && v[2] !== '—' ? ' <span class="fv-u">' + v[2] + '</span>' : '') + '</dd></div>'; }).join('') + '</dl>';
    if (f.alt && f.alt.length) h += '<div class="fc-alt"><span class="fc-k">' + __('Отсюда') + '</span>' + f.alt.map(function (a) { return '<span class="fc-chip">' + fMath(a) + '</span>'; }).join('') + '</div>';
    var fx = window.FEX && (FEX_OK || isStaff()) && FEX[k];
    if (fx) h += fExample(I18N.pick(fx));
    else if (f.ex && typeof f.ex === 'object') h += fExample(f.ex);
    else if (f.ex) h += '<div class="fc-ex"><span class="fc-k">' + __('Пример') + '</span><span>' + fMath(f.ex) + '</span></div>';
    var c = FORM.C[k];
    if (c) h += '<details class="fc-calc"><summary>' + __('Калькулятор') + '</summary><div class="fcalc"><p class="muted small">' + __('Заполните все поля, кроме одного, — пустое посчитается.') + '</p><div class="fc-in">' +
      c.k.map(function (x) { return '<label><span>' + x[1] + '</span><input type="text" inputmode="decimal" autocomplete="off" data-k="' + x[0] + '"></label>'; }).join('') +
      '</div><div class="row"><button type="button" class="btn sm" data-act="fcalc" data-id="' + k + '">' + __('Посчитать') + '</button><button type="button" class="btn ghost sm" data-act="fclear">' + __('Очистить') + '</button></div><div class="fc-out small"></div></div></details>';
    if (links || cur) h += parLinks(f.topics, cur);
    return h + '</div>';
  }
  function rTable(k, links, cur) {
    var r = window.FORM && FORM.R[k]; if (!r) return '';
    var rt = tabTopics(k); if (!formOpen()) return '<div class="rtbl locked" data-tp=",' + rt.join(',') + ',"><h3>' + r.h + '</h3><div class="chips" style="margin:4px 0 0">' + lockChip() + '</div>' + (links || cur ? parLinks(rt, cur) : '') + '</div>';
    var h = '<div class="rtbl" data-tp=",' + tabTopics(k).join(',') + ',"><h3>' + r.h + '</h3><div class="figtbl"><table class="tbl fig"><thead><tr>' + r.head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.rows.map(function (row) { return '<tr>' + row.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (r.note ? '<p class="muted small" style="margin:8px 0 0">' + r.note + '</p>' : '');
    if (links || cur) h += parLinks(tabTopics(k), cur);
    return h + '</div>';
  }
  function formSec(tid) {
    var d = window.FORM && FORM.T[tid]; if (!d || (!d.f.length && !(d.r || []).length)) return '';
    return '<section class="sec" id="s-form"><span class="label">2</span><h2>' + __('Формулы') + '</h2>' + (d.f.length ? '<div class="fcards">' + d.f.map(function (k) { return fCard(k, false, tid); }).join('') + '</div>' : '') +
      ((d.r || []).length ? '<div class="rtbls">' + d.r.map(function (k) { return rTable(k, false, tid); }).join('') + '</div>' : '') + '<p class="muted small" style="margin:12px 0 0"><a class="link" href="#/formulas">' + __('Все формулы общей химии') + ' →</a></p></section>';
  }
  function fNum(x) { if (!isFinite(x)) return '—'; var a = Math.abs(x), t = (a !== 0 && (a < 1e-3 || a >= 1e6)) ? x.toExponential(3) : String(+x.toPrecision(5)); return I18N.lang === 'ru' ? t.replace('.', ',') : t; }
  function pageFormulas() {
    var seen = {}, h = '<span class="label">' + __('Раздел A · Общая химия') + '</span><h1>' + __('Формулы') + '</h1><p class="muted" style="margin-top:8px">' + __('Все формулы общей химии: что означает каждая буква, как выразить нужную величину, пример и калькулятор. Ниже — справочные таблицы.') + '</p>' + lockNote(__('Доступ к формулам и справочным таблицам пока закрыт. Сейчас видны только их названия.')) +
      '<div class="fsearch"><input type="search" id="fsearch" placeholder="' + __('Поиск: pH, моль, Фарадей, ω…') + '" autocomplete="off"><select id="fpar"><option value="">' + __('Все параграфы') + '</option>' + (window.PLAN || []).filter(function (p) { var d = FORM.T[p.id]; return d && (d.f.length || (d.r || []).length); }).map(function (p) { var t = T.filter(function (x) { return x.id === p.id; })[0]; return '<option value="' + p.id + '">§ ' + p.num + (t ? ' — ' + t.title : '') + '</option>'; }).join('') + '</select></div><div class="secnav"><button data-act="scroll" data-id="f-list">' + __('Формулы') + '</button><button data-act="scroll" data-id="f-ref">' + __('Справочные таблицы') + '</button></div><section class="sec" id="f-list">';
    var chap = null, buf = '';
    function flush() { if (buf) h += '<div class="fgroup"><h2>' + chap + '</h2><div class="fcards">' + buf + '</div></div>'; buf = ''; }
    (window.PLAN || []).forEach(function (p) {
      if (p.ch) { flush(); chap = p.ch; }
      var d = FORM.T[p.id]; if (!d) return;
      d.f.forEach(function (k) { if (!seen[k]) { seen[k] = 1; buf += fCard(k, true); } });
    });
    flush();
    h += '</section><section class="sec" id="f-ref"><h2>' + __('Справочные таблицы') + '</h2><div class="rtbls">' + FORM.rorder.map(function (k) { return rTable(k, true); }).join('') + '</div></section>';
    paint(shell('#/formulas', h));
    var inp = document.getElementById('fsearch'), par = document.getElementById('fpar');
    par.onchange = function () { inp.oninput(); };
    inp.oninput = function () {
      var pv = par.value ? ',' + par.value + ',' : '';
      var q = inp.value.trim().toLowerCase(), ws = q.split(/\s+/).filter(Boolean).map(function (w) { return w.length > 4 ? w.slice(0, -1) : w; });
      [].forEach.call(document.querySelectorAll('.fcard,.rtbl'), function (c) { var t = c.textContent.toLowerCase(); c.style.display = ws.every(function (w) { return t.indexOf(w) >= 0; }) && (!pv || (c.dataset.tp || '').indexOf(pv) >= 0) ? '' : 'none'; });
      [].forEach.call(document.querySelectorAll('.fgroup'), function (g) { g.style.display = [].some.call(g.querySelectorAll('.fcard'), function (c) { return c.style.display !== 'none'; }) ? '' : 'none'; });
    };
  }
  /* пример с решением: условие, дано/найти, ход решения по шагам, ответ */
  function exSol(e, i) {
    var h = '<div class="ex exs"><span class="label">' + __('Пример') + ' ' + (i + 1) + '</span><h3>' + e.h + '</h3><p class="exs-task">' + e.task + '</p>';
    var g = e.given && e.given.length;
    h += '<div class="exs-grid' + (g ? '' : ' nog') + '">';
    if (g) h += '<div class="exs-given"><span class="fc-k">' + __('Дано') + '</span><ul>' + e.given.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (e.find ? '<span class="fc-k">' + __('Найти') + '</span><div class="exs-find">' + e.find + '</div>' : '') + '</div>';
    h += '<div class="exs-sol"><span class="fc-k">' + __('Решение') + '</span><ol>' + e.sol.map(function (st) { return '<li>' + (st[0] ? '<span class="st-c">' + st[0] + '</span>' : '') + (st[1] ? '<span class="st-m">' + fMath(st[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol></div></div>';
    return h + '<div class="exs-ans"><span class="fc-k">' + __('Ответ') + '</span><span>' + e.ans + '</span></div></div>';
  }
  function $app_root() { return document.getElementById('app'); }
  function pageTopic(tid) {
    var t = T.filter(function (x) { return x.id === tid; })[0]; if (!t) return go('#/topics'); if (!topicOpen(tid)) return pageTopicClosed(t); if (t.combo) return go('#/topic/' + tid + '/test');
    var pr = prog(ME.id), isRead = pr.read.indexOf(tid) >= 0, own = ME.role === 'student';
    var h = __('<a class="crumb link" href="#/topics">← Все темы</a><span class="label">Тема ') + t.num + (t.status === 'draft' ? __(' · черновик') : '') + '</span><h1>' + t.title + '</h1><p class="muted" style="margin-top:8px">' + t.subtitle + '</p>' + tabsHtml(tid, 'read') + '<div class="row" style="margin:0 0 10px"><button type="button" class="btn ghost sm" id="allfig">' + __(figsOpen() ? 'Скрыть все рисунки' : 'Показать все рисунки') + '</button></div>' +
      '<div class="secnav">' + SECS.filter(function (s) { return s[0] !== 'form' || (window.FORM && FORM.T[tid] && (FORM.T[tid].f.length || (FORM.T[tid].r || []).length)); }).map(function (s) { return '<button data-act="scroll" data-id="s-' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>';
    h += __('<section class="sec" id="s-defs"><span class="label">1</span><h2>Определения</h2><div class="defs">') + t.defs.map(function (d, i) { return __('<div class="def"><span class="dk">Разберём</span><b>') + d.t + '</b><p>' + (d.s ? capFirst(d.d) : d.t + defLink(d.t) + d.d) + '</p>' + figBlk(tid, 'defs', i) + '</div>'; }).join('') + '</div></section>';
    h += formSec(tid);
    h += __('<section class="sec" id="s-expl"><span class="label">2</span><h2>Объяснение</h2>') + t.steps.map(function (s, i) { return '<div class="step"><span class="no">' + (i + 1) + '</span><div class="stb"><h3>' + s.h + '</h3>' + (/^\s*</.test(s.p) ? '<div class="sp">' + s.p + '</div>' : '<p>' + s.p + '</p>') + figBlk(tid, 'steps', i) + '</div></div>'; }).join('') + '</section>';
    var exs = window.EX && EX[tid];
    h += __('<section class="sec" id="s-ex"><span class="label">3</span><h2>Примеры</h2>') + (exs ? exs.map(exSol).join('') : t.examples.map(function (e, i) { return __('<div class="ex"><span class="label">Пример ') + (i + 1) + '</span><h3>' + e.h + '</h3><p style="margin:6px 0 0">' + e.p + '</p>' + figBlk(tid, 'examples', i) + '</div>'; }).join('')) + '</section>';
    h += __('<section class="sec" id="s-img"><span class="label">4</span><h2>Изображения</h2>') + t.figures.map(function (f) { return '<figure class="bf">' + f.html + '<figcaption>' + f.cap + '</figcaption></figure>'; }).join('') + '</section>';
    h += __('<section class="sec" id="s-sum"><span class="label">5</span><div class="summary"><h2>Вывод</h2><ul>') + t.summary.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></section>';
    h += __('<section class="sec" id="s-more"><span class="label">6</span><h2>Дополнительно</h2>') + t.extra.map(function (x, i) { return '<details class="extra"><summary>' + x.h + '</summary><p>' + x.p + '</p>' + figBlk(tid, 'extra', i) + '</details>'; }).join('') + '</section>';
    var gate = READ_GATE && own && !isRead;
    if (gate) {
      rd = { id: tid, scrolled: false, secs: parseInt(sessionStorageGet('cheminy_rt_' + ME.id + '_' + tid) || '0', 10), ok: {}, qs: pickQs(t) };
      h += __('<section class="sec" id="s-ctl"><span class="label">Контроль</span><h2>Два быстрых вопроса по теме</h2><p class="muted small" style="margin:0 0 10px">Ответьте верно на оба вопроса, это покажет, что вы прочитали тему.</p>') + rd.qs.map(function (qi, k) {
        var q = t.test[qi]; return '<div class="card" style="margin-bottom:10px"><b>' + q.q + '</b><div class="ctlopts" style="margin-top:8px">' + q.o.map(function (o, j) { return '<label class="check" style="margin:4px 0"><input type="radio" name="ctl' + k + '" data-ctl="' + k + '" data-j="' + j + '"> <span>' + o + '</span></label>'; }).join('') + '</div><div class="small" id="ctlmsg' + k + '" style="margin-top:6px"></div></div>';
      }).join('') + '</section>';
    }
    h += deeperCard(tid);
    h += (READ_GATE ? '<div class="done-bar"><div>' + (own ? (isRead ? __('<span class="chip ok">Тема отмечена как прочитанная</span>') : __('<b>Дочитали до конца?</b><div class="muted small" id="readchk"></div>')) : __('<span class="muted">Просмотр материала (отметки чтения ведутся только у учеников).</span>')) +
      '</div><div class="row" style="flex:0 0 auto;flex-wrap:nowrap">' + (own && !isRead ? '<button class="btn" id="readbtn" data-act="markRead" data-id="' + tid + __('" disabled>Отметить прочитанной</button>') : '') + '<a class="btn ' + (own && !isRead ? 'ghost' : '') + '" href="#/topic/' + tid + (gate ? '' : '/test') + '"' + (gate ? ' data-act="needRead" data-id="' + tid + '"' : '') + __('>Пройти тест</a></div></div>') : readBar('#/topic/' + tid + '/test')) +  +
      __('<p class="foot-note">Это черновик темы: текст написан как образец, химию ещё проверит учитель.</p>');
    var secNo = 0; h = h.replace(/(<section class="sec" id="s-(?:defs|form|expl|ex|img|sum|more)"><span class="label">)\d+(<\/span>)/g, function (m, a, b) { return a + (++secNo) + b; });
    paint(shell('#/topics', h));
    figAllWire();
    if (gate) readStart();
    if (own && !READ_GATE && !isRead) API.markRead(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
    if (own) API.openTopic(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
  }

  /* ---------- тесты ---------- */
  var TS = window.TESTS, run = null, runTimer = null, resFilter = 'all';
  /* строгий режим тестов: у ученика тест идёт в полном экране под защитой PROCTOR, по настройке администратора — без интернета */
  function strictTest() { return !!ME && ME.role === 'student'; }
  function testOffline() { return true; }   /* все тесты на сайте — только без интернета */
  function testMinutes(tid) { if (tid && isHT(tid)) return HMIN; return (D && D.settings && D.settings.test_minutes) || TS.DEFAULT_MINUTES; }
  function tShell(tid, cur, h, banner) { if (isCT(tid)) return shell(cur === '#/tests' ? '#/' + secOf(tid).toLowerCase() + '/tests' : cur, h, banner); if (!isHT(tid)) return shell(cur, h, banner); var g = hOf(tid).g; return histShell(cur === '#/tests' ? '#/h/' + g + '/tests' : cur, h, g, banner); }
  function pctChip(score, total) {
    var p = total ? score / total * 100 : 0;
    return '<span class="chip pc-' + TS.band(p) + '">' + TS.fmtPct(p) + '</span>';
  }
  function runKey(tid) { return 'cheminy_run_' + ME.id + '_' + tid; }
  function loadRun(tid) { try { var s = localStorage.getItem(runKey(tid)), r = s ? JSON.parse(s) : null; if (r && r.items) r.items = TS.localize(r.items); return r; } catch (e) { return null; } }
  function saveRun() { if (!run) return; try { localStorage.setItem(runKey(run.tid), JSON.stringify(run)); } catch (e) {} }
  function dropRun(tid) { try { localStorage.removeItem(runKey(tid)); } catch (e) {} }
  function leftSec(r) { return Math.max(0, Math.round((new Date(r.started).getTime() + r.limitMin * 60000 - Date.now()) / 1000)); }
  function clock(sec) { var m = Math.floor(sec / 60), s = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function fullDt(iso) { var d = new Date(iso); return d.toLocaleDateString(I18N.loc, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString(I18N.loc, { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
  function topicOf(tid) { if (isET(tid)) { var ea = window.ACAD && ACAD.byN[tid - 400]; return ea ? { id: tid, n: ea.n, num: ea.n, title: __(ea.title) } : null; } if (isCT(tid)) { var ct0 = cById(tid); return ct0 ? { id: tid, n: ct0.n, num: ct0.n, title: ct0.title } : null; } if (isHT(tid)) { var o = hOf(tid), ht = hTopic(o.g, o.n); var ct = H.contents[o.g] && H.contents[o.g][o.n - 1]; return ht || ct ? { id: tid, n: o.n, g: o.g, title: __(ht ? ht.title : ct) } : null; } return T.filter(function (x) { return x.id === tid; })[0]; }
  function attemptsOf(uid, tid) { return D.results.filter(function (r) { return r.user_id === uid && (!tid || r.topic_id === tid); }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }); }
  function attemptRows(list, showTopic) {
    return '<div class="tblwrap"><table class="tbl' + (showTopic ? ' stack' : '') + '"><thead><tr>' + (showTopic ? __('<th>Тема</th>') : '') + __('<th>Начало</th><th>Время</th><th>Баллы</th><th>Результат</th><th></th></tr></thead><tbody>') + list.map(function (r) {
      var t = topicOf(r.topic_id);
      return '<tr>' + (showTopic ? '<td class="sttl">' + (isHT(r.topic_id) ? __('История') + ' · ' : isET(r.topic_id) ? 'E · ' : isCT(r.topic_id) ? secOf(r.topic_id) + ' · ' : '') + tNum(r.topic_id) + '. ' + esc(t ? t.title : '') + '</td>' : '') + '<td data-l="' + __('Начало') + '">' + (r.started_at ? C.fmtDate(r.started_at) : C.fmtDate(r.created_at)) + '</td><td data-l="' + __('Время') + '">' + (r.duration_sec != null ? TS.fmtDur(r.duration_sec) : '—') + '</td><td data-l="' + __('Баллы') + '">' + r.score + __(' из ') + r.total + '</td><td data-l="' + __('Результат') + '">' + pctChip(r.score, r.total) + '</td><td>' + (isET(r.topic_id) ? '<a class="btn sm ghost" href="#/e/' + (window.ACAD && ACAD.byN[r.topic_id - 400] && ACAD.byN[r.topic_id - 400].track ? 't/' : 'a/') + (r.topic_id - 400) + '">' + __('Открыть') + '</a>' : '<a class="btn sm ghost" href="' + resUrl(r.id, r.topic_id) + __('">Разбор</a>')) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }

  function lockNote(t) { return hasSec('A') ? '' : '<div class="notice info lockn">🔒 ' + t + '</div>'; }
  /* тема закрыта: видно название, что в ней есть, и что доступ закрыт */
  function pageTopicClosed(t) {
    var inside = t.combo ? [__('50 задач из книги'), __('тест: 35 задач')] : [__('определения'), __('формулы'), __('объяснение'), __('примеры с решением'), __('рисунки'), __('тест: 35 вопросов')];
    var terms = (t.defs || []).map(function (d) { return d.t; }).filter(Boolean).slice(0, 8);
    var h = '<a class="crumb link" href="#/topics">' + __('← Все темы') + '</a><span class="label">' + (t.combo ? __('Раздел') : __('Тема')) + ' ' + t.num + '</span><h1>' + t.title + '</h1>' + (t.subtitle ? '<p class="muted" style="margin-top:8px">' + t.subtitle + '</p>' : '') +
      '<div class="card lockcard" style="margin-top:22px"><h3>🔒 ' + __('Доступ закрыт') + '</h3>' + LOCKNOTE() + '<p class="muted" style="margin:8px 0 14px">' + __('Эта тема видна в списке, но конспект и тест к ней пока закрыты.') + '</p>' +
      '<span class="fc-k">' + __('Что внутри') + '</span><div class="chips" style="margin:6px 0 14px">' + inside.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div>' +
      (terms.length ? '<span class="fc-k">' + __('Понятия темы') + '</span><div class="chips" style="margin:6px 0 16px">' + terms.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div>' : '') +
      '<div class="row"><a class="btn" href="#/topics">' + __('К списку тем') + '</a><a class="btn ghost" href="#/topic/1">' + __('Открыть тему 1') + '</a></div></div>';
    paint(shell(t.combo ? '#/tests' : '#/topics', h));
  }
  function pageTests() {
    var pr = prog(ME.id);
    var h = __('<span class="label">Проверьте себя</span><h1>Тесты</h1><p class="muted" style="margin:10px 0 24px">35 вопросов, ') + testMinutes() + __(' минут. Разбор сохраняется в кабинете.</p>') + '<div class="tgrid">' +
      T.map(function (t) {
        var b = pr.best[t.id], ready = TS.hasBank(t.id), going = !!loadRun(t.id), lock = READ_GATE && ME.role === 'student' && !t.combo && pr.read.indexOf(t.id) < 0;
        if (!topicOpen(t.id)) return '<a class="tcard locked" href="#/topic/' + t.id + '"><span class="num">' + __('ТЕСТ') + ' ' + t.num + '</span><h3>' + t.title + '</h3><p>' + __('35 вопросов') + '</p><div class="chips">' + lockChip() + '</div></a>';
        if (lock) return '<a class="tcard" href="#/topic/' + t.id + '" data-act="needRead" data-id="' + t.id + __('" style="opacity:.8"><span class="num">ТЕСТ ') + t.num + '</span><h3>' + t.title + __('</h3><p>Тест откроется после чтения темы.</p><span class="chip warn">Закрыто: сначала прочитайте тему ') + t.num + '</span></a>';
        return '<a class="tcard" href="#/topic/' + t.id + __('/test"><span class="num">ТЕСТ ') + t.num + '</span><h3>' + t.title + '</h3><p>' + (ready ? __('35 вопросов · ') + testMinutes() + __(' мин') : __('Банк вопросов готовится')) + '</p><div class="chips">' +
          (going ? __('<span class="chip warn">тест начат</span>') : '') + (b ? pctChip(b.score, b.total) + __('<span class="chip">попыток: ') + pr.att[t.id] + '</span>' : (ready ? __('<span class="chip">ещё не проходили</span>') : '')) + '</div></a>';
      }).join('') + '</div>';
    paint(shell('#/tests', h));
  }

  /* страница перед тестом: правила и история попыток */
  function pageTestIntro(tid) {
    var t = topicOf(tid); if (!t) return go(isCT(tid) ? '#/' + secOf(tid).toLowerCase() : isHT(tid) ? '#/h' : '#/tests');
    if (!topicOpen(tid)) return isCT(tid) ? pageInorgClosed(cById(tid)) : pageTopicClosed(t);
    if (isLocked(tid)) { go(tUrl(tid)); needReadToast(tNum(tid)); return; }
    var ready = TS.hasBank(tid), going = loadRun(tid), mins = testMinutes(tid);
    var h = (isCombo(tid) ? '<a class="crumb link" href="#/topics">' + __('← Все темы') + '</a><span class="label">' + __('Раздел ') + tNum(tid) + ' · ' + __('только тест') + '</span>' : '<a class="crumb link" href="' + tUrl(tid) + __('">← К теме ') + tNum(tid) + __('</a><span class="label">Тема ') + tNum(tid) + '</span>') + '<h1>' + t.title + '</h1>' + tabsHtml(tid, 'test');
    if (!ready) { paint(tShell(tid, '#/tests', h + __('<div class="card"><h3>Банк вопросов готовится</h3><p class="muted" style="margin:8px 0 0">Тест по этой теме появится после проверки вопросов.</p></div>'))); return; }
    if (going && leftSec(going) <= 0) { run = going; finishRun(true); return; }
    var combo = isCombo(tid);
    /* комбинированный раздел без конспекта: чтобы база приняла результат, ученику при открытии теста ставится отметка «прочитано» */
    if ((combo || !READ_GATE) && ME.role === 'student' && !wasRead(ME.id, tid)) API.markRead(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
    if (isHT(tid)) h += __('<div class="card testrules"><h3>Прочитайте правила перед началом</h3><ul class="rules">') + histRules(tid, mins); else if (isCT(tid)) h += '<div class="card testrules"><h3>' + __('Прочитайте правила перед началом') + '</h3><ul class="rules">' + inorgRules(tid, mins); else
    h += '<div class="card testrules"><h3>' + __('Перед началом') + '</h3><ul class="rules">' +
      '<li><b>' + __('35 вопросов') + ' · ' + __('80 баллов') + ' · ' + mins + ' ' + __('мин') + '</b></li>' +
      (combo ? '<li>' + __('Задачи из книги: 35 из 50, каждая попытка разная.') + '</li>' : '') +
      '<li>' + __('Таймер не останавливается. Когда время выйдет, засчитается то, что успели.') + '</li>' +
      '<li>' + __('Ответ можно менять до конца теста. После — разбор ошибок.') + '</li></ul>';
    if (strictTest()) h += '<div class="notice warn" style="margin-top:12px"><ul style="margin:0 0 0 18px"><li>' + __('Только полный экран. Выход, другое приложение, копирование — нарушения.') + '</li>' +
      (testOffline() ? '<li>' + __('✈ Перед началом включите авиарежим.') + '</li>' : '') +
      '<li>' + __('3 нарушения — тест завершится.') + '</li></ul></div>';
    if (going) {
      h += __('<div class="notice info" style="margin-top:14px">У вас есть начатый тест. Осталось ') + clock(leftSec(going)) + '.</div><div class="row" style="margin-top:14px"><button class="btn" data-act="runResume" data-id="' + tid + __('">Продолжить тест</button></div>');
    } else {
      h += '<label class="check" style="margin-top:16px"><input type="checkbox" id="rulesok"> <span>' + __('Понятно, готов(а) начать') + '</span></label><div class="row" style="margin-top:14px"><button class="btn" id="startbtn" data-act="runStart" data-id="' + tid + '" disabled>' + __('Начать тест') + '</button></div>';
    }
    h += '</div>';
    var list = attemptsOf(ME.id, tid);
    if (list.length) h += __('<div class="card"><h3>Ваши попытки</h3><div style="margin-top:10px">') + attemptRows(list, false) + '</div></div>';
    paint(tShell(tid, '#/tests', h));
  }

  function startRun(tid, offline) {
    var items = TS.build(tid);
    run = { tid: tid, items: items, answers: {}, cur: 1, started: new Date().toISOString(), limitMin: testMinutes(tid), strict: strictTest(), offline: !!offline, strikes: 0, events: [] };
    saveRun(); go(tUrl(tid, 'run'));
  }

  function answeredCount() { return run.items.filter(isAnswered).length; }
  /* Тест в классическом виде: один вопрос на экране, «Назад» и «Дальше», без меню сайта и сетки номеров. */
  function isAnswered(it) { var a = run.answers[it.n]; return it.kind === 'closed' ? (a !== undefined && a !== null) : (a || []).some(function (x) { return String(x || '').trim(); }); }
  function pageRun(tid) {
    if (!topicOpen(tid)) return go(tUrl(tid));
    if (!run || run.tid !== tid) { run = loadRun(tid); if (!run) return go(tUrl(tid, 'test')); }
    if (leftSec(run) <= 0) return finishRun(true);
    var t = topicOf(tid), total = run.items.length, it = run.items[run.cur - 1], a = run.answers[it.n], lv = { 1: __('лёгкий'), 2: __('средний'), 3: __('сложный') }, last = it.n === total;
    var pts = it.points + ' ' + C.plural(it.points, [__('балл'), __('балла'), __('баллов')]);
    var h = '<div class="tshell">' +
      '<header class="tbar"><div class="tb-t"><span class="label">' + (isCombo(tid) ? __('Раздел') : __('Тема')) + ' ' + tNum(tid) + ' · ' + __('Тест') + '</span><b class="rt">' + esc(t.title) + '</b></div>' +
      '<div class="tb-r">' + (isHT(tid) ? langTopHist() : langTop()) + (run.strict ? '<span class="muted small">' + __('Нарушения') + ' <span id="tstr" class="chip ' + (run.strikes ? 'bad' : 'ok') + '">' + (run.strikes || 0) + ' / ' + EXIT_LIMIT + '</span></span>' + (run.offline ? '<span class="chip">✈ ' + __('без интернета') + '</span>' : '') : '') + '<span class="timer" id="timer">' + clock(leftSec(run)) + '</span></div></header>' +
      '<div class="tprog" aria-hidden="true"><i style="width:' + pct(it.n, total) + '%"></i></div>' +
      '<div class="tmeta"><b>' + __('Вопрос') + ' ' + it.n + ' ' + __('из') + ' ' + total + '</b><span id="runans">' + __('Отвечено:') + ' ' + answeredCount() + ' ' + __('из') + ' ' + total + '</span></div>' +
      '<div class="card quiz nocopy' + (isCT(tid) ? ' cquiz' : '') + '"><div class="qhead"><span class="chip ' + (it.kind === 'open' ? 'brand' : '') + '">' + (it.kind === 'open' ? (isCT(tid) ? __('задача · ') : __('открытый · ')) + pts : (isCT(tid) ? __('карточка') : lv[it.level]) + ' · ' + pts) + '</span></div><div class="q">' + qHtml(it.text) + '</div>';
    if (it.kind === 'closed') {
      h += '<div class="opts' + (isCT(tid) ? ' copts' : '') + '">' + it.opts.map(function (o, i) { return '<button class="opt' + (a === i ? ' sel' : '') + '" data-act="pickAns" data-i="' + i + '" aria-pressed="' + (a === i) + '"><span class="ol">' + __('АБВГ')[i] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>';
    } else {
      h += (isHT(tid) ? '<p class="muted small" style="margin:-6px 0 12px">' + __('Впишите ответ в каждое поле. Пишите коротко: год, имя, город или термин.') + '</p><div class="oparts">' : __('<p class="muted small" style="margin:-6px 0 12px">Впишите ответ в каждое поле. Числа можно писать с запятой или точкой, степени как 10^23.</p><div class="oparts">')) + it.parts.map(function (p, i) {
        return '<label class="field"><span>' + esc(p.label) + '</span><input data-oq="' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc((a && a[i]) || '') + '"></label>';
      }).join('') + '</div>';
    }
    h += '</div><div class="runnav"><button class="btn ghost" data-act="goq" data-n="' + (it.n - 1) + '"' + (it.n === 1 ? ' disabled' : '') + '>' + __('← Назад') + '</button>' +
      (last ? '<button class="btn" data-act="runFinish">' + __('Завершить тест') + '</button>' : '<button class="btn" data-act="goq" data-n="' + (it.n + 1) + '">' + __('Дальше →') + '</button>') + '</div>' +
      (last ? '' : '<div class="tfoot"><button class="btn ghost sm" data-act="runFinish">' + __('Завершить тест') + '</button></div>') + '</div>';
    paint(h);
    document.body.classList.add('test-mode');
    clearInterval(runTimer);
    runTimer = setInterval(tick, 1000);
    if (run.strict) runProc();
  }
  var procPending = null;
  function runStrikeChip() { var b = document.getElementById('tstr'); if (b && run) { b.textContent = (run.strikes || 0) + ' / ' + EXIT_LIMIT; b.className = 'chip ' + (run.strikes ? 'bad' : 'ok'); } }
  /* защита теста: те же правила, что на экзамене; журнал нарушений хранится в попытке и виден учителю, родителю и ученику */
  function runProc() {
    var a = PROCTOR.active(); if ((a && a.runId === run.started) || procPending === run.started) return;
    var r0 = run, resumed = !!run.beat, gap = resumed ? Date.now() - run.beat : 0; procPending = run.started;
    var begin = function () {
      procPending = null; if (run !== r0) return;
      PROCTOR.start({ kind: 'test', runId: run.started, user: ME.id, exam: 't' + run.tid, name: nm(ME), code: String(ME.id).slice(-4).toUpperCase(), strikes: run.strikes || 0, limit: EXIT_LIMIT, resumed: resumed, offline: !!run.offline,
        report: function (kind, detail, strike) { if (run === r0) { (run.events = run.events || []).push({ at: new Date().toISOString(), kind: kind, detail: detail || '', strike: !!strike }); if (run.events.length > 300) run.events.splice(0, 100); saveRun(); } return Promise.resolve(); },
        onStrike: function (n) { if (run !== r0) return; run.strikes = n; saveRun(); runStrikeChip(); },
        onUnload: function () { if (run === r0) { run.beat = Date.now(); saveRun(); } },
        onEnd: function () { if (run !== r0) return; toast(__('Работа завершена из-за нарушений. Решённые ответы засчитаны.')); finishRun(false, true); },
        ping: function () { if (run === r0) { run.beat = Date.now(); saveRun(); } } });
      if (resumed) { if (gap > 15000) PROCTOR.violation('reopened', Math.round(gap / 1000) + 's'); else PROCTOR.note('reloaded', Math.round(gap / 1000) + 's'); }
      run.beat = Date.now(); saveRun();
    };
    /* тест без интернета открыт заново с включённым интернетом: сначала просим выключить */
    if (run.offline) PROCTOR.netCheck().then(function (on) { if (!on) return begin(); PROCTOR.gate({ label: __('Продолжение теста') }).then(begin, function () { procPending = null; go(tUrl(r0.tid, 'test')); }); });
    else begin();
  }
  function tick() {
    if (!run || !/\/run$/.test(location.hash)) { clearInterval(runTimer); return; }
    var s = leftSec(run), el = document.getElementById('timer');
    if (el) { el.textContent = clock(s); el.classList.toggle('low', s <= 300); }
    if (s <= 0) { clearInterval(runTimer); toast(__('Время вышло. Тест завершён.')); finishRun(true); }
  }
  function refreshSq() { var c = document.getElementById('runans'); if (c) c.textContent = __('Отвечено:') + ' ' + answeredCount() + ' ' + __('из') + ' ' + run.items.length; }

  function finishRun(timeout, left, netOk) {
    if (!run) return;
    if (run.finishing && !netOk) return;
    clearInterval(runTimer);
    if (run.strict && PROCTOR.active()) {
      /* работа без интернета: перед отправкой просим включить интернет; включение здесь уже не нарушение */
      if (run.offline && !netOk) {
        run.finishing = true; saveRun(); PROCTOR.allowNet();
        PROCTOR.waitOnline({ title: timeout ? __('Время вышло') : left ? __('Работа завершена из-за нарушений') : __('Включите интернет'), text: __('Ответы сохранены на этом устройстве. Выключите авиарежим (включите Wi‑Fi или мобильные данные) — результат сохранится сам.') })
          .then(function () { finishRun(timeout, left, true); });
        return;
      }
      run.proc = { strikes: PROCTOR.strikes(), limit: EXIT_LIMIT, offline: !!run.offline, events: (run.events || []).slice(-200) };
      PROCTOR.stop();
    }
    var r = run, now = new Date(), startedMs = new Date(r.started).getTime();
    var g = TS.grade(r.items, r.answers, {});
    var dur = Math.min(Math.round((now.getTime() - startedMs) / 1000), r.limitMin * 60);
    var finished = timeout ? new Date(startedMs + r.limitMin * 60000).toISOString() : now.toISOString();
    if (timeout) dur = r.limitMin * 60;
    API.saveAttempt({ topic_id: r.tid, score: g.score, total: g.max, started_at: r.started, finished_at: finished, duration_sec: dur, limit_min: r.limitMin, detail: { items: r.items, answers: r.answers, overrides: {}, timeout: !!timeout, left: !!left, exits: r.proc ? r.proc.strikes : (r.exits || 0), proc: r.proc || null } })
      .then(function (id) { dropRun(r.tid); run = null; return API.loadAll().then(function (d) { D = d; ME = d.me; go(resUrl(id, r.tid)); }); })
      .catch(function (e) { if (run) run.finishing = false; toast(API.niceError(e) + __(' Ответы сохранены на этом устройстве, попробуйте завершить ещё раз.')); });
  }

  /* разбор попытки: ученик, родитель, учитель и администратор видят одно и то же */
  function pageResult(rid) {
    var r = D.results.filter(function (x) { return x.id === rid; })[0];
    if (!r) return go('#/');
    if (isHT(r.topic_id) !== inHist()) return go(resUrl(rid, r.topic_id));
    var fo = r.detail && r.detail.items ? firstOpen(r.detail.items) : 0;
    var own = r.user_id === ME.id, s = pById(r.user_id), t = topicOf(r.topic_id), d = r.detail, canEdit = isStaff() && !own;
    if (d && d.items) d = Object.assign({}, d, { items: TS.localize(d.items) });
    var hideUn = true;   /* в разборе только вопросы, на которые ученик ответил (для всех ролей) */
    var back = own ? tUrl(r.topic_id, 'test') : (ME.role === 'parent' ? '#/' : isHT(r.topic_id) ? '#/h/student/' + r.user_id : '#/view/student/' + r.user_id);
    var banner = own ? '' : __('<div class="banner"><span>Разбор теста ученика: ') + esc(nm(s)) + '. ' + (canEdit ? __('Открытые ответы можно пересмотреть.') : __('Только чтение.')) + '</span><a class="btn sm" href="' + back + __('">Назад</a></div>');
    var h = (own ? '<a class="crumb link" href="' + back + __('">← К тесту</a>') : '') + (isCombo(r.topic_id) ? '<span class="label">' + __('Результат теста · раздел ') : __('<span class="label">Результат теста · тема ')) + tNum(r.topic_id) + '</span><h1>' + esc(t ? t.title : '') + '</h1>';
    var g = d ? TS.grade(d.items, d.answers, d.overrides || {}) : null;
    var score = g ? g.score : r.score, max = g ? g.max : r.total, p = max ? score / max * 100 : 0;
    var dur = r.duration_sec != null ? r.duration_sec : null;
    h += '<div class="card resbig"><div class="rbtop"><div class="score">' + score + __('<small> из ') + max + '</small></div><span class="chip big pc-' + TS.band(p) + '">' + TS.fmtPct(p) + '</span></div>' +
      __('<div class="reslist"><div><span>Начало</span><b>') + (r.started_at ? fullDt(r.started_at) : '—') + __('</b></div><div><span>Окончание</span><b>') + (r.finished_at ? fullDt(r.finished_at) : '—') + '</b></div>' +
      __('<div><span>Потрачено времени</span><b>') + (dur != null ? TS.fmtDur(dur, true) + (r.limit_min ? __(' из ') + r.limit_min + __(' мин') : '') : '—') + __('</b></div><div><span>Как завершён</span><b>') + (d && d.left ? __('Вышел во время теста') : d && d.timeout ? __('по истечении времени') : __('учеником')) + '</b></div></div>';
    if (g) {
      var lv = [[__('Лёгкие'), 1], [__('Средние'), 2], [__('Сложные'), 3]];
      h += '<div class="stats" style="margin-top:18px">' + lv.map(function (x) { return '<div class="stat"><div class="n">' + g.byLevel[x[1]].got + __(' <small>из ') + g.byLevel[x[1]].max + '</small></div><div class="t">' + x[0] + __(' (закрытые)</div></div>'); }).join('') +
        (d.items.some(function (x) { return x.kind === 'open'; }) ? '<div class="stat"><div class="n">' + g.open + __(' <small>из ') + (g.openMax || TS.OPEN_MAX) + __('</small></div><div class="t">Открытые вопросы</div></div>') : '') + '</div>';
    } else h += __('<div class="notice info" style="margin-top:14px">Для этой попытки подробного разбора нет.</div>');
    h += '</div>';
    if (d && d.proc) {
      var pv = d.proc.events || [], pst = pv.filter(function (x) { return x.strike; }), soft = pv.filter(function (x) { return !x.strike && !EVQUIET[x.kind]; });
      h += '<div class="card"><h3>' + __('Защита теста') + '</h3><div class="chips" style="margin:8px 0">' + '<span class="chip">' + __('полный экран') + '</span>' + (d.proc.offline ? '<span class="chip">✈ ' + __('без интернета') + '</span>' : '') +
        '<span class="chip ' + (d.proc.strikes ? 'bad' : 'ok') + '">' + __('Нарушения') + ': ' + d.proc.strikes + ' / ' + (d.proc.limit || EXIT_LIMIT) + '</span>' + (soft.length ? '<span class="chip warn">' + __('попыток:') + ' ' + soft.length + '</span>' : '') + '</div>' +
        (pst.length || soft.length ? '<details' + (pst.length ? ' open' : '') + '><summary>' + __('Журнал событий') + '</summary><div class="small" style="margin-top:8px">' + pv.filter(function (x) { return !EVQUIET[x.kind] || x.strike; }).map(function (x) { return '<div' + (x.strike ? ' style="color:var(--coral);font-weight:700"' : '') + '>' + evTime(x.at) + ' · ' + esc(x.kind === 'left_page' ? __('Вышел со страницы теста') : evLabel(x.kind)) + (x.detail ? ' <span class="muted">(' + esc(evDetail(x)) + ')</span>' : '') + '</div>'; }).join('') + '</div></details>' : '<p class="muted small" style="margin:0">' + __('Нарушений не было.') + '</p>') + '</div>';
    }
    if (g) {
      var shownRows = g.rows.filter(function (x) { return !hideUn || x.answered; }), wrongN = shownRows.filter(function (x) { return !x.ok; }).length, hiddenN = g.rows.length - shownRows.length;
      /* квадратики: закрытые 1–30 ровной сеткой по 10 в ряд, открытые 31–35 отдельным рядом точно под ними */
      var sqBtn = function (row) {
        var st = row.ok ? 'ok' : (row.kind === 'open' && (row.right || row.got) > 0 ? 'part' : (row.answered ? 'no' : 'skip'));
        if (hideUn && !row.answered) return '<button class="sq skip" disabled aria-label="' + __('Вопрос ') + row.n + ': ' + __('нет ответа') + '">' + row.n + '</button>';
        return '<button class="sq ' + st + '" data-act="scroll" data-id="rq' + row.n + __('" aria-label="Вопрос ') + row.n + ': ' + ({ ok: __('верно'), part: __('частично'), no: __('неверно'), skip: __('нет ответа') })[st] + '">' + row.n + '</button>';
      };
      var cRows = g.rows.filter(function (x) { return x.kind === 'closed'; }), oRows = g.rows.filter(function (x) { return x.kind === 'open'; });
      h += '<div class="resqs">' +
        (cRows.length ? '<div class="sqg"><div class="sqgl">' + __('Закрытые вопросы') + ' · ' + cRows[0].n + '–' + cRows[cRows.length - 1].n + '</div><div class="sqgrid">' + cRows.map(sqBtn).join('') + '</div></div>' : '') +
        (oRows.length ? '<div class="sqg"><div class="sqgl">' + __('Открытые вопросы') + ' · ' + oRows[0].n + '–' + oRows[oRows.length - 1].n + '</div><div class="sqgrid">' + oRows.map(sqBtn).join('') + '</div></div>' : '') +
      '</div>' + __('<p class="muted small" style="margin:0 0 14px"><span class="lgi"><span class="lg ok"></span> верно</span> <span class="lgi"><span class="lg part"></span> частично</span> <span class="lgi"><span class="lg no"></span> неверно</span> <span class="lgi"><span class="lg skip"></span> нет ответа</span></p>');
      h += __('<div class="sec-h rsh"><h2>Разбор по вопросам</h2><div class="tabs" style="margin:0"><a class="') + (resFilter === 'all' ? 'on' : '') + __('" href="javascript:void 0" data-act="resFilter" data-v="all">Все (') + shownRows.length + ')</a><a class="' + (resFilter === 'bad' ? 'on' : '') + __('" href="javascript:void 0" data-act="resFilter" data-v="bad">Только ошибки (') + wrongN + ')</a></div></div>';
      if (hiddenN > 0) h += '<div class="notice info" style="margin-bottom:14px">' + (own ? __('Вопросы, на которые вы не ответили, не показываются в разборе: ') : __('Вопросы, на которые ученик не ответил, не показываются в разборе: ')) + hiddenN + '.</div>';
      d.items.forEach(function (it, i) {
        var row = g.rows[i]; if (hideUn && !row.answered) return; if (resFilter === 'bad' && row.ok) return;
        var st = row.ok ? 'ok' : (row.kind === 'open' && (row.right || row.got) > 0 ? 'part' : (row.answered ? 'no' : 'skip')), a = d.answers[it.n];
        var stTxt = { ok: __('верно'), part: __('частично'), no: __('неверно'), skip: __('нет ответа') }[st];
        h += '<div class="card rq nocopy ' + st + '" id="rq' + it.n + '"><div class="rqh"><span class="rqn">' + it.n + '</span><span class="chip ' + (st === 'ok' ? 'ok' : st === 'no' ? 'bad' : st === 'part' ? 'pc-y' : '') + '">' + stTxt + ' · ' + row.got + __(' из ') + row.max + '</span><span class="muted small">' + (it.kind === 'open' ? __('открытый вопрос') : ({ 1: __('лёгкий'), 2: __('средний'), 3: __('сложный') })[it.level]) + '</span></div><div class="rqt">' + qHtml(it.text) + '</div>';
        if (it.kind === 'closed') {
          h += '<div class="ropts">' + it.opts.map(function (o, k) {
            var mine = a === k, right = k === it.right;
            return '<div class="ro' + (right ? ' right' : (mine ? ' wrong' : '')) + '"><span class="ol">' + __('АБВГ')[k] + '</span><span>' + esc(o) + '</span>' + (mine ? __('<em>ответ ученика</em>') : '') + (right ? __('<em>верный ответ</em>') : '') + '</div>';
          }).join('') + '</div>' + (a == null ? __('<p class="muted small">Ответ не выбран.</p>') : '') + __('<div class="explain"><b>Объяснение. </b>') + esc(it.explain) + '</div>';
        } else {
          h += '<div class="rparts">' + it.parts.map(function (pt, k) {
            var ok = row.parts[k], key = it.n + '.' + k, given = (a && a[k]) || '', ov = d.overrides && d.overrides.hasOwnProperty(key);
            return '<div class="rp ' + (ok ? 'right' : 'wrong') + '"><div class="rpl">' + esc(pt.label) + __('</div><div>Ответ: <b>') + (String(given).trim() ? esc(given) : '—') + __('</b></div><div class="muted small">Верно: ') + esc(__(pt.accept[0])) + (ov ? __(' · изменено учителем') : '') + '</div>' +
              (canEdit ? '<button class="btn sm ghost" data-act="ovr" data-id="' + r.id + '" data-k="' + key + '" data-v="' + (ok ? '0' : '1') + '">' + (ok ? __('Снять балл') : __('Засчитать')) + '</button>' : '') + '</div>';
          }).join('') + '</div>';
        }
        h += '</div>';
      });
    }
    paint(tShell(r.topic_id, own ? '#/tests' : (ME.role === 'parent' ? '#/' : '#/admin'), h, banner));
  }

  /* ---------- панель администратора и учителя ---------- */
  function studentsOnly() { return D.profiles.filter(function (p) { return p.role === 'student'; }); }
  /* последняя оплата обучения и до какого числа открыты разделы — в списке учеников у администратора и менеджера */
  function payCell(s) {
    var t = periodFor(s.id) || lastTu(s.id); if (!t) return '<span class="chip">' + __('нет оплат') + '</span>';
    var left = Math.ceil((tms(t.ends_at) - Date.now()) / 864e5);
    return '<div class="paycell"><span title="' + esc(__('Оплачено') + ' ' + dmy(t.paid_on + 'T12:00:00') + ' · ' + sumF(t.amount)) + '">' + __('по') + ' ' + lastDay(t.ends_at) + '</span> ' + (left > 0 ? '<span class="chip ' + (left <= 5 ? 'warn' : 'ok') + '">' + left + ' ' + __('дн.') + '</span>' : '<span class="chip bad">' + __('закончился') + '</span>') + '</div>';
  }
  function stRow(s) {
    var pr = prog(s.id), ag = C.ago(s.last_seen), l = pr.last;
    return '<tr><td class="nm"><b>' + esc(nm(s)) + '</b><span>' + esc(s.email) + '</span></td><td>' + (s.group_id ? esc(gName(s.group_id)) : __('<span class="chip warn">без группы</span>')) + (canBill() && D.bill ? '</td><td>' + payCell(s) : '') + '</td><td class="mono">' + pr.read.length + __(' из ') + N + '</td><td class="mono">' + (l ? l.score + __(' из ') + l.total : __('нет')) + '</td><td class="' + (ag.stale ? 'stale' : '') + '">' + ag.text + '</td><td><a class="btn sm ghost" href="#/view/student/' + s.id + __('">Открыть</a></td></tr>');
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
  function stBody() { var l = filteredStudents(); return l.length ? l.map(stRow).join('') : __('<tr><td colspan="6" class="muted">Никого не найдено.</td></tr>'); }
  function pageAdminStudents() {
    var unassigned = studentsOnly().filter(function (s) { return !s.group_id && (!canBill() || isApproved(s)); }), canGrp = D.groups.length > 0, canPh = ME.role === 'admin' || isMgr() || (ME.role === 'teacher' && (ME.teacher_all || D.teacherGroups.length));
    var opts = D.groups.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
    var h = '<span class="label">' + (ME.role === 'admin' ? __('Панель администратора') : isMgr() ? __('Панель менеджера') : __('Панель учителя')) + __('</span><h1>Ученики</h1>') + (ME.role === 'admin' ? tgNotice() : '') + approvalCard();
    if (unassigned.length) {
      var rowU = function (s) {
        var ps = phoneState(s), chip = ps === 'ok' ? '<span class="chip ok">' + __('телефон подтверждён') + ' ' + esc(phoneFmt(s.phone)) + '</span>' : ps === 'manual' ? '<span class="chip warn">' + __('просит ручное подтверждение') + ' ' + esc(phoneFmt(s.phone_pending)) + '</span>' : '<span class="chip">' + __('телефон не подтверждён') + '</span>';
        return '<div class="listrow"><div class="nm"><b>' + esc(nm(s)) + '</b><div class="muted small">' + esc(s.email) + '</div></div><div class="nst-chips">' + chip + '</div><div class="acts">' +
          (ps === 'manual' && canPh ? '<button class="btn sm ghost" data-act="phoneApprove" data-id="' + s.id + '" data-v="1">' + __('Подтвердить телефон') + '</button><button class="btn sm ghost" data-act="phoneApprove" data-id="' + s.id + '" data-v="0">' + __('Отклонить') + '</button>' : '') +
          (canGrp ? '<select aria-label="' + __('Группа') + '">' + opts + '</select><button class="btn sm" data-act="addToGroup" data-id="' + s.id + '">' + __('Добавить в группу') + '</button>' : '') + '</div></div>';
      };
      var phOk = unassigned.filter(function (s) { return s.phone_verified_at; }).length;
      h += __('<div class="card hl" style="margin:18px 0"><h3>Новые ученики без группы (') + unassigned.length + __(')</h3><p class="muted small" style="margin:4px 0 0">Телефон подтвердили: ') + phOk + __(' из ') + unassigned.length + '.</p>' +
        (ME.role === 'admin' && !D.groups.length ? __('<div class="notice info" style="margin-top:12px">Сначала создайте группу в разделе «Группы».</div>') : '') +
        (ME.role === 'teacher' && !canGrp ? __('<div class="notice info" style="margin-top:12px">Добавлять учеников в группы можно только с правом от администратора. Вы видите новых учеников, но группу назначить не можете.</div>') : '') +
        clipList('unassigned', unassigned.map(rowU)) + '</div>';
    }
    h += __('<div class="card" style="margin-top:18px"><div class="toolbar"><input id="fq" type="search" placeholder="Поиск по имени или почте" value="') + esc(filt.q) + __('"><select id="fg"><option value="">Все группы</option>') + opts + '<option value="none"' + (filt.g === 'none' ? ' selected' : '') + __('>Без группы</option></select><select id="fs"><option value="name">По имени</option><option value="seen"') + (filt.sort === 'seen' ? ' selected' : '') + __('>Давно не заходили</option><option value="read"') + (filt.sort === 'read' ? ' selected' : '') + __('>Больше прочитано</option></select></div>') +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>' + __('Ученик') + '</th><th>' + __('Группа') + '</th>' + (canBill() && D.bill ? '<th>' + __('Оплата') + '</th>' : '') + '<th>' + __('Прочитано тем') + '</th><th>' + __('Последний тест') + '</th><th>' + __('Заходил') + '</th><th></th></tr></thead><tbody id="stb">' + stBody() + '</tbody></table></div></div>';
    paint(shell('#/admin', h));
    var g = document.getElementById('fg'); if (g && filt.g && filt.g !== 'none') g.value = filt.g;
  }
  function pageAdminParents() {
    var ps = D.profiles.filter(function (p) { return p.role === 'parent'; });
    var h = __('<span class="label">Панель</span><h1>Родители</h1><div class="card" style="margin-top:18px"><div class="tblwrap"><table class="tbl"><thead><tr><th>Родитель</th><th>Дети</th><th>Заходил</th><th></th></tr></thead><tbody>') + (ps.length ? ps.map(function (p) {
      var ag = C.ago(p.last_seen), ls = D.links.filter(function (l) { return l.parent_id === p.id; });
      return '<tr><td class="nm"><b>' + esc(nm(p)) + '</b><span>' + esc(p.email) + '</span>' + (p.phone ? '<span><a href="tel:' + esc(String(p.phone).replace(/[^\d+]/g, '')) + '">' + esc(phoneFmt(p.phone)) + '</a></span>' : '') + '</td><td>' + (ls.length ? ls.map(function (l) { var s = pById(l.student_id); return esc(shortNm(s)) + ' <span class="chip ' + (l.status === 'approved' ? 'ok' : l.status === 'rejected' ? 'bad' : 'warn') + '">' + { approved: __('подтверждён'), pending: __('ждёт'), rejected: __('отклонён') }[l.status] + '</span>'; }).join('<br>') : __('<span class="muted">не указан</span>')) + '</td><td class="' + (ag.stale ? 'stale' : '') + '">' + ag.text + '</td><td><div class="acts">' + (ME.role === 'admin' ? '<button class="btn sm" data-act="dmStudent" data-u="' + p.id + __('">Написать родителю</button>') : '') + '<a class="btn sm ghost" href="#/view/parent/' + p.id + __('">Открыть</a></div></td></tr>');
    }).join('') : __('<tr><td colspan="4" class="muted">Родителей пока нет.</td></tr>')) + '</tbody></table></div></div>';
    /* запросы родителей: новые — сверху, над списком; если новых нет — ниже списка */
    var rq = isStaff() && ME.role !== 'manager' ? parentRequestsHtml() : null;
    if (rq && rq.pending) { var at = h.indexOf('<div class="card" style="margin-top:18px">'); h = h.slice(0, at) + rq.html + '<div class="sec-h"><h2>' + __('Все родители') + '</h2></div>' + h.slice(at) + rq.links; }
    else if (rq) h += rq.html + rq.links;
    paint(shell('#/admin/parents', h));
  }

  function pageAdminMusic() {
    var us = D.profiles.filter(function (p) { return p.music_url; });
    var h = __('<span class="label">Панель администратора</span><h1>Музыка пользователей</h1><p class="muted" style="margin:8px 0 16px;max-width:640px">Здесь видны ссылки на музыку, которые указали пользователи. Если ссылка неуместна, нажмите «Убрать ссылку»: музыка у этого человека выключится.</p><div class="card">') +
      (us.length ? us.map(function (p) { return '<div class="listrow"><div class="nm"><b>' + esc(nm(p)) + '</b><div class="muted small" style="word-break:break-all"><a href="' + esc(p.music_url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.music_url) + '</a></div></div><div class="acts"><button class="btn sm danger" data-act="musicClear" data-id="' + p.id + __('">Убрать ссылку</button></div></div>'); }).join('') : __('<p class="muted" style="margin:0">Сейчас никто не указал свою музыку.</p>')) + '</div>';
    paint(shell('#/admin/music', h));
  }
  function pageAdminChanges() {
    var cs = D.changes.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }), pend = cs.filter(function (c) { return c.status === 'pending'; }), rest = cs.filter(function (c) { return c.status !== 'pending'; });
    var cat = function (c) { var u = pById(c.user_id); return u ? ({ teacher: __('Учителя'), student: __('Ученики'), parent: __('Родители'), admin: __('Другие') }[u.role] || __('Другие')) : __('Другие'); };
    var row = function (c, act) {
      var u = pById(c.user_id), st = { pending: ['warn', __('ждёт')], approved: ['ok', __('одобрено, почта ждёт подтверждения')], done: ['ok', __('применено')], rejected: ['bad', __('отклонено')] }[c.status];
      var diff = function (a, b, l) { return a === b ? '' : '<div><span class="muted small">' + l + ':</span> ' + esc(a || '—') + ' → <b>' + esc(b) + '</b></div>'; };
      return '<div class="listrow"><div class="nm"><b>' + esc(nm(u)) + '</b> <span class="chip">' + cat(c) + '</span>' + diff(c.old_first, c.new_first, __('Имя')) + diff(c.old_last, c.new_last, __('Фамилия')) + diff(c.old_email, c.new_email, __('Почта')) + '<span class="muted small">' + C.fmtDate(c.created_at) + '</span></div><div class="acts">' + (act ? '<button class="btn sm" data-act="chgYes" data-id="' + c.id + __('">Одобрить</button><button class="btn sm ghost" data-act="chgNo" data-id="') + c.id + __('">Отклонить</button>') : '<span class="chip ' + st[0] + '">' + st[1] + '</span>') + '</div></div>';
    };
    var h = __('<span class="label">Панель</span><h1>Запросы на изменение данных</h1><p class="muted" style="margin:8px 0 16px;max-width:640px">Люди просят изменить имя, фамилию или почту. Видно, что именно меняется. Новая почта подтверждается письмом, это делает сам человек после вашего одобрения.</p>') +
      __('<div class="card"><h3>Ждут решения (') + pend.length + ')</h3>' + (pend.length ? clipList('chg', pend.map(function (c) { return row(c, true); })) : __('<p class="muted" style="margin:8px 0 0">Новых запросов нет.</p>')) + '</div>' +
      (rest.length ? __('<div class="card" style="margin-top:14px"><h3>Рассмотрены</h3>') + rest.map(function (c) { return row(c, false); }).join('') + '</div>' : '');
    paint(shell('#/admin/changes', h));
  }
  /* запросы родителей теперь показываются на странице «Родители» */
  function pageAdminRequests() { pageAdminParents(); var x = document.getElementById('preq'); if (x) x.scrollIntoView({ block: 'start' }); }
  function parentRequestsHtml() {
    var rq = D.links.filter(function (l) { return l.status === 'pending'; });
    var h = '<div class="sec-h" id="preq"><h2>' + __('Запросы родителей') + (rq.length ? ' <span class="chip warn">' + rq.length + '</span>' : '') + '</h2></div><div class="card">' + (rq.length ? clipList('preq', rq.map(function (l) {
      var p = pById(l.parent_id), s = pById(l.student_id);
      return __('<div class="listrow"><div>Родитель <b>') + esc(nm(p)) + '</b> <span class="muted small">(' + esc(p ? p.email : '') + __(')</span> просит доступ к ученику <b>') + esc(nm(s)) + '</b></div><div class="acts"><button class="btn sm" data-act="decide" data-id="' + l.id + __('" data-v="approved">Подтвердить</button><button class="btn sm ghost" data-act="decide" data-id="') + l.id + __('" data-v="rejected">Отклонить</button></div></div>');
    })) : __('<p class="muted" style="margin:0">Новых запросов нет.</p>')) + '</div>';
    var ap = D.links.filter(function (l) { return l.status === 'approved'; }), h2 = '';
    if (ap.length) h2 += __('<div class="card"><h3>Подтверждённые связи</h3>') + ap.map(function (l) { return '<div class="listrow"><span>' + esc(nm(pById(l.parent_id))) + ' → ' + esc(nm(pById(l.student_id))) + '</span><button class="btn sm ghost" data-act="decide" data-id="' + l.id + __('" data-v="rejected">Отозвать доступ</button></div>'); }).join('') + '</div>';
    return { html: h, links: h2, pending: rq.length };
  }
  /* ---------- календарь, цели и таймер ---------- */
  function mkMonths() { return [__('Январь'), __('Февраль'), __('Март'), __('Апрель'), __('Май'), __('Июнь'), __('Июль'), __('Август'), __('Сентябрь'), __('Октябрь'), __('Ноябрь'), __('Декабрь')]; }
  var MONTHS = mkMonths();
  var cal = null, cdTimer = null;
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function goalDate(g) { var p = g.day.split('-'), t = (g.time || '23:59').split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1], g.time ? 0 : 59); }
  function z2(x) { return (x < 10 ? '0' : '') + x; }
  function capFirstL(x) { return x ? x.charAt(0).toUpperCase() + x.slice(1) : x; }
  /* часы и дата на текущем языке: день недели и месяц берутся из языка сайта */
  function clockTime(d) { return z2(d.getHours()) + ':' + z2(d.getMinutes()) + ':' + z2(d.getSeconds()); }
  function clockDate(d) { return capFirstL(d.toLocaleDateString(I18N.loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
  function dayTitle(key) { return capFirstL(new Date(key + 'T00:00:00').toLocaleDateString(I18N.loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
  function calView() {
    if (!cal) { var n = new Date(); cal = { y: n.getFullYear(), m: n.getMonth(), sel: ymd(n), child: null, pick: false, py: n.getFullYear() }; }
    if (ME.role === 'parent') {
      var kids = D.links.filter(function (l) { return l.status === 'approved'; }).map(function (l) { return l.student_id; });
      if (kids.indexOf(cal.child) < 0) cal.child = kids[0] || null;
    }
    return ME.role === 'parent' ? cal.child : ME.id;
  }
  /* после смены месяца выбираем сегодняшний день, если он в этом месяце, иначе первое число */
  function calSetMonth(y, m) {
    var n = new Date(); cal.y = y; cal.m = m; cal.pick = false;
    cal.sel = (n.getFullYear() === y && n.getMonth() === m) ? ymd(n) : y + '-' + z2(m + 1) + '-01';
  }
  /* сколько осталось до цели: «2 д 03:12:05», либо «выполнено» / «время вышло» */
  function goalLeft(g) {
    if (g.done) return { t: __('выполнено'), c: 'ok' };
    var ms = goalDate(g).getTime() - Date.now();
    if (ms <= 0) return { t: __('время вышло'), c: 'bad' };
    return { t: __('осталось %s').replace('%s', cdText(g)), c: g.timer ? 'brand' : '' };
  }
  function pageCalendar() {
    var uid = calView(), ro = ME.role === 'parent', goals = uid ? D.goals.filter(function (g) { return g.user_id === uid; }) : [];
    var now = new Date(), today = ymd(now);
    var h = '<span class="label">' + (ro ? __('Календарь ребёнка') : __('Планирование')) + '</span><h1>' + __('Календарь') + '</h1>';
    if (ro) {
      var kids = D.links.filter(function (l) { return l.status === 'approved'; });
      if (!kids.length) { paint(shell('#/calendar', h + __('<div class="card flat"><p class="muted" style="margin:0">Календарь появится, когда доступ к ребёнку будет подтверждён.</p></div>'))); return; }
      h += __('<div class="notice info" style="margin:12px 0">Только просмотр. Цели ставит сам ребёнок.</div>') + (kids.length > 1 ? __('<label class="field" style="max-width:320px"><span>Ребёнок</span><select id="calchild">') + kids.map(function (l) { return '<option value="' + l.student_id + '"' + (l.student_id === cal.child ? ' selected' : '') + '>' + esc(nm(pById(l.student_id))) + '</option>'; }).join('') + '</select></label>' : '<p class="muted">' + esc(nm(pById(cal.child))) + '</p>');
    } else h += '<p class="muted" style="margin:10px 0 18px;max-width:640px">' + __('Выберите день в календаре и запишите цель. Можно указать время и включить таймер обратного отсчёта.') + '</p>';

    /* часы: время и под ним день недели, число, месяц, год */
    var left = '<div class="card clockcard"><div class="clk" id="clk">' + clockTime(now) + '</div><div class="clkd" id="clkd">' + esc(clockDate(now)) + '</div></div>';

    /* один месяц; название месяца открывает список месяцев, стрелки листают */
    left += '<div class="card calmonth"><div class="calhead">' +
      '<button class="btn sm ghost calarr" data-act="calMon" data-d="-1" aria-label="' + __('Прошлый месяц') + '">←</button>' +
      '<button class="mpick' + (cal.pick ? ' on' : '') + '" data-act="calPick" aria-expanded="' + cal.pick + '" aria-label="' + __('Выбрать месяц') + '">' + MONTHS[cal.m] + ' ' + cal.y + ' <span aria-hidden="true">▾</span></button>' +
      '<button class="btn sm ghost calarr" data-act="calMon" data-d="1" aria-label="' + __('Следующий месяц') + '">→</button>' +
      '<button class="btn sm ghost caltoday" data-act="calToday">' + __('Сегодня') + '</button></div>';
    if (cal.pick) {
      left += '<div class="mpanel"><div class="mpy"><button class="btn sm ghost" data-act="calPickY" data-d="-1" aria-label="' + __('Прошлый год') + '">←</button><b>' + cal.py + '</b><button class="btn sm ghost" data-act="calPickY" data-d="1" aria-label="' + __('Следующий год') + '">→</button></div><div class="mgrid">' +
        MONTHS.map(function (mn, i) { var cur = cal.py === now.getFullYear() && i === now.getMonth(), on = cal.py === cal.y && i === cal.m; return '<button class="' + (on ? 'on' : '') + (cur ? ' cur' : '') + '" data-act="calPickM" data-m="' + i + '">' + mn + '</button>'; }).join('') + '</div></div>';
    }
    var lead = (new Date(cal.y, cal.m, 1).getDay() + 6) % 7, days = new Date(cal.y, cal.m + 1, 0).getDate();
    left += '<div class="calgrid">' + [__('Пн'), __('Вт'), __('Ср'), __('Чт'), __('Пт'), __('Сб'), __('Вс')].map(function (x) { return '<span class="dow">' + x + '</span>'; }).join('');
    for (var i = 0; i < lead; i++) left += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var key = cal.y + '-' + z2(cal.m + 1) + '-' + z2(d), gs = goals.filter(function (g) { return g.day === key; }), open = gs.filter(function (g) { return !g.done; }).length;
      left += '<button class="cd-day' + (key === today ? ' today' : '') + (key === cal.sel ? ' sel' : '') + (key < today ? ' past' : '') + '" data-act="calSel" data-d="' + key + '" aria-label="' + esc(dayTitle(key)) + (gs.length ? ' · ' + gs.length : '') + '">' + d + (gs.length ? '<i class="' + (open ? 'dot' : 'dot done') + '"></i>' : '') + '</button>';
    }
    left += '</div></div>';

    /* ближайшие цели: видно, что впереди, даже в других месяцах */
    var up = goals.filter(function (g) { return !g.done && goalDate(g).getTime() > Date.now(); }).sort(function (a, b) { return goalDate(a) - goalDate(b); }).slice(0, 5);
    left += '<div class="card"><h3>' + __('Ближайшие цели') + '</h3>' + (up.length ? '<div class="uplist">' + up.map(function (g) {
      var gl = goalLeft(g);
      return '<button class="upg" data-act="calGo" data-d="' + g.day + '"><span class="upd">' + esc(dayTitle(g.day)) + (g.time ? ', ' + esc(g.time) : '') + '</span><b>' + esc(g.text) + '</b><span class="chip ' + gl.c + '" data-cd="' + g.id + '">' + esc(gl.t) + '</span></button>';
    }).join('') + '</div>' : '<p class="muted" style="margin:8px 0 0">' + __('Пока нет запланированных целей.') + '</p>') + '</div>';

    /* выбранный день: цели, таймер, новая цель */
    var sg = goals.filter(function (g) { return g.day === cal.sel; }).sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; });
    var right = '<div class="card dayside"><span class="label">' + (cal.sel === today ? __('Сегодня') : __('Выбранный день')) + '</span><h3>' + esc(dayTitle(cal.sel)) + '</h3><div style="margin-top:10px">' +
      (sg.length ? sg.map(function (g) {
        var gl = goalLeft(g);
        return '<div class="goal' + (g.done ? ' done' : '') + '"><label class="goalmain">' + (ro ? '<span class="gb">' + (g.done ? '✓' : '○') + '</span>' : '<input type="checkbox" data-act="goalDone" data-id="' + g.id + '"' + (g.done ? ' checked' : '') + '>') + '<span><b>' + (g.time ? esc(g.time) + ' ' : '') + '</b>' + esc(g.text) + '</span></label>' +
          '<span class="chip ' + gl.c + '" data-cd="' + g.id + '">' + (g.timer && !g.done ? '⏱ ' : '') + esc(gl.t) + '</span>' +
          (ro ? '' : '<span class="acts">' + (g.done ? '' : g.timer ? '<button class="btn sm" data-act="goalTimer" data-id="">' + __('Выключить таймер') + '</button>' : '<button class="btn sm ghost" data-act="goalTimer" data-id="' + g.id + '">' + __('Таймер') + '</button>') + '<button class="btn sm ghost" data-act="goalDel" data-id="' + g.id + '">' + __('Удалить') + '</button></span>') + '</div>';
      }).join('') : '<p class="muted" style="margin:0">' + __('На этот день целей нет.') + '</p>') + '</div>';
    if (!ro) {
      right += '<form data-form="goal" class="goalform"><div id="msg4"></div>' + (cal.sel < today ? '<div class="notice info">' + __('Этот день уже прошёл. Цель можно записать, но таймер для неё не нужен.') + '</div>' : '') +
        '<label class="field"><span>' + __('Цель') + '</span><input name="text" required maxlength="300" placeholder="' + __('Например: пройти тест по теме 3') + '"></label>' +
        '<label class="field"><span>' + __('Время (необязательно)') + '</span><input type="time" name="time"></label>' +
        '<label class="check" style="margin:0 0 6px"><input type="checkbox" name="timer"' + (cal.sel < today ? ' disabled' : '') + '> <span>' + __('Включить таймер обратного отсчёта') + '</span></label>' +
        '<p class="muted small" style="margin:0 0 14px">' + __('Таймер виден в меню и рядом с целью. Он идёт только для одной цели. Если время не указано, отсчёт идёт до конца дня.') + '</p>' +
        '<button class="btn block" type="submit">' + __('Добавить цель') + '</button></form>';
    }
    right += '</div>';
    paint(shell('#/calendar', h + '<div class="calwrap"><div class="calleft">' + left + '</div>' + right + '</div>'));
  }
  /* маленький таймер до выбранной цели, показывается в боковом меню */
  function cdGoal() { return D && ME && ME.role !== 'parent' ? D.goals.filter(function (g) { return g.user_id === ME.id && g.timer && !g.done; })[0] : null; }
  function cdText(g) {
    var ms = goalDate(g).getTime() - Date.now();
    if (ms <= 0) return __('время пришло');
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60, z = function (x) { return (x < 10 ? '0' : '') + x; };
    return (d ? d + __(' д ') : '') + z(hh) + ':' + z(mm) + ':' + z(ss);
  }
  function cdHtml() {
    var g = cdGoal(); if (!g) return '';
    return __('<div class="cdbox"><span class="cdl">До цели</span><b class="cdt" id="cdt">') + cdText(g) + '</b><span class="cdg">' + esc(g.text.length > 38 ? g.text.slice(0, 38) + '…' : g.text) + __('</span><button class="cdx" data-act="goalTimer" data-id="" aria-label="Выключить таймер" title="Выключить таймер">×</button></div>');
  }
  function cdStart() {
    clearInterval(cdTimer);
    cdTimer = setInterval(function () {
      var g = cdGoal(), el = document.getElementById('cdt'); if (g && el) el.textContent = cdText(g);
      var ck = document.getElementById('clk'); if (!ck) return;
      var n = new Date(), cd = document.getElementById('clkd'); ck.textContent = clockTime(n); if (cd) cd.textContent = clockDate(n);
      document.querySelectorAll('[data-cd]').forEach(function (x) {
        var gg = D.goals.filter(function (q) { return q.id === x.dataset.cd; })[0]; if (!gg) return;
        var gl = goalLeft(gg); x.textContent = (gg.timer && !gg.done && x.closest('.goal') ? '⏱ ' : '') + gl.t; x.className = 'chip ' + gl.c;
      });
    }, 1000);
  }

  /* ---------- выходы со страницы во время теста или экзамена: первый выход предупреждение, второй завершает ---------- */
  var EXIT_LIMIT = 3, exitAway = false;
  function exitTarget() {
    if (window.PROCTOR && PROCTOR.active()) return null;
    if (run && /^#\/topic\/\d+\/run/.test(location.hash)) return { get: function () { return run.exits || 0; }, set: function (n) { run.exits = n; saveRun(); }, end: function () { finishRun(false, true); } };
    return null;
  }
  function onLeave() { if (exitAway) return; var t = exitTarget(); if (!t) return; exitAway = true; t.set(t.get() + 1); }
  function onBack() {
    if (!exitAway) return; exitAway = false; var t = exitTarget(); if (!t) return; var n = t.get();
    if (n >= EXIT_LIMIT) { toast(__('Работа завершена из-за нарушений. Решённые ответы засчитаны.')); t.end(); return; }
    var o = document.createElement('div'); o.className = 'mdlg'; o.innerHTML = '<div class="card mdlg-in" role="alertdialog"><h3>' + __('Вы вышли со страницы') + '</h3><p>' + __('Это предупреждение. На 3-м выходе работа завершится.') + '</p><div class="row" style="margin-top:14px"><button class="btn">' + __('Понятно') + '</button></div></div>';
    document.body.appendChild(o); o.querySelector('button').onclick = function () { o.remove(); };
  }
  document.addEventListener('visibilitychange', function () { document.hidden ? onLeave() : onBack(); });
  window.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus()) onLeave(); }, 150); });
  window.addEventListener('focus', onBack);

  /* ---------- экзамены и журнал ---------- */
  var exRun = null, exTimer = null;
  function pcChip(p) { return '<span class="chip pc-' + TS.band(p) + '">' + TS.fmtPct(p) + '</span>'; }
  function exById(id) { return D.exams.filter(function (e) { return e.id === id; })[0]; }
  function exAtt(eid, uid) { return D.examAttempts.filter(function (a) { return a.exam_id === eid && a.user_id === uid; })[0]; }
  function exDone(eid, uid) { return D.examDone.some(function (a) { return a.exam_id === eid && a.user_id === uid; }); }
  function exWhen(e) { return new Date(e.exam_date + 'T00:00:00').toLocaleDateString(I18N.loc, { day: 'numeric', month: 'long' }) + (e.exam_time ? ', ' + e.exam_time : ''); }
  function myExamGroups() { return D.groups.map(function (g) { return g.id; }); }
  var LANGN = { uz: 'Oʻzbekcha', ru: 'Русский', en: 'English' }, srvOff = 0;
  function exNow() { return Date.now() + srvOff; }
  function exEndMs(e) { return e.ends_at ? Date.parse(e.ends_at) : (e.started_at ? Date.parse(e.started_at) + ((e.minutes || 0) + (e.extra_min || 0)) * 60000 : 0); }
  function clk(sec) { sec = Math.max(0, Math.floor(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function evLabel(k) {
    var L = { started: __('Вошёл в экзамен'), fullscreen_on: __('Включил полный экран'), left_page: __('Покинул страницу экзамена'), tab_hidden: __('Переключил вкладку'), window_blur: __('Окно потеряло фокус'), fullscreen_exit: __('Вышел из полного экрана'), away_long: __('Долго отсутствует'), returned: __('Вернулся на страницу'), copy: __('Попытка копирования'), cut: __('Попытка вырезать'), paste: __('Попытка вставить'), contextmenu: __('Правая кнопка мыши'), shortcut: __('Запрещённое сочетание клавиш'), devtools_key: __('Попытка открыть инструменты разработчика'), devtools: __('Открыты инструменты разработчика'), print: __('Попытка печати'), screenshot_key: __('Кнопка PrintScreen'), reload_key: __('Попытка обновить страницу'), back_button: __('Кнопка «Назад»'), reloaded: __('Страница перезагружена'), second_tab: __('Открыта вторая вкладка'), offline: __('Пропал интернет'), online: __('Интернет вернулся'), net_on: __('Включил интернет во время работы без интернета'), net_off: __('Снова выключил интернет'), idle: __('Нет действий 3 минуты'), repeated_attempts: __('Повторные попытки нарушений'), teacher_end: __('Работу завершил учитель'), submitted: __('Сдал(а) работу'), time_up: __('Время вышло') };
    return L[k] || k;
  }
  function evDetail(x) {
    var d = x.detail || ''; if (!d) return '';
    if (x.kind === 'left_page') { var q = d.split('; '); return evLabel(q[0]) + (q[1] ? ' · ' + q[1] : ''); }
    if (x.kind === 'returned') return d.replace(/s$/, ' ' + __('с'));
    return d;
  }
  function evTime(iso) { return new Date(iso).toLocaleTimeString(I18N.loc, { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
  function stChip(r, e, total) {
    if (r.absent) return __('<span class="chip">Отсутствует</span>');
    if (r.done) return r.strikes >= EXIT_LIMIT ? __('<span class="chip bad">Завершено: нарушения</span>') : __('<span class="chip ok">Сдал(а)</span>');
    if (r.terminated) return __('<span class="chip bad">Работа завершена</span>');
    if (e.status === 'ended') return __('<span class="chip warn">Не сдал(а)</span>');
    if (!r.seen) return __('<span class="chip warn">Ещё не вошёл(ла)</span>');
    if (!r.online) return e.offline ? '<span class="chip brand">✈ ' + __('Пишет офлайн') + '</span>' : __('<span class="chip bad">Нет связи</span>');
    return r.state === 'waiting' ? __('<span class="chip brand">В ожидании</span>') : __('<span class="chip ok">Пишет</span>');
  }
  function pageExams() {
    var staff = isStaff(), ex = D.exams.filter(function (e) { return staff || e.status !== 'draft'; }).sort(function (a, b) { return a.exam_date < b.exam_date ? 1 : -1; });
    var h = '<span class="label">' + (staff ? __('Работа учителя') : __('Проверка знаний')) + __('</span><h1>Экзамены</h1>');
    var liveNow = ex.filter(function (e) { return e.status === 'live'; });
    if (staff) {
      h += __('<div class="row" style="margin:14px 0"><a class="btn" href="#/exam/new">Создать экзамен</a><a class="btn ghost" href="#/journal">Журнал</a></div>');
      liveNow.forEach(function (e) { h += __('<div class="notice warn" style="margin-bottom:12px"><b>Сейчас идёт экзамен: ') + esc(e.title) + __('</b> · группа ') + esc(gName(e.group_id)) + ' <a class="btn sm" style="margin-left:10px" href="#/exam/' + e.id + __('/live">Открыть онлайн-монитор</a></div>'); });
    } else h += __('<p class="muted" style="margin:10px 0 18px;max-width:640px">Экзамены, которые назначил учитель вашей группы. Когда учитель начнёт экзамен, здесь появится кнопка входа. Результат появляется после того, как учитель его опубликует.</p><div class="row" style="margin-bottom:14px"><a class="btn ghost" href="#/journal">Журнал группы</a></div>');
    if (!ex.length) h += __('<div class="card flat"><p class="muted" style="margin:0">Пока экзаменов нет.</p></div>');
    ex.forEach(function (e) {
      var body = '', acts = '', lg = '<span class="chip">' + esc(exLangName(exLangs(e))) + '</span> ';
      if (staff) {
        var n = D.examDone.filter(function (a) { return a.exam_id === e.id; }).length, total = D.profiles.filter(function (p) { return p.role === 'student' && p.group_id === e.group_id; }).length;
        body = '<span class="chip ' + ({ draft: 'warn', scheduled: 'brand', live: 'ok', ended: '' })[e.status] + '">' + ({ draft: __('черновик'), scheduled: __('опубликован'), live: __('идёт сейчас'), ended: __('завершён') })[e.status] + '</span> ' + lg + (e.published ? __('<span class="chip ok">результаты опубликованы</span> ') : '') + __('<span class="muted small">Сдали: ') + n + __(' из ') + total + (e.status !== 'draft' && e.status !== 'ended' ? __(' · отсутствуют: ') + (e.absent || []).length : '') + __(' · группа ') + esc(gName(e.group_id)) + '</span>';
        var res = '<a class="btn sm ghost" href="#/exam/' + e.id + __('/results">Результаты</a>');
        if (e.status === 'draft') acts = '<a class="btn sm ghost" href="#/exam/' + e.id + __('/edit">Изменить</a><button class="btn sm" data-act="exAnnounce" data-id="') + e.id + __('">Опубликовать</button>');
        else if (e.status === 'scheduled') acts = '<a class="btn sm" href="#/exam/' + e.id + __('/attendance">Перекличка и старт</a><a class="btn sm ghost" href="#/exam/') + e.id + __('/edit">Изменить</a>');
        else if (e.status === 'live') acts = '<a class="btn sm" href="#/exam/' + e.id + __('/live">Онлайн-монитор</a>');
        else acts = res + '<a class="btn sm ghost" href="#/exam/' + e.id + __('/live">События</a>') + (e.published ? '' : '<a class="btn sm ghost" href="#/exam/' + e.id + __('/edit">Изменить ключ</a><button class="btn sm" data-act="exPublish" data-id="') + e.id + __('">Опубликовать результаты</button>'));
        acts += '<button class="btn sm ghost" data-act="exDel" data-id="' + e.id + __('">Удалить</button>');
      } else {
        var uid = ME.role === 'parent' ? (D.links.filter(function (l) { return l.status === 'approved'; }).map(function (l) { return l.student_id; }).filter(function (sid) { var s = pById(sid); return s && s.group_id === e.group_id; })[0]) : ME.id, at = uid && exAtt(e.id, uid), away = uid && (e.absent || []).indexOf(uid) >= 0;
        if (at) { body = pcChip(at.score / at.total * 100) + ' <span class="muted small">' + fmtPts(at.score) + __(' из ') + fmtPts(at.total) + '</span>'; acts = '<a class="btn sm ghost" href="#/exam/' + e.id + '/review/' + uid + __('">Открыть</a>'); }
        else if (away && e.published) body = __('<span class="chip bad">Отсутствовал</span> ') + pcChip(0);
        else if (away) body = __('<span class="chip warn">Вы отмечены как отсутствующий</span>');
        else if (uid && exDone(e.id, uid)) body = __('<span class="chip warn">Сдан, результат ещё не опубликован</span>');
        else if (e.status === 'scheduled') { body = __('<span class="chip brand">Скоро</span> ') + lg + __('<span class="muted small">Экзамен ещё не начался. Страница обновится сама.</span>'); if (ME.role === 'student') acts = '<a class="btn sm ghost" href="#/exam/' + e.id + __('/wait">Открыть</a>'); }
        else if (e.status === 'live') { body = __('<span class="chip ok">Идёт сейчас</span> ') + lg; if (ME.role === 'student') acts = '<a class="btn sm" href="#/exam/' + e.id + __('/wait">Войти в экзамен</a>'); else if (uid) acts = '<a class="btn sm" href="#/exam/' + e.id + '/watch/' + uid + '">' + __('Следить за ответами') + '</a>'; }
        else body = __('<span class="chip">Закрыт</span>');
      }
      h += '<div class="card" style="margin-top:12px"><div class="listrow" style="padding:0;border:0"><div class="nm"><b>' + esc(e.title) + '</b><div class="muted small">' + exWhen(e) + ' · ' + e.minutes + __(' мин · ') + e.n_closed + __(' закрытых, ') + e.n_open + __(' открытых</div></div><div class="acts">') + acts + '</div></div><div style="margin-top:8px">' + body + '</div></div>';
    });
    paint(shell('#/exams', h));
  }
  /* ---------- экзамен: общие помощники (вопросы по порядку, языки, баллы) ---------- */
  var LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var EXLANGS = [['ru'], ['uz'], ['ru', 'uz']];  /* английский убран с сайта */
  function exQs(e) {
    if (e && e.qmeta && e.qmeta.length) { var ci = 0, oi = 0; return e.qmeta.map(function (m, i) { var c = m.t === 'c'; return { num: i + 1, t: c ? 'c' : 'o', slot: c ? ci++ : oi++, p: +m.p > 0 ? +m.p : 1, n: m.n || 0 }; }); }
    var r = [], i; for (i = 0; i < ((e && e.n_closed) || 0); i++) r.push({ num: i + 1, t: 'c', slot: i, p: 1, n: 5 });
    for (i = 0; i < ((e && e.n_open) || 0); i++) r.push({ num: e.n_closed + i + 1, t: 'o', slot: i, p: 1 }); return r;
  }
  function exLangs(e) { return e && e.langs && e.langs.length ? e.langs : [(e && e.lang) || 'ru']; }
  function exLangName(ls) { return ls.map(function (l) { return LANGN[l] || l; }).join(' + '); }
  function exV2(e) { return !!(e && e.qmeta && e.qmeta.length); }
  function exGiven(ans, q) { ans = ans || {}; return q.t === 'c' ? String((ans.c || [])[q.slot] || '') : String((ans.o || [])[q.slot] || ''); }
  function fmtPts(x) { x = Math.round((+x || 0) * 100) / 100; return I18N.lang === 'en' ? String(x) : String(x).replace('.', ','); }
  function exTotalPts(e) { return exQs(e).reduce(function (s, q) { return s + q.p; }, 0); }
  function exTxt(o, lang) { o = o || {}; return o[lang] || o.ru || o.uz || o.en || ''; }

  /* ---------- конструктор экзамена ---------- */
  var ed = null;
  function edKey(id) { return 'cheminy_exed_' + ME.id + '_' + (id || 'new'); }
  function edSave() { if (!ed) return; try { localStorage.setItem(edKey(ed.id), JSON.stringify(ed)); } catch (x) {} }
  function edBlankQ(t) { var q = { t: t || null, p: 1, q: {}, o: [], key: '' }; if (t === 'c') q.o = [{}, {}, {}, {}]; return q; }
  function pageExamEdit(id) {
    if (!isStaff()) return go('#/');
    var e = id ? exById(id) : null; if (id && (!e || e.published || e.status === 'live')) return go('#/exams');
    var stored = null; try { stored = JSON.parse(localStorage.getItem(edKey(id))); } catch (x) {}
    var start = function (st, restored) { ed = st; ed.restored = !!restored; drawExamEdit(); };
    if (stored && stored.v === 2) return start(stored, true);
    if (!e) return start({ v: 2, id: null, group_id: '', title: '', exam_date: '', exam_time: '', minutes: 60, langs: [I18N.lang === 'en' ? 'en' : I18N.lang], tab: I18N.lang, shuffle_q: true, shuffle_o: true, offline: null, items: [] });
    Promise.all([API.getExamKey(e.id), API.getExamQuestions(e.id).catch(function () { return []; })]).then(function (r) {
      var key = r[0] || { closed: [], open: [] }, its = r[1] || [], ls = exLangs(e);
      var items = exQs(e).map(function (q, i) {
        var src = its[i] || {}, it = { t: q.t, p: q.p, q: src.q || {}, o: [], key: '' };
        if (q.t === 'c') { var n = (src.o && src.o.length) || q.n || 4; for (var j = 0; j < n; j++) it.o.push((src.o && src.o[j]) || {}); it.key = String((key.closed || [])[q.slot] || '').toUpperCase(); }
        else it.key = ((key.open || [])[q.slot] || []).join('; ');
        return it;
      });
      start({ v: 2, id: e.id, group_id: e.group_id, title: e.title, exam_date: e.exam_date, exam_time: e.exam_time || '', minutes: e.minutes, langs: ls, tab: ls[0], shuffle_q: !!e.shuffle_q, shuffle_o: !!e.shuffle_o, offline: !!e.offline, offline_known: typeof e.offline === 'boolean', items: items, legacy: !exV2(e) });
    }).catch(fail);
  }
  function drawExamEdit() {
    var groups = ME.role === 'admin' ? D.groups : D.groups.filter(function (g) { return myExamGroups().indexOf(g.id) >= 0; });
    if (!ed.group_id && groups[0]) ed.group_id = groups[0].id;
    var lk = ed.langs.join('+');
    var h = '<a class="crumb link" href="#/exams">← ' + __('Экзамены') + '</a><span class="label">' + __('Экзамены') + '</span><h1>' + (ed.id ? __('Изменить экзамен') : __('Новый экзамен')) + '</h1>' +
      (ed.restored ? '<div class="notice info" style="margin:12px 0;max-width:860px">' + __('Восстановлен несохранённый черновик с этого устройства.') + ' <button type="button" class="btn sm ghost" data-act="edDrop">' + __('Начать заново') + '</button></div>' : '') +
      '<div id="msg6" style="max-width:860px"></div>' +
      '<div class="card exed-card"><h3 style="margin:0 0 10px">' + __('1. Основное') + '</h3>' +
      '<label class="field"><span>' + __('Группа') + '</span><select data-edf="group_id">' + groups.map(function (g) { return '<option value="' + g.id + '"' + (ed.group_id === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>' + __('Название') + '</span><input data-edf="title" maxlength="120" value="' + esc(ed.title) + '" placeholder="' + __('Например: Контрольная 1, строение атома') + '"></label>' +
      '<div class="row"><label class="field" style="flex:1;min-width:150px"><span>' + __('Дата') + '</span><input type="date" data-edf="exam_date" value="' + esc(ed.exam_date) + '"></label><label class="field" style="flex:1;min-width:120px"><span>' + __('Время') + '</span><input type="time" data-edf="exam_time" value="' + esc(ed.exam_time) + '"></label><label class="field" style="flex:1;min-width:120px"><span>' + __('Минут на решение') + '</span><input type="number" min="5" max="300" data-edf="minutes" value="' + esc(ed.minutes) + '"></label></div>' +
      '<label class="field"><span>' + __('Языки экзамена') + '</span><select data-edf="langs">' + EXLANGS.map(function (ls) { var k = ls.join('+'); return '<option value="' + k + '"' + (k === lk ? ' selected' : '') + '>' + esc(exLangName(ls)) + '</option>'; }).join('') + '</select></label>' +
      '<p class="muted small" style="margin:-4px 0 0">' + __('Если языков несколько, каждый вопрос пишется на каждом языке. Ответы и баллы общие. Ученик может переключать язык во время экзамена.') + '</p>' +
      '<div class="row" style="margin-top:10px;gap:18px"><label class="check"><input type="checkbox" data-edf="shuffle_q"' + (ed.shuffle_q ? ' checked' : '') + '> <span>' + __('Перемешивать порядок вопросов') + '</span></label><label class="check"><input type="checkbox" data-edf="shuffle_o"' + (ed.shuffle_o ? ' checked' : '') + '> <span>' + __('Перемешивать варианты ответов') + '</span></label></div><div class="exfmt"><b>' + __('Формат экзамена') + '</b><label class="check"><input type="radio" name="exfmt" data-edf="fmt" value="online"' + (ed.offline === false ? ' checked' : '') + '> <span>🌐 ' + __('Онлайн') + ' — ' + __('учитель видит ответы вживую') + '</span></label><label class="check"><input type="radio" name="exfmt" data-edf="fmt" value="offline"' + (ed.offline === true ? ' checked' : '') + '> <span>✈ ' + __('Без интернета') + ' — ' + __('ИИ и поиск не работают') + '</span></label></div></div>' +
      '<div id="exed">' + edBody() + '</div>' +
      '<div class="row" style="margin-top:16px;max-width:860px"><button class="btn" data-act="edSave">' + __('Сохранить экзамен') + '</button><a class="btn ghost" href="#/exams">' + __('Отмена') + '</a></div>';
    paint(shell('#/exams', h));
  }
  function edBody() {
    var tab = ed.langs.indexOf(ed.tab) >= 0 ? ed.tab : ed.langs[0]; ed.tab = tab;
    var h = '<div class="card exed-card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('2. Вопросы') + '</h3><span class="muted small">' + ed.items.length + ' · ' + __('закрытых') + ' ' + ed.items.filter(function (q) { return q.t === 'c'; }).length + ' · ' + __('открытых') + ' ' + ed.items.filter(function (q) { return q.t === 'o'; }).length + '</span></div>';
    if (ed.langs.length > 1) h += '<div class="seg exed-tabs">' + ed.langs.map(function (l) { var miss = ed.items.some(function (q) { return q.t && (!String(q.q[l] || '').trim() || (q.t === 'c' && q.o.some(function (o) { return !String(o[l] || '').trim(); }))); }); return '<button type="button" class="' + (l === tab ? 'on' : '') + '" data-act="edTab" data-l="' + l + '">' + esc(LANGN[l]) + (miss ? ' <span class="exed-dot" title="' + __('не всё заполнено') + '">●</span>' : '') + '</button>'; }).join('') + '</div><p class="muted small" style="margin:6px 0 0">' + __('Сейчас вы пишете на языке:') + ' <b>' + esc(LANGN[tab]) + '</b>. ' + __('Число вопросов и вариантов одинаковое для всех языков.') + '</p>';
    h += ed.items.map(function (q, i) { return edQ(q, i, tab); }).join('');
    h += '<div class="exed-add"><span class="muted">' + __('Добавить вопрос') + ' №' + (ed.items.length + 1) + ':</span><button type="button" class="btn ghost" data-act="edAdd" data-t="c">＋ ' + __('Закрытый (с вариантами)') + '</button><button type="button" class="btn ghost" data-act="edAdd" data-t="o">＋ ' + __('Открытый (ответ пишет ученик)') + '</button></div></div>';
    h += '<div class="card exed-card" style="margin-top:14px"><h3 style="margin:0 0 6px">' + __('3. Ответы и баллы') + '</h3><p class="muted small" style="margin:0 0 10px">' + __('Ответы видят только учитель и администратор. Для открытого вопроса можно написать несколько допустимых ответов через «;». Регистр, пробелы, «ё/е» и запятая/точка не важны.') + '' + ' ' + __('Если ответы ещё не готовы, оставьте поле пустым — добавите после экзамена кнопкой «Изменить ключ».') + '</p>';
    if (!ed.items.length) h += '<p class="muted" style="margin:0">' + __('Сначала добавьте вопросы.') + '</p>';
    else h += '<div class="exed-keys">' + ed.items.map(function (q, i) {
      var ans = !q.t ? '<span class="muted small">' + __('выберите тип вопроса') + '</span>' : q.t === 'c' ? '<select data-edk="' + i + '"><option value="">—</option>' + q.o.map(function (o, j) { var L = LET[j]; return '<option' + (q.key === L ? ' selected' : '') + '>' + L + '</option>'; }).join('') + '</select>' :
        '<input data-edk="' + i + '" value="' + esc(q.key) + '" placeholder="' + __('например: 16; шестнадцать') + '">';
      return '<div class="exed-krow' + ((q.t && !String(q.key).trim()) ? ' miss' : '') + '"><b>' + (i + 1) + '.</b><span class="chip ' + (q.t === 'o' ? 'brand' : '') + '">' + (q.t === 'c' ? __('закр.') : q.t === 'o' ? __('откр.') : '?') + '</span>' + ans + '<label class="exed-pts"><input type="number" min="0.5" max="100" step="0.5" data-edpts="' + i + '" value="' + esc(q.p) + '"> <span class="muted small">' + __('балл.') + '</span></label></div>';
    }).join('') + '</div><p style="margin:10px 0 0"><b>' + __('Всего баллов:') + ' <span id="edtot">' + fmtPts(ed.items.reduce(function (s, q) { return s + (+q.p || 0); }, 0)) + '</span></b></p>';
    return h + '</div>';
  }
  function edQ(q, i, tab) {
    var h = '<div class="exed-q" id="edq' + i + '"><div class="exed-qh"><b>' + __('Вопрос') + ' ' + (i + 1) + '</b>' + (q.t ? '<span class="chip ' + (q.t === 'o' ? 'brand' : '') + '">' + (q.t === 'c' ? __('закрытый') : __('открытый')) + '</span>' : '') +
      '<span class="exed-qa">' + (i ? '<button type="button" class="btn sm ghost" data-act="edMove" data-i="' + i + '" data-d="-1" title="' + __('Выше') + '">↑</button>' : '') + (i < ed.items.length - 1 ? '<button type="button" class="btn sm ghost" data-act="edMove" data-i="' + i + '" data-d="1" title="' + __('Ниже') + '">↓</button>' : '') +
      (q.t ? '<button type="button" class="btn sm ghost" data-act="edType" data-i="' + i + '">' + __('Изменить тип') + '</button>' : '') + '<button type="button" class="btn sm ghost" data-act="edDel" data-i="' + i + '">' + __('Удалить') + '</button></span></div>';
    if (!q.t) return h + '<div class="exed-pick"><span class="muted">' + __('Какой это вопрос?') + '</span><button type="button" class="btn" data-act="edSetT" data-i="' + i + '" data-t="c">' + __('Закрытый') + '</button><button type="button" class="btn" data-act="edSetT" data-i="' + i + '" data-t="o">' + __('Открытый') + '</button></div></div>';
    h += '<textarea rows="2" data-edq="' + i + '" placeholder="' + __('Текст вопроса') + ' (' + esc(LANGN[tab]) + ')">' + esc(q.q[tab] || '') + '</textarea>';
    if (q.t === 'c') {
      h += '<div class="exed-opts">' + q.o.map(function (o, j) { return '<div class="exed-opt"><b>' + LET[j] + ')</b><input data-edo="' + i + ':' + j + '" value="' + esc(o[tab] || '') + '" placeholder="' + __('Вариант') + ' ' + LET[j] + '">' + (q.o.length > 2 ? '<button type="button" class="btn sm ghost" data-act="edOptDel" data-i="' + i + '" data-j="' + j + '" title="' + __('Удалить вариант') + '">×</button>' : '') + '</div>'; }).join('') + '</div>' +
        (q.o.length < 26 ? '<button type="button" class="btn sm ghost" data-act="edOptAdd" data-i="' + i + '">＋ ' + __('Добавить вариант') + ' ' + LET[q.o.length] + '</button>' : '');
    } else h += '<p class="muted small" style="margin:6px 0 0">' + __('Ученик напишет ответ сам. Правильный ответ укажите внизу, в разделе «Ответы и баллы».') + '</p>';
    return h + '</div>';
  }
  function edRedraw(focusQ) { var b = document.getElementById('exed'); if (b) b.innerHTML = edBody(); edSave(); if (focusQ != null) { var el = document.getElementById('edq' + focusQ); if (el) { el.scrollIntoView({ block: 'center' }); var t = el.querySelector('textarea,input'); if (t) t.focus(); } } }
  function edCheck() {
    var errs = [], L = ed.langs, exd = ed.id && exById(ed.id), ended = !!(exd && exd.status === 'ended');
    /* после экзамена меняется только ключ: тексты и формат уже не проверяем (бумажный экзамен мог быть без текстов) */
    if (ended) L = [];
    if (!ended && ed.offline !== true && ed.offline !== false) errs.push(__('Выберите формат экзамена: онлайн или без интернета.'));
    if (!String(ed.title || '').trim()) errs.push(__('Введите название.'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ed.exam_date || '')) errs.push(__('Укажите дату.'));
    if (!ed.items.length) errs.push(__('Добавьте хотя бы один вопрос.'));
    if (ed.items.filter(function (q) { return q.t === 'c'; }).length > 100 || ed.items.filter(function (q) { return q.t === 'o'; }).length > 50) errs.push(__('Слишком много вопросов: до 100 закрытых и 50 открытых.'));
    ed.items.forEach(function (q, i) {
      var n = __('Вопрос') + ' ' + (i + 1) + ': ';
      if (!q.t) { errs.push(n + __('выберите тип (закрытый или открытый).')); return; }
      L.forEach(function (l) { if (!String(q.q[l] || '').trim()) errs.push(n + __('нет текста') + ' (' + LANGN[l] + ').'); });
      if (q.t === 'c') {
        if (!ended && q.o.length < 2) errs.push(n + __('нужно минимум 2 варианта.'));
        q.o.forEach(function (o, j) { L.forEach(function (l) { if (!String(o[l] || '').trim()) errs.push(n + __('пустой вариант') + ' ' + LET[j] + ' (' + LANGN[l] + ').'); }); });
        if (q.key && LET.indexOf(q.key) >= q.o.length) errs.push(n + __('выбранного правильного варианта больше нет — выберите заново или оставьте пустым.'));
      }
      if (!(+q.p > 0)) errs.push(n + __('баллы должны быть больше нуля.'));
    });
    return errs;
  }
  function edSubmit() {
    var errs = edCheck(), m = document.getElementById('msg6');
    if (errs.length) { if (m) { m.innerHTML = '<div class="notice err"><b>' + __('Нельзя сохранить, исправьте:') + '</b><ul style="margin:6px 0 0 18px">' + errs.slice(0, 12).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + (errs.length > 12 ? '<li>… ' + __('и ещё') + ' ' + (errs.length - 12) + '</li>' : '') + '</ul></div>'; window.scrollTo(0, 0); } return; }
    /* правильные ответы можно не заполнять сейчас: ответы учеников сохранятся, ключ добавляется потом («Изменить ключ»), работы пересчитываются */
    var noKey = ed.items.filter(function (q) { return q.t === 'c' ? !q.key : !String(q.key || '').split(';').some(function (x) { return x.trim(); }); }).length;
    if (noKey && !confirm(__('Правильные ответы не указаны у вопросов:') + ' ' + noKey + '.\n' + __('Сохранить так? Ответы учеников сохранятся, а правильные ответы можно добавить после экзамена кнопкой «Изменить ключ» — работы пересчитаются сами.'))) return;
    var wasEnded = !!(ed.id && exById(ed.id) && exById(ed.id).status === 'ended');
    var L = ed.langs, pick = function (o) { var r = {}; L.forEach(function (l) { r[l] = String(o[l] || '').trim(); }); return r; };
    var qmeta = [], items = [], closed = [], open = [];
    ed.items.forEach(function (q) {
      qmeta.push(q.t === 'c' ? { t: 'c', n: q.o.length, p: +q.p } : { t: 'o', p: +q.p });
      items.push(q.t === 'c' ? { q: pick(q.q), o: q.o.map(pick) } : { q: pick(q.q) });
      if (q.t === 'c') closed.push(q.key || ''); else open.push(String(q.key).split(';').map(function (x) { return x.trim(); }).filter(Boolean));
    });
    API.saveExam({ id: ed.id, v: 2, group_id: ed.group_id, title: ed.title, exam_date: ed.exam_date, exam_time: ed.exam_time, minutes: ed.minutes, langs: L, shuffle_q: ed.shuffle_q, shuffle_o: ed.shuffle_o, offline: ed.offline, offline_known: ed.offline_known, qmeta: qmeta, items: items, closed: closed, open: open })
      .then(function (sid) { var xid = ed.id || sid; try { localStorage.removeItem(edKey(ed.id)); } catch (x) {} ed = null; return (wasEnded && xid ? API.regradeExam(xid) : Promise.resolve()).then(refresh); }).then(function () { go('#/exams'); toast(wasEnded ? __('Ключ сохранён, работы пересчитаны') : __('Экзамен сохранён')); })
      .catch(function (er) { if (m) { m.innerHTML = '<div class="notice err">' + esc(API.niceError(er)) + '</div>'; window.scrollTo(0, 0); } });
  }
  /* ввод в конструкторе: состояние меняется без перерисовки, чтобы не терять курсор */
  function edInput(t) {
    if (!ed || !t.dataset) return false; var d = t.dataset, q;
    if (d.edf) {
      if (d.edf === 'shuffle_q' || d.edf === 'shuffle_o') ed[d.edf] = t.checked;
      else if (d.edf === 'fmt') { ed.offline = t.value === 'offline'; ed.offline_known = true; }
      else if (d.edf === 'langs') { ed.langs = t.value.split('+'); if (ed.langs.indexOf(ed.tab) < 0) ed.tab = ed.langs[0]; edRedraw(); return true; }
      else ed[d.edf] = t.value;
      edSave(); return true;
    }
    if (d.edq != null) { q = ed.items[+d.edq]; if (q) q.q[ed.tab] = t.value; edSave(); return true; }
    if (d.edo != null) { var ij = d.edo.split(':'); q = ed.items[+ij[0]]; if (q && q.o[+ij[1]]) q.o[+ij[1]][ed.tab] = t.value; edSave(); return true; }
    if (d.edk != null) { q = ed.items[+d.edk]; if (q) { q.key = q.t === 'c' ? t.value.toUpperCase() : t.value; var row = t.closest('.exed-krow'); if (row) row.classList.toggle('miss', !String(q.key).trim()); } edSave(); return true; }
    if (d.edpts != null) { q = ed.items[+d.edpts]; if (q) q.p = parseFloat(String(t.value).replace(',', '.')) || 0; var tt = document.getElementById('edtot'); if (tt) tt.textContent = fmtPts(ed.items.reduce(function (s, x) { return s + (+x.p || 0); }, 0)); edSave(); return true; }
    return false;
  }
  /* ---------- перекличка и старт ---------- */
  var att = { id: null, absent: [], edit: false };
  function pageExamAttendance(id) {
    if (!isStaff()) return go('#/'); var e = exById(id); if (!e || (e.status !== 'scheduled' && e.status !== 'live')) return go('#/exams');
    if (att.id !== id) att = { id: id, absent: (e.absent || []).slice(), edit: !e.att_saved };
    var sts = D.profiles.filter(function (p) { return p.role === 'student' && p.group_id === e.group_id; }).sort(function (a, b) { return nm(a) < nm(b) ? -1 : 1; });
    var saved = !!e.att_saved && !att.edit, live = e.status === 'live', away = saved ? (e.absent || []) : att.absent;
    var h = __('<a class="crumb link" href="#/exams">← Экзамены</a><span class="label">Перекличка</span><h1>') + esc(e.title) + '</h1><p class="muted">' + exWhen(e) + ' · ' + e.minutes + __(' мин · группа ') + esc(gName(e.group_id)) + ' · ' + esc(exLangName(exLangs(e))) + '</p>' +
      __('<div class="notice info" style="margin:14px 0;max-width:720px">Отметьте галочкой тех, кто будет писать. Уберите галочку у отсутствующих: у них экзамен не откроется, а в журнале будет «Отсутствовал» и 0%. Потом нажмите «Сохранить».</div>') +
      '<div class="card" style="max-width:720px">' + sts.map(function (s) {
        var here = away.indexOf(s.id) < 0;
        return '<div class="listrow"><div class="nm"><label class="check" style="margin:0">' + (saved ? '' : '<input type="checkbox" data-attc="' + s.id + '"' + (here ? ' checked' : '') + '> ') + '<span><b>' + esc(nm(s)) + '</b></span></label></div><div class="acts">' + (here ? __('<span class="chip ok">Будет писать</span>') : __('<span class="chip bad">Отсутствует</span>')) + '</div></div>';
      }).join('') + (sts.length ? '' : __('<p class="muted" style="margin:0">В группе пока нет учеников.</p>')) +
      '<p class="muted small" style="margin:12px 0 0" id="attcnt">' + __('Будет писать: ') + (sts.length - away.length) + __(' · отсутствуют: ') + away.length + '</p>' +
      '<div class="row" style="margin-top:14px">' + (saved ? __('<button class="btn ghost" data-act="attEdit">Изменить</button>') : __('<button class="btn" data-act="attSave">Сохранить</button>')) + '</div></div>' +
      '<div class="card" style="max-width:720px;margin-top:14px">' + (live ? __('<p style="margin:0 0 10px">Экзамен уже идёт.</p><a class="btn" href="#/exam/') + e.id + __('/live">Открыть онлайн-монитор</a>') :
        __('<h3 style="margin:0 0 6px">Начало экзамена</h3><p class="muted" style="margin:0 0 12px">Экзамен начнётся у всех присутствующих одновременно. Таймер: ') + e.minutes + __(' минут.</p><button class="btn" data-act="exBegin" data-id="') + e.id + '"' + (saved ? '' : ' disabled') + __('>Начать</button>') + (saved ? '' : __('<span class="muted small" style="margin-left:10px">Сначала сохраните перекличку.</span>'))) + '</div>';
    paint(shell('#/exams', h));
  }
  function askBegin(id) {
    var e = exById(id), o = document.createElement('div'); o.className = 'mdlg';
    o.innerHTML = __('<div class="card mdlg-in" role="alertdialog"><h3>Начать экзамен?</h3><p>Он сразу начнётся у всех присутствующих учеников, таймер пойдёт: ') + e.minutes + __(' минут. Остановить отсчёт нельзя, можно только добавить время.</p><div class="row" style="margin-top:14px"><button class="btn ghost" data-g="no">Отмена</button><button class="btn" data-g="yes">Начать</button></div></div>');
    document.body.appendChild(o);
    o.addEventListener('click', function (ev) { var g = ev.target.dataset && ev.target.dataset.g; if (!g) return; o.remove(); if (g === 'yes') API.startExam(id).then(refresh).then(function () { att = { id: null }; go('#/exam/' + id + '/live'); toast(__('Экзамен начался')); }).catch(fail); });
  }

  /* ---------- ученик: ожидание и вход ---------- */
  var waitTimer = null;
  function pageExamWait(id) {
    var e = exById(id); if (!e || ME.role !== 'student' || e.status === 'draft') return go('#/exams');
    var draw = function (st) {
      var left = st.ends_at ? Math.max(0, (Date.parse(st.ends_at) - (Date.parse(st.now) || Date.now())) / 1000) : 0, h = __('<a class="crumb link" href="#/exams">← Экзамены</a><span class="label">Экзамен</span><h1>') + esc(e.title) + '</h1><p class="muted">' + exWhen(e) + ' · ' + e.minutes + __(' мин · язык экзамена: ') + esc(exLangName(exLangs(e))) + '</p>';
      if (st.absent) h += __('<div class="card"><h3>Вы отмечены как отсутствующий</h3><p class="muted" style="margin:8px 0 0">Для вас этот экзамен не откроется. Если это ошибка, сообщите учителю.</p></div>');
      else if (exDone(id, ME.id)) h += __('<div class="card"><h3>Вы уже сдали экзамен</h3><p class="muted" style="margin:8px 0 0">Результат появится после публикации учителем.</p></div>');
      else if (st.status === 'scheduled') h += __('<div class="card center" style="padding:36px 20px"><span class="label">Ожидание</span><h2>Экзамен ещё не начался</h2><p class="muted" style="max-width:480px;margin:10px auto 0">Учитель начнёт экзамен в назначенное время. Оставайтесь на этой странице: она обновится сама, когда экзамен начнётся. Подготовьтесь: закройте лишние вкладки и программы, подключите зарядку.</p></div>');
      else if (st.status === 'live') h += '<div class="card"><h3>' + __('Экзамен начался') + '</h3><p class="muted" style="margin:6px 0 12px">' + __('Осталось:') + ' <b>' + clk(left) + '</b></p><div class="notice warn" style="margin-bottom:12px"><ul style="margin:0 0 0 18px"><li>' + __('Только полный экран. Выход, другое приложение, копирование — нарушения.') + '</li>' + (e.offline ? '<li>' + __('✈ После загрузки вопросов включите авиарежим. В конце включите интернет, чтобы отправить ответы.') + '</li>' : '') + '<li>' + __('1-е и 2-е нарушение — предупреждения, на 3-м экзамен завершится.') + '</li><li>' + __('Таймер ведёт сервер и не останавливается.') + '</li></ul></div><label class="check"><input type="checkbox" id="exrules"> <span>' + __('Понятно, готов(а) начать') + '</span></label><div class="row" style="margin-top:14px"><button class="btn" data-act="exEnter" data-id="' + id + '">' + __('Начать экзамен') + '</button></div></div>';
      else h += __('<div class="card"><h3>Экзамен завершён</h3><p class="muted" style="margin:8px 0 0">Время вышло или учитель закончил экзамен.</p></div>');
      var root = document.getElementById('waitbox'); if (root) root.innerHTML = h; else paint(shell('#/exams', '<div id="waitbox">' + h + '</div>'));
    };
    var poll = function () {
      if (!/^#\/exam\/[^/]+\/wait/.test(location.hash)) { clearInterval(waitTimer); return; }
      API.examPing(id, { state: 'waiting' }).then(function (st) {
        srvOff = Date.parse(st.now) - Date.now() || 0;
        if (st.status === 'live' && !st.absent && !st.terminated && waitShown !== 'live') { waitShown = 'live'; }
        var sig = [st.status, st.absent, st.ends_at, exDone(id, ME.id)].join('|'); if (sig !== waitSig) { waitSig = sig; draw(st); }
        var t = document.querySelector('#waitbox b'); void t;
      }).catch(function () {});
    };
    var waitShown = '', waitSig = ''; clearInterval(waitTimer); waitTimer = setInterval(poll, 3000); poll();
  }
  /* ---------- экзамен: вход, защита, сдача ---------- */
  function exLeft() { return Math.max(0, (exRun.endsAt - exNow()) / 1000); }
  function exAnswered() { var n = 0, i; for (i = 0; i < exRun.c.length; i++) if (exRun.c[i]) n++; for (i = 0; i < exRun.o.length; i++) if (String(exRun.o[i] || '').trim()) n++; return n; }
  function exSave() { try { localStorage.setItem('cheminy_ex_' + ME.id + '_' + exRun.id, JSON.stringify(exRun)); } catch (x) {} }
  /* ответ изменился: учитель, администратор и родитель увидят его почти сразу */
  var exPingT = null;
  function exPingSoon() { clearTimeout(exPingT); exPingT = setTimeout(exPing, 800); }
  function exPing() {
    if (!exRun) return; var id = exRun.id; exRun.beat = Date.now(); exSave();
    var e = exById(id), ans = { c: [], o: [] }, i;
    if (e) { for (i = 0; i < e.n_closed; i++) ans.c.push(exRun.c[i] || ''); for (i = 0; i < e.n_open; i++) ans.o.push(String(exRun.o[i] || '').slice(0, 200)); }
    API.examPing(id, { answered: exAnswered(), strikes: PROCTOR.strikes(), state: 'writing', fs: PROCTOR.inFS(), answers: ans }).then(function (st) {
      if (!exRun || exRun.id !== id) return; srvOff = Date.parse(st.now) - Date.now() || 0; if (st.ends_at) exRun.endsAt = Date.parse(st.ends_at);
      if (st.strikes > PROCTOR.strikes()) PROCTOR.setStrikes(st.strikes);
      if (!exRun || exRun.sending) return;
      if (st.terminated) exFinish(id, true, (st.strikes || 0) >= EXIT_LIMIT ? 'limit' : 'teacher'); else if (st.status !== 'live') exFinish(id, false, 'time');
    }).catch(function () {});
  }
  /* ---------- экзамен ученика (версия 2): по одному вопросу, язык можно переключать ---------- */
  function exSeed(s) { var h = 2166136261 >>> 0, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function exPerm(n, rnd) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); if (!rnd) return a; for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* порядок вопросов и вариантов у каждого ученика свой, но всегда одинаковый для него (после перезагрузки не меняется) */
  function exLayout(e) {
    var qs = exQs(e), rnd = exSeed(ME.id + ':' + e.id), order = exPerm(qs.length, e.shuffle_q ? rnd : null), opt = {};
    qs.forEach(function (q, i) { if (q.t === 'c') opt[i] = exPerm(q.n || ((exRun.items[i] || {}).o || []).length, e.shuffle_o ? rnd : null); });
    return { qs: qs, order: order, opt: opt };
  }
  function exTextHtml(t) { return esc(String(t || '')).replace(/\n/g, '<br>'); }
  function drawExamRun2(e) {
    var ls = exLangs(e); if (ls.indexOf(exRun.lang) < 0) exRun.lang = ls[0];
    var h = '<div class="exshell"><div class="exbar"><div><span class="label" style="margin:0">' + __('Экзамен') + '</span><b class="rt">' + esc(e.title) + '</b></div><div class="runstat">' +
      (ls.length > 1 ? '<span class="seg exlang">' + ls.map(function (l) { return '<button type="button" data-act="exLang" data-l="' + l + '" class="' + (l === exRun.lang ? 'on' : '') + '">' + esc(LANGN[l]) + '</button>'; }).join('') + '</span>' : '') +
      '<span class="muted small">' + __('Нарушения') + ' <span id="exstr" class="chip ' + (exRun.strikes ? 'bad' : 'ok') + '">' + (exRun.strikes || 0) + ' / ' + EXIT_LIMIT + '</span></span><span class="timer" id="extl"></span></div></div>' +
      '<div id="exnav" class="exnav"></div><div id="exmain"></div></div>';
    $app.innerHTML = h; uLocDom($app); window.scrollTo(0, 0); exRender(e);
    var tick = function () { var t = document.getElementById('extl'); if (!t || !exRun) { clearInterval(exTimer); return; } var s = exLeft(); t.textContent = clk(s); t.classList.toggle('low', s <= 300); if (s <= 0) { clearInterval(exTimer); exFinish(e.id, false, 'time'); } };
    clearInterval(exTimer); exTimer = setInterval(tick, 1000); tick();
  }
  function exRender(e) {
    var lay = exLayout(e), N = lay.qs.length, pos = Math.max(0, Math.min(N - 1, exRun.cur || 0)), qi = lay.order[pos], q = lay.qs[qi], it = exRun.items[qi] || {}, L = exRun.lang;
    exRun.cur = pos;
    var nav = document.getElementById('exnav'), main = document.getElementById('exmain'); if (!nav || !main) return;
    nav.innerHTML = lay.order.map(function (k, p) { var qq = lay.qs[k], has = !!exGiven(exRun, qq).trim(); return '<button type="button" data-act="exGo" data-p="' + p + '" class="' + (p === pos ? 'cur ' : '') + (has ? 'has' : '') + '">' + (p + 1) + '</button>'; }).join('');
    var h = '<div class="card exqcard"><div class="exqh"><span class="label" style="margin:0">' + __('Вопрос') + ' ' + (pos + 1) + ' ' + __('из') + ' ' + N + '</span><span class="muted small">' + (q.t === 'c' ? __('выберите один ответ') : __('напишите ответ')) + ' · ' + fmtPts(q.p) + ' ' + __('балл.') + '</span></div>' +
      '<div class="exqt">' + exTextHtml(exTxt(it.q, L)) + '</div>';
    if (q.t === 'c') {
      var cur = exGiven(exRun, q);
      h += '<div class="exopts">' + lay.opt[qi].map(function (oj, p) { var v = LET[oj]; return '<button type="button" class="exopt' + (cur === v ? ' on' : '') + '" data-act="exPick" data-s="' + q.slot + '" data-v="' + v + '"><b>' + LET[p] + '</b><span>' + exTextHtml(exTxt((it.o || [])[oj], L)) + '</span></button>'; }).join('') + '</div>' +
        (cur ? '<button type="button" class="btn sm ghost" data-act="exPick" data-s="' + q.slot + '" data-v="">' + __('Убрать ответ') + '</button>' : '');
    } else h += '<label class="field" style="margin-top:12px"><span>' + __('Ваш ответ') + '</span><input data-exo="' + q.slot + '" value="' + esc(exRun.o[q.slot] || '') + '" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false"></label>';
    h += '</div><div class="row exfoot"><button type="button" class="btn ghost" data-act="exGo" data-p="' + (pos - 1) + '"' + (pos ? '' : ' disabled') + '>← ' + __('Назад') + '</button>' +
      (pos < N - 1 ? '<button type="button" class="btn" data-act="exGo" data-p="' + (pos + 1) + '">' + __('Далее') + ' →</button>' : '') +
      '<span style="flex:1"></span><span class="muted small">' + __('Отвечено:') + ' ' + exAnswered() + ' / ' + N + '</span><button type="button" class="btn' + (pos < N - 1 ? ' ghost' : '') + '" data-act="exAsk">' + __('Сдать экзамен') + '</button></div>';
    main.innerHTML = h; uLocDom(main);
    var inp = main.querySelector('[data-exo]'); if (inp) inp.focus();
  }
  /* своё окно подтверждения: системное confirm() выбивает из полного экрана и засчитывалось как нарушение */
  function exAsk(id) {
    var e = exById(id); if (!e || !exRun) return; var qs = exQs(e), lay = exV2(e) ? exLayout(e) : null, miss = [];
    (lay ? lay.order : qs.map(function (_, i) { return i; })).forEach(function (k, p) { if (!exGiven(exRun, qs[k]).trim()) miss.push(p + 1); });
    var o = document.createElement('div'); o.className = 'mdlg exask';
    o.innerHTML = '<div class="card mdlg-in" role="alertdialog"><h3>' + __('Сдать экзамен?') + '</h3><p>' + __('Отвечено:') + ' <b>' + exAnswered() + ' / ' + qs.length + '</b>.' + (miss.length ? ' ' + __('Без ответа:') + ' ' + miss.slice(0, 20).join(', ') + (miss.length > 20 ? '…' : '') + '.' : '') + ' ' + __('После сдачи изменить ответы нельзя.') + '</p><div class="row" style="margin-top:14px"><button class="btn ghost" data-g="no">' + __('Вернуться к вопросам') + '</button><button class="btn" data-g="yes">' + __('Сдать') + '</button></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (ev) { var g = ev.target.dataset && ev.target.dataset.g; if (!g) return; o.remove(); if (g === 'yes') exFinish(id); });
  }
  function pageExamRun(id) {
    var e = exById(id); if (!e || ME.role !== 'student' || exDone(id, ME.id) || (e.absent || []).indexOf(ME.id) >= 0 || e.status !== 'live') { if (exRun) { PROCTOR.stop(); exRun = null; } return go('#/exams'); }
    var k = 'cheminy_ex_' + ME.id + '_' + id, saved = null; try { saved = JSON.parse(localStorage.getItem(k)); } catch (x) {}
    if (exRun && exRun.id === id) { drawExamRun(e); return; }
    if (PROCTOR.otherTab({ user: ME.id, exam: id })) { PROCTOR.stop(); API.examEvent(id, 'second_tab', '', false); paint('<div class="exshell"><div class="card center" style="margin:60px auto;max-width:520px"><h3>' + __('Экзамен уже открыт в другой вкладке') + '</h3><p class="muted">' + __('Закройте эту вкладку и вернитесь к первой. Попытка записана.') + '</p></div></div>'); return; }
    var resumed = !!(saved && saved.id === id && saved.startedAt === e.started_at);
    exRun = resumed ? saved : { id: id, startedAt: e.started_at, c: [], o: [], strikes: 0, cur: 0, lang: exLangs(e)[0] };
    if (!exRun.lang) exRun.lang = exLangs(e).indexOf(I18N.lang) >= 0 ? I18N.lang : exLangs(e)[0];
    exRun.endsAt = exEndMs(e);
    var gap = resumed ? Date.now() - (saved.beat || 0) : 0, wasAway = resumed && saved.away; exRun.beat = Date.now(); exSave();
    var go2 = function () {
      if (e.offline && exNetOk !== id) {
        PROCTOR.netCheck().then(function (on) {
          if (!exRun || exRun.id !== id) return;
          var cont = function () { if (exRun && exRun.id === id) { exNetOk = id; go2(); exNetOk = null; } };
          if (!on) return cont();
          PROCTOR.gate({ label: e.title }).then(cont, function () { exRun = null; go('#/exams'); });
        });
        return;
      }
      PROCTOR.start({ kind: 'exam', offline: !!e.offline, user: ME.id, exam: id, name: nm(ME), code: String(ME.id).slice(-4).toUpperCase(), strikes: exRun.strikes || 0, limit: EXIT_LIMIT, resumed: resumed,
        report: function (kind, detail, strike) { return API.examEvent(id, kind, detail, strike); },
        onStrike: function (n, away) { if (!exRun) return; exRun.strikes = n; exRun.away = !!away; exSave(); var b = document.getElementById('exstr'); if (b) { b.textContent = n + ' / ' + EXIT_LIMIT; b.className = 'chip ' + (n ? 'bad' : 'ok'); } exPing(); },
        onUnload: function () { if (exRun) { exRun.beat = Date.now(); exRun.away = false; exSave(); } },
        onEnd: function () { toast(__('Работа завершена из-за нарушений. Решённые ответы засчитаны.')); exFinish(id, true, 'limit'); }, ping: exPing });
      /* ученик закрыл вкладку или ушёл с сайта и открыл экзамен снова: это выход со страницы */
      if (resumed) { if (!wasAway && gap > 15000) PROCTOR.violation('reopened', Math.round(gap / 1000) + 's'); else { PROCTOR.note('reloaded', Math.round(gap / 1000) + 's'); if (wasAway && exRun.strikes) PROCTOR.info(); } }
      drawExamRun(e); exPing();
    };
    if (exV2(e) && !(exRun.items && exRun.items.length)) {
      paint('<div class="exshell"><div class="card center" style="margin:60px auto;max-width:520px"><p class="muted">' + __('Загружаем вопросы…') + '</p></div></div>');
      API.getExamQuestions(id).then(function (items) { if (!exRun || exRun.id !== id) return; exRun.items = items || []; exSave(); go2(); })
        .catch(function (er) { paint('<div class="exshell"><div class="card center" style="margin:60px auto;max-width:520px"><h3>' + __('Не удалось загрузить вопросы') + '</h3><p class="muted">' + esc(API.niceError(er)) + '</p><button class="btn" onclick="location.reload()">' + __('Попробовать снова') + '</button></div></div>'); exRun = null; });
    } else go2();
  }
  function drawExamRun(e) {
    if (exV2(e)) return drawExamRun2(e);
    var id = e.id, h = '<div class="exshell"><div class="exbar"><div><span class="label" style="margin:0">' + __('Экзамен') + '</span><b class="rt">' + esc(e.title) + '</b></div><div class="runstat"><span class="muted small">' + __('Нарушения') + ' <span id="exstr" class="chip ' + (exRun.strikes ? 'bad' : 'ok') + '">' + (exRun.strikes || 0) + ' / ' + EXIT_LIMIT + '</span></span><span class="timer" id="extl"></span></div></div>' +
      __('<div class="notice info" style="margin:12px 0">Ответы сохраняются на этом устройстве. По окончании времени экзамен сдаётся сам. Выходить из полного экрана и переключаться нельзя. Учитель, администратор и ваши родители видят ваши ответы в реальном времени.</div>') +
      (e.pdf_url ? '<p><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(e.pdf_url) + __('" data-pdf="1">Открыть PDF с вопросами</a></p>') : __('<p class="muted">Вопросы выдаёт учитель.</p>')) + '<form data-form="exsubmit" data-id="' + id + '" class="card" style="margin-top:14px" autocomplete="off">';
    if (e.n_closed) { h += __('<h3>Закрытые вопросы</h3><div class="exgrid">'); for (var i = 0; i < e.n_closed; i++) h += '<label class="exq"><b>' + (i + 1) + '</b><select data-exc="' + i + '"><option value="">—</option>' + 'ABCDE'.split('').map(function (L) { return '<option' + (exRun.c[i] === L ? ' selected' : '') + '>' + L + '</option>'; }).join('') + '</select></label>'; h += '</div>'; }
    if (e.n_open) { h += __('<h3 style="margin-top:18px">Открытые вопросы</h3>'); for (var j = 0; j < e.n_open; j++) h += __('<label class="field"><span>Вопрос ') + (e.n_closed + j + 1) + '</span><input data-exo="' + j + '" value="' + esc(exRun.o[j] || '') + '" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'; }
    h += __('<div class="row" style="margin-top:16px"><button class="btn" type="submit">Сдать экзамен</button></div></form></div>');
    $app.innerHTML = h; uLocDom($app); window.scrollTo(0, 0);
    var tick = function () { var t = document.getElementById('extl'); if (!t || !exRun) { clearInterval(exTimer); return; } var s = exLeft(); t.textContent = clk(s); t.classList.toggle('low', s <= 300); if (s <= 0) { clearInterval(exTimer); exFinish(id, false, 'time'); } };
    clearInterval(exTimer); exTimer = setInterval(tick, 1000); tick();
  }
  var exNetOk = null;
  function exFinish(id, left, reason) {
    var r = exRun; if (!r || r.id !== id || r.sending) return;
    var e = exById(id), c = [], o = [], i;
    if (e && e.offline && PROCTOR.active() && !r.netOk) {
      if (r.waitNet) return; r.waitNet = true; clearInterval(exTimer); PROCTOR.allowNet();
      document.querySelectorAll('[data-exc]').forEach(function (x) { r.c[+x.dataset.exc] = x.value; }); document.querySelectorAll('[data-exo]').forEach(function (x) { r.o[+x.dataset.exo] = x.value; }); exSave();
      PROCTOR.waitOnline({ title: reason === 'time' ? __('Время вышло') : reason === 'limit' ? __('Работа завершена из-за нарушений') : __('Включите интернет'), text: __('Ответы сохранены на этом устройстве. Выключите авиарежим — работа отправится учителю сама.') })
        .then(function () { return PROCTOR.flushAll(); }).then(function () { r.netOk = true; exFinish(id, left, reason); });
      return;
    }
    r.sending = true;
    document.querySelectorAll('[data-exc]').forEach(function (x) { r.c[+x.dataset.exc] = x.value; }); document.querySelectorAll('[data-exo]').forEach(function (x) { r.o[+x.dataset.exo] = x.value; });
    for (i = 0; i < e.n_closed; i++) c.push(r.c[i] || ''); for (i = 0; i < e.n_open; i++) o.push(r.o[i] || '');
    clearInterval(exTimer); var strikes = PROCTOR.strikes();
    API.examEvent(id, reason === 'teacher' ? 'teacher_end' : reason === 'time' ? 'time_up' : 'submitted', '', false);
    PROCTOR.stop();
    var done = function () { try { localStorage.removeItem('cheminy_ex_' + ME.id + '_' + id); } catch (x) {} exRun = null; };
    API.submitExam(id, { c: c, o: o, left: !!left, exits: strikes, strikes: strikes, reason: reason || '' }, e.started_at).then(function () { done(); return refresh(); }).then(function () { go('#/exams'); toast(__('Экзамен сдан. Результат появится после публикации.')); }).catch(function (er) { done(); refresh().then(function () { go('#/exams'); }); fail(er); });
  }
  function pageExamResults(id) {
    if (!isStaff()) return go('#/'); var e = exById(id); if (!e) return go('#/exams');
    var sts = D.profiles.filter(function (p) { return p.role === 'student' && p.group_id === e.group_id; });
    API.examEvents(id).catch(function () { return []; }).then(function (evs) {
      var h = __('<span class="label">Результаты</span><h1>') + esc(e.title) + '</h1><p class="muted">' + exWhen(e) + __(' · группа ') + esc(gName(e.group_id)) + ' · ' + (e.published ? __('результаты опубликованы') : __('результаты не опубликованы')) + '</p>' + (e.published ? '' : '<div class="row" style="margin:14px 0"><a class="btn ghost" href="#/exam/' + e.id + __('/edit">Изменить ключ</a><button class="btn ghost" data-act="exRegrade">Перепроверить все работы</button></div>')) + __('<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Ученик</th><th>Результат</th><th>Нарушения</th><th></th></tr></thead><tbody>') +
        sts.map(function (s) {
          var a = exAtt(e.id, s.id), away = (e.absent || []).indexOf(s.id) >= 0, my = evs.filter(function (x) { return x.user_id === s.id; }), st = my.filter(function (x) { return x.strike; }).length;
          var res = away ? __('<span class="chip bad">Отсутствовал</span> ') + pcChip(0) : (a ? pcChip(a.score / a.total * 100) + ' <span class="muted small">' + fmtPts(a.score) + __(' из ') + fmtPts(a.total) + '</span>' : __('<span class="muted">не сдал(а)</span>')) + (a && a.answers && a.answers.left ? __(' <span class="chip warn">работа завершена из-за нарушений</span>') : '');
          var vio = my.length ? '<details><summary>' + (st ? '<span class="chip bad">' + st + '</span> ' : '') + my.length + '</summary><div class="small">' + my.map(function (x) { return '<div>' + evTime(x.at) + ' · ' + esc(evLabel(x.kind)) + (x.detail ? ' <span class="muted">' + esc(evDetail(x)) + '</span>' : '') + '</div>'; }).join('') + '</div></details>' : '<span class="muted">—</span>';
          return '<tr><td>' + esc(nm(s)) + '</td><td>' + res + '</td><td>' + vio + '</td><td>' + (a ? '<a class="btn sm ghost" href="#/exam/' + e.id + '/review/' + s.id + __('">Разбор</a>') : '') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
      paint(shell('#/exams', h));
    });
  }
  /* ---------- онлайн-монитор экзамена для учителя и администратора ---------- */
  var mon = { id: null, timer: null, seen: null, data: null, open: {}, all: false };
  var HIGH = { left_page: 1, away_long: 1, repeated_attempts: 1, second_tab: 1, devtools: 1, fullscreen_exit: 1, net_on: 1 };
  function pageExamLive(id) {
    if (!isStaff()) return go('#/'); var e0 = exById(id); if (!e0 || e0.status === 'draft') return go('#/exams');
    mon.id = id; mon.seen = null; mon.data = null; mon.prevAns = null; clearInterval(mon.timer);
    paint(shell('#/exams', '<div id="monbox"><p class="muted">' + __('Загрузка…') + '</p></div>'));
    var tick = function () {
      if (!/^#\/exam\/[^/]+\/live/.test(location.hash) || mon.id !== id) { clearInterval(mon.timer); return; }
      API.examLive(id).then(function (d) { srvOff = Date.parse(d.exam.now) - Date.now() || 0; mon.data = d; drawMon(d); }).catch(function () {});
    };
    mon.timer = setInterval(tick, 2000); tick();
  }
  function drawMon(d) {
    var e = d.exam, box = document.getElementById('monbox'); if (!box) return;
    var total = exQs(e).length, rows = d.rows, live = e.status === 'live', left = e.ends_at ? (Date.parse(e.ends_at) - exNow()) / 1000 : 0;
    var cnt = { here: 0, done: 0, away: 0, vio: 0 }; rows.forEach(function (r) { if (r.absent) cnt.away++; else if (r.done) cnt.done++; else if (r.online) cnt.here++; if (r.strikes) cnt.vio++; });
    var firstLoad = mon.seen === null; mon.seen = mon.seen || {};
    var fresh = []; d.events.slice().reverse().forEach(function (x) { if (!mon.seen[x.id]) { mon.seen[x.id] = 1; if (!firstLoad && live && x.strike) fresh.push(x); } });
    if (fresh.length === 1) toast('⚠ ' + fresh[0].name + ': ' + evLabel(fresh[0].kind)); else if (fresh.length > 1) toast('⚠ ' + __('Новых нарушений:') + ' ' + fresh.length);
    var h = __('<a class="crumb link" href="#/exams">← Экзамены</a><span class="label">') + (live ? __('Идёт экзамен') : __('События экзамена')) + '</span><h1>' + esc(e.title) + '</h1><p class="muted">' + exWhen(e) + ' · ' + e.minutes + (e.extra_min ? '+' + e.extra_min : '') + __(' мин · группа ') + esc(gName(e.group_id)) + ' · ' + esc(exLangName(exLangs(e))) + '</p>' +
      '<div class="monstats"><div class="card flat"><span class="muted small">' + __('Осталось') + '</span><b class="big' + (live && left <= 300 ? ' low' : '') + '">' + (live ? clk(left) : '—') + '</b></div><div class="card flat"><span class="muted small">' + __('Пишут сейчас') + '</span><b class="big">' + cnt.here + '</b></div><div class="card flat"><span class="muted small">' + __('Сдали') + '</span><b class="big">' + cnt.done + '</b></div><div class="card flat"><span class="muted small">' + __('Отсутствуют') + '</span><b class="big">' + cnt.away + '</b></div><div class="card flat"><span class="muted small">' + __('С нарушениями') + '</span><b class="big' + (cnt.vio ? ' bad' : '') + '">' + cnt.vio + '</b></div></div>' +
      (live ? '<div class="row" style="margin:14px 0"><button class="btn ghost sm" data-act="exExtend" data-id="' + e.id + '" data-m="5">' + __('+5 минут всем') + '</button><button class="btn ghost sm" data-act="exExtend" data-id="' + e.id + '" data-m="10">' + __('+10 минут всем') + '</button><button class="btn sm danger" data-act="exEndAll" data-id="' + e.id + '">' + __('Завершить для всех') + '</button></div>' : '') +
      '<div class="card" style="margin-top:14px"><div class="tblwrap"><table class="tbl"><thead><tr><th>' + __('Ученик') + '</th><th>' + __('Статус') + '</th><th>' + __('Отвечено') + '</th><th>' + __('Нарушения') + '</th><th>' + __('Полный экран') + '</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr' + (r.strikes ? ' class="vio"' : '') + '><td>' + esc(r.name) + '</td><td>' + stChip(r, e) + '</td><td>' + (r.absent ? '—' : r.answered + ' / ' + total) + '</td><td>' + (r.strikes ? '<span class="chip bad">' + r.strikes + ' / ' + EXIT_LIMIT + '</span>' : '<span class="muted">—</span>') + '</td><td>' + (r.absent || r.done || !r.seen ? '—' : (r.fs ? '<span class="chip ok">' + __('да') + '</span>' : '<span class="chip warn">' + __('нет') + '</span>')) + '</td><td>' + (live && !r.absent && !r.done && !r.terminated ? '<button class="btn sm ghost" data-act="exKick" data-id="' + e.id + '" data-u="' + r.user_id + '">' + __('Завершить работу') + '</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      evLog(d);
    h += ansMatrix(d);
    box.innerHTML = h;
    box.querySelectorAll('details[data-evu]').forEach(function (x) { x.addEventListener('toggle', function () { mon.open[x.dataset.evu] = x.open; }); });
  }
  /* журнал событий: по одной строке на ученика, подробности раскрываются; по умолчанию только нарушения */
  /* блоки монитора можно скрыть (например, если экран виден классу); выбор запоминается на устройстве. Ответы по умолчанию скрыты. */
  function monHid(k) { try { var v = JSON.parse(localStorage.getItem('cheminy_mon_hide') || '{}'); return k in v ? !!v[k] : k === 'ans'; } catch (x) { return k === 'ans'; } }
  function monTog(k) { var v = {}; try { v = JSON.parse(localStorage.getItem('cheminy_mon_hide') || '{}'); } catch (x) {} v[k] = !monHid(k); try { localStorage.setItem('cheminy_mon_hide', JSON.stringify(v)); } catch (x) {} }
  function monBtn(k) { return '<button class="btn sm ghost" data-act="monHide" data-k="' + k + '">' + (monHid(k) ? __('Показать') : __('Скрыть')) + '</button>'; }
  var EVQUIET = { started: 1, fullscreen_on: 1, returned: 1, online: 1, reloaded: 1, submitted: 1, time_up: 1, teacher_end: 1, idle: 1, offline: 1, net_off: 1 };
  function evLog(d) {
    var by = {}, order = [], all = mon.all;
    d.events.forEach(function (x) { if (!all && EVQUIET[x.kind]) return; if (!by[x.user_id]) { by[x.user_id] = []; order.push(x.user_id); } by[x.user_id].push(x); });
    var nm2 = {}; d.rows.forEach(function (r) { nm2[r.user_id] = r; });
    order.sort(function (a, b) { return ((nm2[b] || {}).strikes || 0) - ((nm2[a] || {}).strikes || 0) || (by[a][0].at < by[b][0].at ? 1 : -1); });
    var h = '<div class="card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('Журнал событий') + '</h3><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">' + (monHid('ev') ? '' : '<button class="btn sm ghost" data-act="monAll">' + (all ? __('Только нарушения') : __('Показать все события')) + '</button>') + monBtn('ev') + '</span></div>';
    if (monHid('ev')) return h + '<p class="muted small" style="margin:0">' + __('Журнал скрыт.') + '</p></div>';
    if (!order.length) return h + '<p class="muted" style="margin:0">' + (all ? __('Событий пока нет.') : __('Нарушений пока нет.')) + '</p></div>';
    h += '<div class="evgrp">' + order.map(function (u) {
      var list = by[u], r = nm2[u] || {}, last = list[0], strikes = list.filter(function (x) { return x.strike; }).length, soft = list.filter(function (x) { return !x.strike && !EVQUIET[x.kind]; }).length;
      return '<details data-evu="' + u + '"' + (mon.open[u] ? ' open' : '') + '><summary><b>' + esc(last.name) + '</b>' + (r.strikes ? ' <span class="chip bad">' + r.strikes + ' / ' + EXIT_LIMIT + '</span>' : '') + (soft ? ' <span class="chip warn">' + __('попыток:') + ' ' + soft + '</span>' : '') +
        ' <span class="muted small">' + __('последнее:') + ' ' + esc(evLabel(last.kind)) + ', ' + evTime(last.at) + '</span></summary><div class="evlist">' +
        list.slice(0, 60).map(function (x) { return '<div class="evl' + (x.strike ? ' hi' : '') + '"><span class="muted small">' + evTime(x.at) + '</span> ' + esc(evLabel(x.kind)) + (x.detail ? ' <span class="muted small">' + esc(evDetail(x)) + '</span>' : '') + '</div>'; }).join('') +
        (list.length > 60 ? '<div class="muted small">… ' + __('и ещё') + ' ' + (list.length - 60) + '</div>' : '') + '</div></details>';
    }).join('') + '</div>';
    return h + '</div>';
  }
  /* все ответы группы: строка — ученик, столбец — вопрос по порядку; верно/неверно по ключу; только что изменённое подсвечивается */
  function ansMatrix(d) {
    var e = d.exam, key = d.key || {}, rows = d.rows.filter(function (r) { return !r.absent; }), prev = mon.prevAns, cur = {}, qs = exQs(e);
    if (!qs.length) return '';
    var head = '<th>' + __('Ученик') + '</th>' + qs.map(function (q) { return '<th class="' + q.t + '">' + q.num + '</th>'; }).join('');
    var body = rows.map(function (r) {
      var a = r.answers || {}, tds = '<td class="nm"><a href="#/exam/' + e.id + '/watch/' + r.user_id + '">' + esc(r.name) + '</a></td>';
      qs.forEach(function (q) {
        var v = exGiven(a, q).trim(), k = r.user_id + ':' + q.num, st;
        if (q.t === 'c') { var kk = String((key.closed || [])[q.slot] || '').toUpperCase(); st = !v ? 'emp' : kk ? (v.toUpperCase() === kk ? 'ok' : 'no') : ''; }
        else { var acc = ((key.open || [])[q.slot] || []).map(exNorm); st = !v ? 'emp' : acc.length ? (acc.indexOf(exNorm(v)) >= 0 ? 'ok' : 'no') : ''; }
        cur[k] = v; tds += '<td class="' + q.t + ' ' + st + (prev && prev[k] !== v && v ? ' flash' : '') + '"' + (q.t === 'o' ? ' title="' + esc(v) + '"' : '') + '>' + (v ? esc(v) : '·') + '</td>';
      });
      return '<tr>' + tds + '</tr>';
    }).join('');
    mon.prevAns = cur;
    if (monHid('ans')) return '<div class="card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('Ответы учеников в реальном времени') + '</h3>' + monBtn('ans') + '</div><p class="muted small" style="margin:0">' + __('Ответы скрыты, чтобы их не было видно на общем экране.') + '</p></div>';
    return '<div class="card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('Ответы учеников в реальном времени') + '</h3>' + monBtn('ans') + '</div>' +
      '<p class="muted small" style="margin:0 0 8px">' + __('Зелёный — верно, красный — неверно по ключу. Нажмите на имя, чтобы открыть ответы ученика.') + '</p>' +
      '<div class="tblwrap"><table class="tbl amx"><thead><tr>' + head + '</tr></thead><tbody>' + (body || '<tr><td class="muted">—</td></tr>') + '</tbody></table></div></div>';
  }
  function exNorm(x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').replace(/[.,;]+$/, '').trim(); }

  /* ---------- наблюдение за ответами одного ученика: учитель, администратор, родитель ---------- */
  var wat = { id: null, uid: null, timer: null, prev: null, key: null };
  function canWatch(uid) { return isStaff() || (ME.role === 'parent' && D.links.some(function (l) { return l.parent_id === ME.id && l.student_id === uid && l.status === 'approved'; })); }
  function pageExamWatch(id, uid) {
    if (!uid || !canWatch(uid)) return go('#/exams');
    clearInterval(wat.timer);
    wat = { id: id, uid: uid, timer: null, prev: null, key: null };
    paint(shell('#/exams', '<div id="watbox"><p class="muted">' + __('Загрузка…') + '</p></div>'));
    if (isStaff() && API.getExamKey) API.getExamKey(id).then(function (k) { wat.key = k; }).catch(function () {});
    var here = '#/exam/' + id + '/watch/' + uid;
    var tick = function () {
      if (location.hash.indexOf(here) !== 0 || wat.id !== id) { clearInterval(wat.timer); return; }
      API.examWatch(id, uid).then(function (d) { srvOff = Date.parse(d.exam.now) - Date.now() || 0; drawWatch(d); })
        .catch(function (er) { var b = document.getElementById('watbox'); if (b && !b.dataset.ok) b.innerHTML = '<div class="notice err">' + esc(API.niceError(er)) + '</div>'; });
    };
    wat.timer = setInterval(tick, 2000); tick();
  }
  function drawWatch(d) {
    var box = document.getElementById('watbox'); if (!box) return; box.dataset.ok = '1';
    var e = d.exam, a = d.answers || {}, c = a.c || [], o = a.o || [], live = e.status === 'live', staff = isStaff(), key = staff ? wat.key : null;
    var total = exQs(e).length, answered = 0, i, prev = wat.prev, cur = {};
    for (i = 0; i < c.length; i++) if (c[i]) answered++;
    for (i = 0; i < o.length; i++) if (String(o[i] || '').trim()) answered++;
    var left = e.ends_at ? (Date.parse(e.ends_at) - exNow()) / 1000 : 0;
    var st = d.absent ? '<span class="chip bad">' + __('Отсутствует') + '</span>' : d.done ? '<span class="chip ok">' + __('Сдал(а) экзамен') + '</span>' : d.terminated ? '<span class="chip bad">' + __('Работа завершена учителем') + '</span>' :
      !live ? '<span class="chip">' + (e.status === 'scheduled' ? __('Экзамен ещё не начался') : __('Экзамен завершён')) + '</span>' :
      d.online ? '<span class="chip ok">● ' + __('Пишет сейчас') + '</span>' : '<span class="chip warn">' + __('Не в сети') + (d.seen ? ' · ' + C.ago(d.seen).text : '') + '</span>';
    var h = '<a class="crumb link" href="' + (staff ? '#/exam/' + e.id + '/live' : '#/exams') + '">← ' + (staff ? __('Онлайн-монитор') : __('Экзамены')) + '</a>' +
      '<span class="label">' + (live ? __('Наблюдение за экзаменом') : __('Ответы на экзамене')) + '</span><h1>' + esc(e.title) + '</h1>' +
      '<div class="watwho">' + AVATARS.img({ avatar: d.student.avatar, first_name: d.student.name }, 44) + '<div><b>' + esc(d.student.name) + '</b><div style="margin-top:4px">' + st + '</div></div></div>' +
      '<div class="monstats w3"><div class="card flat"><span class="muted small">' + __('Осталось') + '</span><b class="big' + (live && left <= 300 ? ' low' : '') + '">' + (live ? clk(left) : '—') + '</b></div>' +
      '<div class="card flat"><span class="muted small">' + __('Отвечено') + '</span><b class="big">' + answered + ' / ' + total + '</b></div>' +
      '<div class="card flat"><span class="muted small">' + __('Нарушения') + '</span><b class="big' + (d.strikes ? ' low' : '') + '">' + d.strikes + ' / ' + EXIT_LIMIT + '</b></div></div>' +
      (staff ? '' : '<div class="notice info" style="margin:14px 0">' + __('Вы видите ответы ребёнка в реальном времени: страница обновляется сама. Верные ответы и баллы будут видны после того, как учитель опубликует результаты.') + '</div>');
    var qs = exQs(e);
    wat.last = d;
    if (staff && monHid('ans')) { h += '<div class="card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('Ответы по вопросам') + '</h3>' + monBtn('ans') + '</div><p class="muted small" style="margin:0">' + __('Ответы скрыты, чтобы их не было видно на общем экране.') + '</p></div>'; wat.prev = cur; box.innerHTML = h; return; }
    h += '<div class="card" style="margin-top:14px"><div class="sec-h" style="margin-top:0"><h3 style="margin:0">' + __('Ответы по вопросам') + '</h3>' + (staff ? monBtn('ans') : '') + '</div><div class="wgrid">';
    qs.forEach(function (q) {
      var v = exGiven(a, q).trim(), st;
      if (q.t === 'c') { var kk = key && key.closed ? String(key.closed[q.slot] || '').toUpperCase() : ''; st = !v ? 'emp' : kk ? (v.toUpperCase() === kk ? 'ok' : 'no') : 'has'; }
      else { var acc = key && key.open ? (key.open[q.slot] || []).map(exNorm) : []; st = !v ? 'emp' : acc.length ? (acc.indexOf(exNorm(v)) >= 0 ? 'ok' : 'no') : 'has'; }
      cur['q' + q.num] = v;
      h += '<div class="wcell ' + (q.t === 'o' ? 'wo ' : '') + st + (prev && prev['q' + q.num] !== v && v ? ' flash' : '') + '"' + (q.t === 'o' ? ' title="' + esc(v) + '"' : '') + '><span>' + q.num + '</span><b>' + (v ? esc(v) : '—') + '</b></div>';
    });
    h += '</div></div>';
    if (d.answers_at && live) h += '<p class="muted small" style="margin-top:10px">' + __('Последнее изменение ответов: ') + new Date(d.answers_at).toLocaleTimeString(I18N.loc) + '</p>';
    wat.prev = cur; box.innerHTML = h;
  }
  var rev = { id: null, qs: null };
  function pageExamReview(id, uid) {
    var e = exById(id), a = e && exAtt(id, uid), s = pById(uid) || {}; if (!e || !a || !a.detail) return go('#/exams');
    if (exV2(e) && rev.id !== id) { rev = { id: id, qs: [] }; API.getExamQuestions(id).then(function (q) { rev.qs = q || []; if (location.hash.indexOf('#/exam/' + id + '/review/') === 0) pageExamReview(id, uid); }).catch(function () {}); }
    var staff = isStaff(), p = a.total ? a.score / a.total * 100 : 0, L = exLangs(e)[0], its = rev.id === id ? rev.qs || [] : [];
    if (exLangs(e).indexOf(I18N.lang) >= 0) L = I18N.lang;
    var rows = a.detail.map(function (d, i) { return { d: d, i: i, q: d.q || i + 1 }; }).sort(function (x, y) { return x.q - y.q; });
    var show = function (d, val) { if (!val) return ''; var it = its[d.q - 1]; if (d.k === 'c' && it && it.o) { var j = LET.indexOf(String(val).toUpperCase()); if (j >= 0 && it.o[j]) return '<b>' + esc(val) + ')</b> ' + esc(exTxt(it.o[j], L)); } return esc(val); };
    var h = '<span class="label">' + __('Разбор экзамена') + '</span><h1>' + esc(e.title) + '</h1><p class="muted">' + esc(nm(s)) + __(' · начал(а): ') + new Date(a.started_at).toLocaleString(I18N.loc) + __(' · закончил(а): ') + new Date(a.finished_at).toLocaleString(I18N.loc) + __(' · потрачено: ') + TS.fmtDur(Math.round((new Date(a.finished_at) - new Date(a.started_at)) / 1000)) + '</p>' +
      '<div class="card" style="margin-top:14px">' + (a.answers && a.answers.left ? '<div class="notice warn" style="margin-bottom:10px">' + __('Работа завершена автоматически из-за нарушений, решённые ответы засчитаны.') + '</div>' : '') + pcChip(p) + ' <b style="margin-left:8px">' + fmtPts(a.score) + __(' из ') + fmtPts(a.total) + ' ' + __('балл.') + '</b>' +
      '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px">' + rows.map(function (r) { var d = r.d, part = d.got != null && +d.got > 0 && +d.got < +d.p; return '<span class="resq ' + (part ? 'part' : d.ok ? 'ok' : (d.given ? 'no' : 'skip')) + '">' + r.q + '</span>'; }).join('') + '</div></div>' +
      (staff ? '<p class="muted small" style="margin:12px 0 0">' + __('Можно засчитать или снять ответ целиком, либо поставить любые баллы от 0 до максимума вопроса и нажать «OK».') + '</p>' : '') +
      '<div class="card" style="margin-top:12px"><div class="tblwrap"><table class="tbl revt"><thead><tr><th>№</th>' + (its.length ? '<th>' + __('Вопрос') + '</th>' : '') + '<th>' + __('Ответ') + '</th><th>' + __('Верный ответ') + '</th><th>' + __('Баллы') + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var d = r.d, i = r.i, mx = d.p != null ? +d.p : 1, got = d.got != null ? +d.got : (d.ok ? 1 : 0), it = its[d.q - 1];
        var pts = staff ? '<div class="revpts"><button class="btn sm ghost" data-act="exItem" data-a="' + a.id + '" data-i="' + i + '" data-v="' + (d.ok ? 0 : 1) + '">' + (d.ok ? __('Снять') : __('Засчитать')) + '</button><input type="number" min="0" max="' + mx + '" step="0.5" value="' + got + '" id="pt' + i + '"> <span class="muted small">/ ' + fmtPts(mx) + '</span><button class="btn sm ghost" data-act="exPts" data-a="' + a.id + '" data-i="' + i + '">OK</button></div>' :
          '<b>' + fmtPts(got) + '</b> <span class="muted small">/ ' + fmtPts(mx) + '</span>';
        return '<tr class="' + (got >= mx ? 'ok' : got > 0 ? 'part' : 'no') + '"><td>' + r.q + '</td>' + (its.length ? '<td class="revq">' + (it ? esc(exTxt(it.q, L)) : '') + '</td>' : '') + '<td>' + (d.given ? show(d, d.given) : '<span class="muted">' + __('нет ответа') + '</span>') + '</td><td>' + show(d, d.correct) + '</td><td>' + pts + '</td></tr>';
      }).join('') + '</tbody></table></div></div><div class="row" style="margin-top:14px">' + (staff ? '<button class="btn ghost" data-act="exRegrade" data-id="' + e.id + '" data-a="' + a.id + '">' + __('Перепроверить по ключу') + '</button>' : '') + '<a class="btn ghost" href="javascript:history.back()">' + __('Назад') + '</a></div>';
    keepScroll = true; paint(shell('#/exams', h)); keepScroll = false;
  }
  var jgroup = null;
  function pageJournal() {
    var staff = isStaff(), gids = staff ? D.groups.map(function (g) { return g.id; }) : D.exams.map(function (e) { return e.group_id; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (!gids.length) { paint(shell('#/journal', __('<h1>Журнал</h1><div class="card flat" style="margin-top:14px"><p class="muted" style="margin:0">Журнал появится, когда у группы будут экзамены.</p></div>'))); return; }
    if (gids.indexOf(jgroup) < 0) jgroup = gids[0];
    var exs = D.exams.filter(function (e) { return e.group_id === jgroup; }).sort(function (a, b) { return a.exam_date < b.exam_date ? -1 : 1; }), rows = {}, order = [];
    var add = function (id, name) { if (!rows[id]) { rows[id] = name; order.push(id); } };
    D.profiles.filter(function (p) { return p.role === 'student' && p.group_id === jgroup; }).forEach(function (p) { add(p.id, nm(p)); });
    D.journal.forEach(function (j) { if (j.group_id === jgroup || !j.group_id) add(j.user_id, j.name || '—'); });
    order.sort(function (a, b) { return rows[a] < rows[b] ? -1 : 1; });
    var h = '<h1>' + __('Журнал') + ' · ' + esc(gName(jgroup)) + '</h1><div class="jlegend">' + [[90, '86–100%'], [75, '66–85,9%'], [50, '30–65,9%'], [10, '< 30%']].map(function (x) { return '<span class="chip pc-' + TS.band(x[0]) + '">' + x[1] + '</span>'; }).join('') + '</div>';
    if (gids.length > 1) h += __('<label class="field" style="max-width:280px"><span>Группа</span><select id="jgsel">') + gids.map(function (g) { return '<option value="' + g + '"' + (g === jgroup ? ' selected' : '') + '>' + esc(gName(g)) + '</option>'; }).join('') + '</select></label>';
    if (!exs.length) h += __('<div class="card flat"><p class="muted" style="margin:0">В этой группе ещё нет экзаменов.</p></div>');
    else h += __('<div class="card"><div class="tblwrap"><table class="tbl jt"><thead><tr><th>Ученик</th>') + exs.map(function (e) { return '<th>' + esc(e.title) + '<div class="muted small">' + new Date(e.exam_date + 'T00:00:00').toLocaleDateString(I18N.loc, { day: 'numeric', month: 'short' }) + '</div></th>'; }).join('') + '</tr></thead><tbody>' +
      order.map(function (id) {
        return '<tr><td>' + esc(rows[id]) + '</td>' + exs.map(function (e) {
          var j = D.journal.filter(function (x) { return x.exam_id === e.id && x.user_id === id; })[0], at = exAtt(e.id, id), kids = ME.role === 'parent' ? D.links.filter(function (l) { return l.status === 'approved'; }).map(function (l) { return l.student_id; }) : [], mine = id === ME.id || kids.indexOf(id) >= 0;
          var pct = at ? at.score / at.total * 100 : (j ? j.pct : null), cell = (j && j.absent) ? __('<span class="chip bad">Отсутствовал</span> ') + pcChip(0) : pct == null ? (exDone(e.id, id) ? __('<span class="muted small">сдан</span>') : '<span class="muted">—</span>') : pcChip(pct);
          if ((staff || mine) && at) cell += ' <a class="btn sm ghost jbtn" href="#/exam/' + e.id + '/review/' + id + '">' + (mine && !staff ? '👁 ' + __('Мои ответы') : __('Открыть')) + '</a>';
          return '<td>' + cell + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>';
    paint(shell('#/journal', h));
  }

  /* язык, выбранный кнопками UZ/RU/EN, становится и языком сообщений бота */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lang]'); if (b && ME && /^(ru|uz|en)$/.test(b.dataset.lang)) API.setLang(b.dataset.lang); });
  /* чат на всю высоту экрана, как в Telegram: список сообщений растягивается до низа, поле ввода — внизу */
  var fitFn = null;
  function fitChat(id) {
    var fix = function () {
      var l = document.getElementById(id); if (!l) { window.removeEventListener('resize', fitFn); fitFn = null; return; }
      var card = l.closest('.card') || l.parentNode, below = card.getBoundingClientRect().bottom - l.getBoundingClientRect().bottom;
      var h = window.innerHeight - l.getBoundingClientRect().top - window.scrollY * 0 - below - 14;
      l.style.maxHeight = 'none'; l.style.height = Math.max(240, h) + 'px';
    };
    if (fitFn) window.removeEventListener('resize', fitFn); fitFn = fix; window.addEventListener('resize', fix); fix();
  }
  /* ---------- группа: участники и чат ---------- */
  var grp = { gid: null, tab: 'members', members: [], chat: { messages: [], mutes: [] }, timer: null, prefill: '' };
  function isOnline(p) { return p.last_seen && Date.now() - new Date(p.last_seen).getTime() < 5 * 60000; }
  function onChip(p) { return p.last_seen ? '<span class="chip ' + (isOnline(p) ? 'ok' : '') + '">' + (isOnline(p) ? __('Онлайн') : __('Офлайн')) + '</span>' : ''; }
  function rulesKey() { return 'cheminy_chatrules_' + ME.id; }
  function rulesOk() { try { return localStorage.getItem(rulesKey()) === '1'; } catch (e) { return false; } }
  function groupIds() { return isStaff() ? D.groups.map(function (g) { return g.id; }) : (ME.group_id ? [ME.group_id] : []); }
  function pageGroup() {
    if (ME.role === 'parent') return go('#/');
    var ids = groupIds();
    if (!ids.length) { paint(shell('#/group', __('<h1>Группа</h1><div class="card flat" style="margin-top:14px"><p class="muted" style="margin:0">Раздел появится, когда администратор добавит вас в группу.</p></div>'))); return; }
    if (ids.indexOf(grp.gid) < 0) grp.gid = ids[0];
    Promise.all([API.groupMembers(grp.gid), API.loadChat(grp.gid)]).then(function (r) { grp.members = r[0]; grp.chat = r[1]; drawGroup(); }).catch(fail);
  }
  function msgHtml(m) {
    var staff = isStaff(), own = m.user_id === ME.id, isT = m.author_role !== 'student', muted = grp.chat.mutes.indexOf(m.user_id) >= 0;
    var when = new Date(m.created_at).toLocaleString(I18N.loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    var acts = (!own ? '<button class="lnk" data-act="msgReport" data-id="' + m.id + '">' + __('Пожаловаться') + '</button>' : '') + (own || staff ? '<button class="lnk" data-act="msgDel" data-id="' + m.id + '">' + __('Удалить') + '</button>' : '') + (staff && !own && !isT ? '<button class="lnk" data-act="msgMute" data-u="' + m.user_id + '" data-on="' + (muted ? 0 : 1) + '">' + (muted ? __('Разрешить писать') : __('Отключить от чата')) + '</button>' : '');
    return '<div class="msg' + (own ? ' own' : '') + (m.reported && staff ? ' rep' : '') + '">' + (own ? '' : AVATARS.img({ avatar: m.avatar, role: m.author_role }, 32)) + '<div class="mb2">' +
      (own ? '' : '<div class="mh"><b>' + esc(m.author) + '</b>' + (isT ? ' <span class="chip brand">' + (m.author_role === 'admin' ? __('администратор') : __('учитель')) + '</span>' : '') + (m.reported && staff ? ' <span class="chip bad">' + __('жалоба') + '</span>' : '') + '</div>') +
      '<div class="mt">' + esc(m.text) + '</div><div class="mf"><span class="ma">' + acts + '</span><span class="mtime">' + when + '</span></div></div></div>';
  }
  function chatListHtml() { return grp.chat.messages.length ? grp.chat.messages.map(msgHtml).join('') : __('<p class="muted" style="margin:0">Сообщений пока нет. Напишите первым.</p>'); }
  function drawGroup() {
    var ids = groupIds(), teachers = grp.members.filter(function (p) { return p.role === 'teacher'; }), studs = grp.members.filter(function (p) { return p.role === 'student'; });
    var h = '<h1>' + __('Группа') + ' ' + esc(gName(grp.gid)) + '</h1>';
    if (ids.length > 1) h += __('<label class="field" style="max-width:280px;margin-top:10px"><span>Группа</span><select id="grpsel">') + ids.map(function (g) { return '<option value="' + g + '"' + (g === grp.gid ? ' selected' : '') + '>' + esc(gName(g)) + '</option>'; }).join('') + '</select></label>';
    h += '<div class="tabs" style="margin:14px 0"><button class="btn sm' + (grp.tab === 'members' ? '' : ' ghost') + __('" data-act="grpTab" data-t="members">Участники</button><button class="btn sm') + (grp.tab === 'chat' ? '' : ' ghost') + __('" data-act="grpTab" data-t="chat">Общий чат</button><a class="btn sm ghost" href="#/journal">Журнал</a></div>');
    if (grp.tab === 'members') {
      h += '<div class="card grpm"><h3>' + (teachers.length > 1 ? __('Учителя') : __('Учитель')) + '</h3>' + (teachers.length ? teachers.map(function (t) { return '<div class="listrow">' + AVATARS.img({ avatar: t.avatar, role: 'teacher' }, 40) + '<div class="nm"><b>' + esc(t.name) + '</b></div><div class="acts">' + onChip(t) + (ME.role === 'student' ? '<button class="btn sm" data-act="dmTeacher" data-u="' + t.id + '">' + __('Написать') + '</button>' : ME.role === 'admin' ? '<button class="btn sm" data-act="dmStudent" data-u="' + t.id + __('">Написать учителю</button>') : '') + '</div></div>'; }).join('') : __('<p class="muted" style="margin:6px 0 0">Учитель пока не назначен.</p>')) + '</div>' +
        __('<div class="card grpm" style="margin-top:14px"><h3>Ученики (') + studs.length + ')</h3>' + studs.map(function (p) { return '<div class="listrow">' + AVATARS.img({ avatar: p.avatar, role: 'student' }, 40) + '<div class="nm">' + (isStaff() ? '<a href="#/view/student/' + p.id + '"><b>' + esc(p.name) + '</b></a>' + (p.last_seen && !isOnline(p) ? '<div class="muted small">' + __('был(а)') + ' ' + dmy(p.last_seen).slice(0, 5) + ', ' + hm(p.last_seen) + '</div>' : '') : '<b>' + esc(p.name) + (p.id === ME.id ? __(' <span class="muted small">(вы)</span>') : '') + '</b>') + '</div><div class="acts">' + (isStaff() && !isOnline(p) ? '' : onChip(p)) + (isStaff() && ME.role === 'teacher' || ME.role === 'admin' ? (p.id !== ME.id ? '<button class="btn sm ghost" data-act="dmStudent" data-u="' + p.id + '">' + __('Написать') + '</button>' : '') : '') + '</div></div>'; }).join('') + '</div>';
    } else if (!rulesOk()) {
      h += __('<div class="card"><h3>Правила чата</h3><ul class="plain" style="margin:10px 0"><li>Пишите вежливо и по делу, оскорбления недопустимы.</li><li>Нельзя делиться ответами во время теста или экзамена.</li><li>Файлы и ссылки отправлять нельзя.</li><li>Учитель и администратор видят весь чат, могут удалять сообщения и отключать от чата. На неподходящее сообщение можно пожаловаться.</li></ul><label class="check"><input type="checkbox" id="chatok"> <span>Я прочитал(а) правила и согласен(на) их соблюдать</span></label><div class="row" style="margin-top:12px"><button class="btn" id="chatgo" data-act="chatRules" disabled>Войти в чат</button></div></div>');
    } else {
      var muted = grp.chat.mutes.indexOf(ME.id) >= 0;
      h += '<div class="card chatcard"><div id="chatlist" class="chatlist">' + chatListHtml() + '</div><div id="msg7" style="margin-top:10px"></div>' + (muted ? __('<div class="notice warn">Вам временно нельзя писать в чат.</div>') : '<form data-form="chatsend" class="composer"><input name="text" id="chatin" required maxlength="500" autocomplete="off" placeholder="' + __('Без ссылок и файлов') + '" aria-label="' + __('Сообщение') + '" value="' + esc(grp.prefill) + '">' + '<button class="btn sendbtn" type="submit" title="' + __('Отправить') + '" aria-label="' + __('Отправить') + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87z"/></svg></button></form>') + '</div>';
    }
    paint(shell('#/group', h)); if (document.getElementById('chatin')) grp.prefill = '';
    var l = document.getElementById('chatlist'); if (l) { fitChat('chatlist'); l.scrollTop = l.scrollHeight; }
    clearInterval(grp.timer);
    if (grp.tab === 'chat' && rulesOk()) grp.timer = setInterval(function () {
      if (location.hash !== '#/group' || grp.tab !== 'chat') { clearInterval(grp.timer); return; }
      API.loadChat(grp.gid).then(function (c) { var el = document.getElementById('chatlist'); if (!el) return; var sig = JSON.stringify(c.messages.map(function (m) { return m.id + m.reported; })) + c.mutes.join(); if (sig === grp.sig) return; var atEnd = el.scrollTop + el.clientHeight > el.scrollHeight - 40; grp.chat = c; grp.sig = sig; el.innerHTML = chatListHtml(); if (atEnd) el.scrollTop = el.scrollHeight; }).catch(function () {});
    }, 4000);
  }

  /* ---------- личные сообщения: ученик–учитель и человек–администратор ---------- */
  var dm = { threads: [], cur: null, msgs: [], timer: null, sig: '' };
  function dmKey(tid) { return 'cheminy_dmr_' + ME.id + '_' + tid; }
  function dmSeen(t) { try { return localStorage.getItem(dmKey(t.id)) || ''; } catch (e) { return ''; } }
  function dmMarkSeen(t) { try { localStorage.setItem(dmKey(t.id), t.last_at); } catch (e) {} }
  function dmIsUnread(t) { return t.last_sender && t.last_sender !== ME.id && String(t.last_at) > dmSeen(t); }
  function dmUnread() { return dm.threads.filter(dmIsUnread).length; }
  function dmTitle(t) {
    if (t.kind === 'admin') return ME.role === 'admin' ? (t.user_name || '—') : __('Администратор');
    if (ME.id === t.user_id) return __('Учитель: ') + (t.peer_name || '—');
    if (ME.id === t.peer_id) return __('Ученик: ') + (t.user_name || '—');
    return (t.user_name || '—') + __(' и ') + (t.peer_name || '—');
  }
  function dmPoll() {
    if (!ME) return;
    API.dmThreads().then(function (th) {
      dm.threads = th; var n = dmUnread();
      [['dmbadge', n], ['menubadge', n + navSum]].forEach(function (x) { var b = document.getElementById(x[0]); if (b) { b.textContent = x[1] || ''; b.style.display = x[1] ? '' : 'none'; } });
    }).catch(function () {});
  }
  function pageMessages(tid) {
    API.dmThreads().then(function (th) {
      dm.threads = th; dm.cur = tid ? th.filter(function (t) { return t.id === tid; })[0] || null : null;
      if (tid && !dm.cur) return go('#/messages');
      if (dm.cur) return API.dmMessages(tid).then(function (ms) { dm.msgs = ms; drawMessages(); });
      dm.msgs = []; drawMessages();
    }).catch(fail);
  }
  function dmMsgHtml(m) {
    var own = m.sender_id === ME.id, t = m.author_role !== 'student' && m.author_role !== 'parent';
    var when = new Date(m.created_at).toLocaleString(I18N.loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return '<div class="msg' + (own ? ' own' : '') + '">' + (own ? '' : AVATARS.img({ role: m.author_role }, 32)) + '<div class="mb2">' + (own ? '' : '<div class="mh"><b>' + esc(m.author) + '</b>' + (t ? ' <span class="chip brand">' + (m.author_role === 'admin' ? __('администратор') : __('учитель')) + '</span>' : '') + '</div>') + '<div class="mt">' + esc(m.text) + '</div><div class="mf"><span class="mtime">' + when + '</span></div></div></div>';
  }
  function drawMessages() {
    var h = '<h1>' + __('Сообщения') + '</h1>', cur = dm.cur;
    if (cur) dmMarkSeen(cur);
    h += '<div class="dmwrap' + (cur ? ' hascur' : '') + '"><div class="card dmlist"><h3 style="margin-bottom:8px">' + __('Переписки') + '</h3>' + (dm.threads.length ? dm.threads.map(function (t) {
      return '<a class="dmrow' + (cur && cur.id === t.id ? ' on' : '') + '" href="#/messages/' + t.id + '"><b>' + esc(dmTitle(t)) + (dmIsUnread(t) && !(cur && cur.id === t.id) ? __(' <span class="cnt">новое</span>') : '') + '</b><span class="muted small">' + esc((t.last_text || __('Пока нет сообщений')).slice(0, 60)) + '</span></a>';
    }).join('') : '<p class="muted small" style="margin:0">' + __('Переписок пока нет. Напишите учителю из раздела «Группа» или администратору из «Профиля» (раздел «Связь с администратором»).') + '</p>') + '</div>';
    if (cur) {
      var canWrite = true;
      h += '<div class="card dmconv"><h3 class="dmhead"><a class="dmback" href="#/messages" aria-label="' + __('Переписки') + '">‹</a>' + esc(dmTitle(cur)) + '</h3>' + (ME.role === 'admin' && cur.user_id !== ME.id && cur.peer_id && cur.peer_id !== ME.id ? __('<div class="notice info" style="margin:8px 0">Вы видите эту переписку как администратор.</div>') : '') +
        '<div id="dmlist" class="chatlist" style="margin-top:10px">' + (dm.msgs.length ? dm.msgs.map(dmMsgHtml).join('') : __('<p class="muted" style="margin:0">Сообщений пока нет. Напишите первым.</p>')) + '</div><div id="msg8" style="margin-top:10px"></div>' +
        (canWrite ? '<form data-form="dmsend" class="composer"><input name="text" id="dmin" required maxlength="1000" autocomplete="off" placeholder="' + __('Без ссылок и файлов') + '" aria-label="' + __('Сообщение') + '">' + '<button class="btn sendbtn" type="submit" title="' + __('Отправить') + '" aria-label="' + __('Отправить') + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87z"/></svg></button></form>' : '') + '</div>';
    } else h += '<div class="card dmconv dmempty"><p class="muted" style="margin:0">' + __('Выберите переписку.') + '</p></div>';
    h += '</div>';
    paint(shell('#/messages', h));
    var l = document.getElementById('dmlist'); if (l) { fitChat('dmlist'); l.scrollTop = l.scrollHeight; }
    clearInterval(dm.timer);
    if (cur) { dm.sig = ''; dm.timer = setInterval(function () {
      if (!/^#\/messages\//.test(location.hash) || !dm.cur) { clearInterval(dm.timer); return; }
      API.dmMessages(dm.cur.id).then(function (ms) { var el = document.getElementById('dmlist'); if (!el) return; var sig = ms.map(function (x) { return x.id; }).join(); if (sig === dm.sig || (dm.sig === '' && ms.length === dm.msgs.length)) { dm.sig = sig; return; } dm.sig = sig; dm.msgs = ms; var end = el.scrollTop + el.clientHeight > el.scrollHeight - 40; el.innerHTML = ms.map(dmMsgHtml).join(''); if (end) el.scrollTop = el.scrollHeight; dmPoll(); }).catch(function () {});
    }, 4000); }
    dmPoll();
  }
  function dmGo(kind, other) { API.dmOpen(kind, other).then(function (id) { go('#/messages/' + id); }).catch(fail); }

  /* ---------- связь с администратором и идеи ---------- */
  var ADMIN_MAIL = 'cheminy_family@mail.ru';
  function votesOf(id) {
    var up = 0, down = 0, mine = 0;
    D.votes.forEach(function (v) { if (v.idea_id !== id) return; if (v.v === 1) up++; else down++; if (v.user_id === ME.id) mine = v.v; });
    return { up: up, down: down, mine: mine };
  }
  function proposalCard(f, adminTools) {
    var v = votesOf(f.id), who = f.author ? esc(f.author) : __('участник (без имени)');
    return __('<div class="card prop"><span class="label">Предложение участника</span><p class="proptext">') + esc(f.text) + __('</p><p class="muted small" style="margin:0 0 12px">Предложил: <b>') + who + '</b></p>' +
      __('<p style="margin:0 0 10px;font-weight:700">Согласны ли вы с этим?</p><div class="row" style="align-items:center">') +
      '<button class="btn sm ' + (v.mine === 1 ? '' : 'ghost') + '" data-act="vote" data-id="' + f.id + __('" data-v="1">Согласен · ') + v.up + '</button>' +
      '<button class="btn sm ' + (v.mine === -1 ? 'danger' : 'ghost') + '" data-act="vote" data-id="' + f.id + __('" data-v="-1">Не согласен · ') + v.down + '</button>' +
      (adminTools ? '<button class="btn sm ghost" data-act="fbUnpublish" data-id="' + f.id + __('">Снять с голосования</button>') : '') + '</div></div>';
  }

  function pageInfo() {
    var r = ME.role;
    function dt(q, a) { return '<details class="faq"><summary>' + q + '</summary><div>' + a + '</div></details>'; }
    var about = dt(__('Что такое «Химия»?'), __('Это учебный сайт по химии для тех, кто начинает с самого начала: темы с понятными объяснениями, тесты, экзамены, журнал успеваемости, группа и общение с учителем.')) + dt(__('Кто мы и в чём наша цель?'), __('Мы команда Cheminy: те, кто любит химию и хочет, чтобы её понимал каждый. Наша цель: сделать химию простой, понятной и интересной, помочь ученику шаг за шагом дойти от основ до уверенных знаний, а учителю и родителю дать удобный способ видеть успехи и поддерживать ученика. Содержание сайта проверяется специалистом по химии, а мы постоянно улучшаем сайт по вашим идеям.'));
    var common = dt(__('Как сменить пароль или имя?'), __('Пароль меняется в «Профиле». Имя и почту меняет администратор по запросу, не чаще одного раза в 3 дня.')) +
      dt(__('Как выйти из аккаунта?'), __('В «Профиле» нажмите красную кнопку «Выйти из аккаунта». Если не выходить, сайт запомнит вас и откроет ваш аккаунт сразу.')) +
      dt(__('У меня ошибка или идея'), __('Откройте «Профиль», раздел «Связь с администратором»: там можно написать, пожаловаться или предложить идею.'));
    /* инструкция по разделам для своей роли (js/help.js) */
    var guide = HELP(r).map(function (sc) { return '<div class="card helpsec"><h2>' + esc(sc.h) + '</h2>' + sc.items.map(function (x) { return dt(esc(x[0]), esc(x[1])); }).join('') + '</div>'; }).join('');
    var h = __('<span class="label">Справка</span><h1>Информация</h1>') + '<p class="muted" style="margin:10px 0 22px;max-width:640px">' + __('Инструкция по сайту: что есть в каждом разделе и как им пользоваться. Нажмите на вопрос, чтобы увидеть ответ.') + '</p>' +
      (r === 'student' ? generalFaq() : '') + '<div class="card helpsec"><h2>' + __('О сайте') + '</h2>' + about + '</div>' + guide;
    paint(shell('#/info', h));
  }
  function contactHtml() {
    var mine = D.feedback.filter(function (f) { return f.user_id === ME.id; }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    var props = D.feedback.filter(function (f) { return f.proposal; }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    var h = '<section class="sec prof-contact" id="contact"><h2>' + __('Связь с администратором') + '</h2><p class="muted" style="margin:6px 0 16px;max-width:640px">' + __('Здесь вы можете связаться с администратором: задать вопрос, сообщить об ошибке или пожаловаться, а также предложить идею, как сделать сайт лучше. Все сообщения и идеи читает команда Cheminy.') + '</p>' +
      __('<div class="card"><h3>Чат с администратором</h3><p class="muted small" style="margin:6px 0 12px">Напишите администратору прямо на сайте, он ответит здесь же. Можно и по почте.</p><div class="row"><button class="btn" data-act="dmAdmin">') + (ME.role === 'admin' ? __('Открыть сообщения') : __('Открыть чат с администратором')) + '</button><a class="btn ghost" href="mailto:' + ADMIN_MAIL + '?subject=' + encodeURIComponent(__('Химия: сообщение администратору')) + '&body=' + encodeURIComponent(__('Здравствуйте!\n\n\n— ') + nm(ME) + ' (' + ME.email + ')') + __('">Написать на почту</a></div><p class="muted small" style="margin:12px 0 0">Почта администратора: <b>') + ADMIN_MAIL + '</b></p></div>' +
      __('<div class="card"><h3>Поделитесь идеями</h3><p class="muted small" style="margin:6px 0 12px">Что добавить или изменить на сайте? Можно подписать идею своим именем, тогда в случае интереса мы укажем вас как автора.</p><div id="msg2"></div>') +
      __('<form data-form="fbidea"><label class="field"><span>Ваша идея</span><textarea name="text" rows="4" required maxlength="3000" placeholder="Опишите идею своими словами"></textarea></label>') +
      __('<label class="check" style="margin-bottom:14px"><input type="checkbox" name="showname" checked> <span>Подписать идею моим именем (') + esc(nm(ME)) + __(')</span></label><button class="btn" type="submit">Отправить идею</button></form></div>');
    if (props.length) h += __('<div class="sec-h"><h2>Предложения участников</h2></div>') + props.map(function (f) { return proposalCard(f, false); }).join('');
    if (mine.length) h += __('<div class="sec-h"><h2>Ваши обращения</h2></div><div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Дата</th><th>Тип</th><th>Текст</th><th>Статус</th></tr></thead><tbody>') + mine.map(function (f) {
      return '<tr><td>' + C.fmtDate(f.created_at) + '</td><td>' + (f.kind === 'idea' ? __('Идея') : __('Сообщение')) + '</td><td>' + esc(f.text.length > 90 ? f.text.slice(0, 90) + '…' : f.text) + '</td><td>' + (f.status === 'done' ? __('<span class="chip ok">прочитано</span>') : __('<span class="chip">отправлено</span>')) + '</td></tr>';
    }).join('') + '</tbody></table></div></div>';
    return h + '</section>';
  }
  function pageAdminInbox() {
    var all = D.feedback.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    var h = __('<span class="label">Панель администратора</span><h1>Сообщения и идеи</h1>') +
      __('<div class="card" style="margin-top:18px"><h3>Новое предложение участника</h3><p class="muted small" style="margin:6px 0 12px">Запишите идею, которую предложил участник. Все увидят её на странице «Связь и идеи» и смогут ответить «согласен» или «не согласен».</p><div id="msg3"></div>') +
      __('<form data-form="fbprop"><label class="field"><span>Текст предложения</span><textarea name="text" rows="3" required maxlength="3000"></textarea></label><label class="field"><span>Кто предложил (имя)</span><input name="author" maxlength="80" placeholder="Например: Алишер ака"></label><button class="btn" type="submit">Опубликовать для голосования</button></form></div>');
    if (!all.length) h += __('<div class="card flat"><p class="muted" style="margin:0">Пока ничего нет.</p></div>');
    all.forEach(function (f) {
      var s = pById(f.user_id), v = f.proposal ? votesOf(f.id) : null;
      h += '<div class="card"><div class="rqh"><span class="chip ' + (f.kind === 'idea' ? 'brand' : '') + '">' + (f.kind === 'idea' ? __('Идея') : __('Сообщение')) + '</span>' + (f.status === 'new' ? __('<span class="chip warn">новое</span>') : __('<span class="chip ok">прочитано</span>')) + (f.proposal ? __('<span class="chip pc-y">на голосовании: ') + v.up + __(' за, ') + v.down + __(' против</span>') : '') +
        '<span class="muted small">' + esc(f.author || (s ? nm(s) : __('без имени'))) + (s ? ' · ' + esc(s.email) : '') + ' · ' + C.fmtDate(f.created_at) + '</span></div><p class="proptext">' + esc(f.text) + '</p><div class="row">' +
        (f.status === 'new' ? '<button class="btn sm ghost" data-act="fbDone" data-id="' + f.id + __('">Отметить прочитанным</button>') : '') +
        (f.kind === 'idea' ? '<button class="btn sm ghost" data-act="' + (f.proposal ? 'fbUnpublish' : 'fbPublish') + '" data-id="' + f.id + '">' + (f.proposal ? __('Снять с голосования') : __('Вынести на голосование')) + '</button>' : '') + '</div></div>';
    });
    paint(shell('#/admin/inbox', h));
  }

  function pageAdminSettings() {
    var h = __('<span class="label">Панель администратора</span><h1>Настройки тестов</h1><div class="card" style="margin-top:18px;max-width:560px"><h3>Время на тест</h3><p class="muted small" style="margin:6px 0 14px">Сколько минут даётся на один тест. Новое время действует для тестов, которые начнутся после сохранения. Менять его может только администратор.</p>') +
      __('<div class="row" style="align-items:end"><label class="field" style="margin:0"><span>Минут</span><input id="mins" type="number" min="5" max="240" value="') + testMinutes() + __('" style="width:120px"></label><button class="btn" data-act="saveMinutes">Сохранить</button></div></div>') +
      '<div class="card" style="max-width:560px"><h3>' + __('Строгий режим тестов') + '</h3><p class="muted small" style="margin:6px 0 14px">' + __('Тесты учеников всегда идут в полном экране с записью нарушений. На 3-м нарушении тест завершается.') + '</p>' +
      '<p style="margin:0">✈ <b>' + __('Все тесты — только без интернета.') + '</b> ' + __('Перед началом ученик включает авиарежим, в конце — снова интернет, чтобы сохранить результат.') + '</p></div>' +
      __('<div class="card" style="max-width:560px"><h3>Состав теста</h3><p class="muted small" style="margin:6px 0 0">35 вопросов: 10 лёгких (по 1 баллу), 10 средних (по 2), 10 сложных (по 3) и 5 открытых (31-й 3 балла, 32-й 3, 33-й 4, 34-й 5, 35-й 5). Всего 80 баллов.</p></div>');
    paint(shell('#/admin/settings', h));
  }
  function pageAdminGroups() {
    var h = __('<span class="label">Панель администратора</span><h1>Группы</h1><div class="card" style="margin-top:18px"><h3>Создать группу</h3><form data-form="group" class="row" style="margin-top:12px;align-items:end"><label class="field" style="margin:0"><span>Название (например, 105)</span><input name="name" required maxlength="40"></label><button class="btn" style="flex:0 0 auto">Создать группу</button></form><div id="msg" style="margin-top:12px"></div></div>');
    D.groups.forEach(function (g) {
      var ms = studentsOnly().filter(function (s) { return s.group_id === g.id; });
      h += __('<div class="card"><div class="sec-h" style="margin:0 0 8px"><h3>Группа ') + esc(g.name) + '</h3><span class="muted small">' + ms.length + ' ' + C.plural(ms.length, [__('ученик'), __('ученика'), __('учеников')]) + '</span></div>' +
        (ms.length ? clipList('grp' + g.id, ms.map(function (s) { return '<div class="listrow"><span>' + esc(nm(s)) + '</span><span class="acts"><a class="btn sm ghost" href="#/view/student/' + s.id + __('">Открыть</a><button class="btn sm ghost" data-act="removeFromGroup" data-id="') + s.id + __('">Убрать из группы</button></span></div>'); }))
          : __('<p class="muted small" style="margin:0">В группе пока никого нет. Добавьте учеников в разделе «Ученики».</p>') + '<div class="row" style="margin-top:12px"><button class="btn sm danger" style="flex:0 0 auto" data-act="groupDel" data-id="' + g.id + '">🗑 ' + __('Удалить группу') + '</button></div>') + '</div>';
    });
    paint(shell('#/admin/groups', h));
  }
  function pageAdminTeachers() {
    var ts = D.profiles.filter(function (p) { return p.role === 'teacher'; });
    var h = __('<span class="label">Панель администратора</span><h1>Учителя</h1><div class="card" style="margin-top:18px"><h3>Добавить учителя</h3><form data-form="teacher" style="margin-top:12px"><label class="field"><span>Почта учителя</span><input type="email" name="email" required placeholder="teacher@example.com"></label>') +
      __('<span class="small" style="font-weight:700">Доступ</span><div class="checks"><label><input type="checkbox" name="all"> Все группы</label>') + D.groups.map(function (g) { return '<label><input type="checkbox" name="g" value="' + g.id + __('"> Группа ') + esc(g.name) + '</label>'; }).join('') + __('</div><button class="btn">Добавить</button>') +
      __('<p class="muted small" style="margin:12px 0 0">Когда человек зарегистрируется с этой почтой и подтвердит её, он станет учителем.</p></form><div id="msg" style="margin-top:12px"></div></div>');
    h += __('<div class="card"><h3>Учителя</h3>') + (ts.length || D.invites.length ? ts.map(function (t) {
      var gs = t.teacher_all ? __('все группы') : D.teacherGroups.filter(function (x) { return x.teacher_id === t.id; }).map(function (x) { return __('группа ') + gName(x.group_id); }).join(', ') || __('нет открытых групп');
      return '<div class="listrow"><div class="nm"><b>' + esc(nm(t)) + '</b><div class="muted small">' + esc(t.email) + ' · ' + esc(gs) + '</div></div><button class="btn sm ghost" data-act="removeTeacher" data-email="' + esc(t.email) + __('">Убрать</button></div>');
    }).join('') + D.invites.map(function (i) {
      return '<div class="listrow"><div class="nm"><b>' + esc(i.email) + __('</b><div class="muted small">ещё не зарегистрировался · ') + (i.all_groups ? __('все группы') : (i.group_ids || []).map(function (g) { return __('группа ') + gName(g); }).join(', ') || __('нет групп')) + '</div></div><button class="btn sm ghost" data-act="removeTeacher" data-email="' + esc(i.email) + __('">Отменить</button></div>');
    }).join('') : __('<p class="muted" style="margin:8px 0 0">Учителей пока нет.</p>')) + '</div>';
    paint(shell('#/admin/teachers', h));
  }

  /* доступ к материалам по почте: темы 6+ раздела A, разделы B, C, E */
  /* короткие названия разделов для переключателей в одну строку; полное название — во всплывающей подсказке */
  function secShort(k) { return { A: __('Общая'), B: __('Органика'), C: __('Неорганика'), D: __('Сертификат'), E: __('Педагогика'), F: __('Формулы') }[k] || k; }
  function accSecs() { return [['A', __('Общая химия: темы 6 и дальше')], ['B', __('Органическая химия')], ['C', __('Неорганическая химия')], ['D', __('Подготовка к сертификату')], ['E', __('Педагогическая химия')], ['F', __('Формулы и таблицы')]]; }
  var lkOpen = { on: false };
  document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('lk-open')) lkOpen.on = e.target.open; }, true);
  /* закрытые разделы ученика: замок на него самого, на его группу или на все группы */
  function locksOf(p) { if (!p || p.role !== 'student' || !D.bill) return []; return (D.bill.locks || []).filter(function (l) { return l.user_id ? l.user_id === p.id : (!l.group_id || l.group_id === p.group_id); }); }
  /* как показывать раздел в списках доступа: null — открыт; hide — закрыт без срока (не показываем); until — закрыт по дату (красным) */
  function lockState(p, sec) {
    var ls = locksOf(p).filter(function (l) { return (l.secs || []).indexOf(sec) >= 0; }); if (!ls.length) return null;
    if (ls.some(function (l) { return !l.until; })) return { hide: 1 };
    ls.sort(function (a, b) { return String(b.until).localeCompare(String(a.until)); });
    return { until: String(ls[0].until).slice(0, 10), note: ls[0].note || '', ids: ls.map(function (l) { return l.id; }).join(','), grp: ls.some(function (l) { return !l.user_id; }) };
  }
  /* «до 15.01.2027» по-русски и «15.01.2027 gacha» по-узбекски */
  function tillTxt(d, closed) { var x = dmy(String(d).slice(0, 10) + 'T12:00:00'); return I18N.lang === 'uz' ? x + ' gacha' + (closed ? ' yopiq' : '') : (closed ? 'закрыто до ' : 'до ') + x; }
  function secLockChip(sec, name, st) { return '<span class="chip seclock" title="' + esc(__('Закрыто администратором') + ': ' + tillTxt(st.until) + (st.note ? ' · ' + st.note : '')) + '">🔒 ' + esc(sec) + ' · ' + esc(name) + ' · ' + tillTxt(st.until) + ' <button type="button" class="chipx" data-act="lockLiftSome" data-ids="' + st.ids + '" data-grp="' + (st.grp ? 1 : '') + '" title="' + esc(__('Открыть сейчас')) + '" aria-label="' + esc(__('Открыть сейчас')) + '">🔓</button></span>'; }
  /* закрыть разделы группам или отдельным ученикам. С датой — до этого дня, без даты — пока не откроете. Результаты не удаляются */
  function lockCard() {
    if (!D.bill) return '';
    var nmOf = {}; accSecs().forEach(function (x) { nmOf[x[0]] = x[1]; });
    var cntIn = function (gid) { return studentsOnly().filter(function (p) { return !gid || p.group_id === gid; }).length; };
    var act = (D.bill.locks || []).map(function (l) { var u = l.user_id ? pById(l.user_id) : null;
      /* ученик — «группа · имя»; группа — «Группа 105 · все ученики (N)» */
      var who = u ? (u.group_id ? '<b>' + esc(grpName(u.group_id)) + '</b><span>·</span>' : '') + '<b>' + esc(nm(u)) + '</b>'
        : l.user_id ? '<b>' + __('Ученик') + '</b>'
        : '<b>' + (l.group_id ? __('Группа') + ' ' + esc(grpName(l.group_id)) : __('Все группы')) + '</b><span class="muted small">· ' + __('все ученики') + ' (' + cntIn(l.group_id) + ')</span>';
      return '<div class="listrow"><div class="nm"><div class="lk-who">' + who + '</div>' +
        '<div class="chips" style="margin-top:6px">' + (l.secs || []).map(function (k) { return '<span class="chip seclock">🔒 ' + esc(k) + ' · ' + esc(secShort(k)) + '</span>'; }).join('') + '</div>' +
        '<div class="small ' + (l.until ? 'lock-until' : 'muted') + '" style="margin-top:4px">' + (l.until ? tillTxt(l.until, 1) : __('закрыто, пока вы не откроете')) + (l.note ? ' · ' + esc(l.note) : '') + '</div></div><button class="btn sm" data-act="lockLift" data-id="' + l.id + '">' + __('Открыть доступ') + '</button></div>'; });
    var stu = studentsOnly().filter(function (p) { return p.email; });
    return '<div class="card"><h3>🔒 ' + __('Закрыть разделы') + '</h3>' +
      (act.length ? '<details class="fold lk-open"' + (lkOpen.on ? ' open' : '') + '><summary>🔓 ' + __('Открыть закрытые') + ' (' + act.length + ')</summary>' + act.join('') +
        (act.length > 1 ? '<div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="lockLift" data-id="">' + __('Открыть всё') + '</button></div>' : '') + '</details>' : '') +
      '<div class="checks acc-who"><label><input type="radio" name="lkwho" value="group" checked> ' + __('Группам') + '</label><label><input type="radio" name="lkwho" value="one"> ' + __('Отдельным ученикам') + '</label></div>' +
      '<div id="lkGroupF"><div class="pill-h">' + __('Группы') + '</div><div class="secpills"><label><input type="checkbox" name="lkall" checked><b>' + __('Все группы') + '</b></label>' + D.groups.map(function (g) { return '<label><input type="checkbox" name="lkg" value="' + g.id + '">' + esc(g.name) + '</label>'; }).join('') + '</div></div>' +
      '<div id="lkStuF" style="display:none"><div class="row lk-add"><label class="field grow" style="margin:0"><span>' + __('Ученик: имя или почта') + '</span><input id="lkq" list="lkdl" autocomplete="off" placeholder="' + esc(__('начните вводить…')) + '"></label><button type="button" class="btn ghost" data-act="lkAdd">' + __('Добавить') + '</button></div>' +
      '<datalist id="lkdl">' + stu.map(function (p) { return '<option value="' + esc(nm(p) + ' · ' + p.email) + '">'; }).join('') + '</datalist><div class="chips" id="lkus" style="margin:8px 0 4px"></div></div>' +
      '<div class="pill-h">' + __('Разделы') + '</div><div class="secpills">' + ['A', 'B', 'C', 'D', 'E', 'F'].map(function (k) { return '<label title="' + esc(nmOf[k] || k) + '"><input type="checkbox" name="lks" value="' + k + '"><b>' + k + '</b>' + esc(secShort(k)) + '</label>'; }).join('') + '</div>' +
      '<div class="row billform"><label class="field"><span>' + __('По (необязательно)') + '</span><input id="lkd" type="date"></label><label class="field grow"><span>' + __('Причина') + '</span><input id="lkn" maxlength="200" placeholder="' + esc(__('например: обновление материалов')) + '"></label><button class="btn" data-act="lockSet">' + __('Закрыть') + '</button></div></div>';
  }
  /* открыт по оплате: появляется сам после оплаты разделов и исчезает, когда период кончается */
  function paidAccessCard() {
    if (!D.bill) return '';
    var rows = studentsOnly().map(function (p) { var a = accFor(p.id), on = (a.subs || []).filter(function (x) { if (!(tms(x.until) > Date.now())) return false; var st = lockState(p, x.sec); return !(st && st.hide); }); return { p: p, on: on }; }).filter(function (r) { return r.on.length; });
    return '<div class="card"><h3>' + __('Открыт по оплате') + ' (' + rows.length + ')</h3><p class="muted small" style="margin:4px 0 8px">' + __('Появляется сам после оплаты разделов и закрывается в конце оплаченного периода.') + '</p>' +
      (rows.length ? byGroup(rows.map(function (r) { return { gid: r.p.group_id, html: '<div class="listrow"><div class="nm"><a href="#/view/student/' + r.p.id + '"><b>' + esc(nm(r.p)) + '</b></a></div><div class="chips">' + r.on.map(function (x) { var st = lockState(r.p, x.sec); return st ? secLockChip(x.sec, secShort(x.sec), st) : '<span class="chip ok">' + x.sec + ' · ' + __('до') + ' ' + lastDay(x.until) + '</span>'; }).join('') + '</div></div>' }; })) : '<p class="muted small" style="margin:0">' + __('Пока никого.') + '</p>') + '</div>';
  }
  /* длинные списки — по группам, каждая группа сворачивается */
  function byGroup(items, openIf) {
    var gs = {}, order = [];
    items.forEach(function (it) { var k = it.gid || 'none'; if (!gs[k]) { gs[k] = []; order.push(k); } gs[k].push(it); });
    order.sort(function (a, b) { return a === 'none' ? 1 : b === 'none' ? -1 : grpName(a).localeCompare(grpName(b)); });
    /* группы — раскрывающиеся блоки друг под другом; ученики открытой группы на широком экране в две колонки */
    return '<div class="foldgrid">' + order.map(function (k) { var list = gs[k], open = openIf && list.some(openIf); return '<details class="fold' + (list.length > 1 ? ' wide' : '') + '"' + (open ? ' open' : '') + '><summary><b>' + (k === 'none' ? __('Без группы') : esc(grpName(k))) + '</b><span class="muted small">' + list.length + '</span></summary><div class="foldrows">' + list.map(function (x) { return x.html; }).join('') + '</div></details>'; }).join('') + '</div>';
  }
  /* открыть или убрать разделы сразу всем ученикам группы: по очереди для каждой почты, ошибки собираются в конце */
  function accGroupRun(form, secs, grant) {
    var sel = form.querySelector('select[name=accg]'), gid = sel ? sel.value : '';
    if (!gid) return msg(esc(__('Выберите группу.')));
    var list = studentsOnly().filter(function (p) { return p.group_id === gid && p.email; });
    if (!list.length) return msg(esc(__('В этой группе нет учеников.')));
    if (!confirm((grant ? __('Открыть разделы') : __('Убрать разделы')) + ' ' + secs.join(', ') + ' — ' + __('всем ученикам группы') + ' ' + grpName(gid) + ' (' + list.length + ')?')) return;
    [].forEach.call(form.querySelectorAll('button'), function (b) { b.disabled = true; });
    var done = 0, bad = [], step = function () { msg(esc(__('Обрабатываю…')) + ' ' + (done + bad.length) + ' / ' + list.length, 'info'); };
    step();
    list.reduce(function (pr, p) {
      return pr.then(function () { return (grant ? API.accessGrant(p.email, secs) : API.accessRevoke(p.email, secs)).then(function () { done++; }, function (e) { bad.push(nm(p) + ' (' + p.email + '): ' + API.niceError(e)); }).then(step); });
    }, Promise.resolve()).then(function () {
      toast((grant ? __('Доступ открыт') : __('Доступ убран')) + ': ' + done + ' / ' + list.length);
      route();
      var lk = grant && D.bill ? (D.bill.locks || []).filter(function (l) { return (!l.group_id || l.group_id === gid) && (l.secs || []).some(function (k) { return secs.indexOf(k) >= 0; }); }) : [];
      var out = '';
      if (bad.length) out += '<div class="notice err">' + esc(__('Не получилось:')) + '<br>' + bad.map(esc).join('<br>') + '</div>';
      if (lk.length) out += '<div class="notice info" style="margin-top:8px">' + esc(__('У этой группы сейчас закрыты на время разделы:')) + ' ' + esc(lk.map(function (l) { return (l.secs || []).join(', '); }).join(', ')) + '. ' + esc(__('Ученики увидят их, когда вы откроете их в блоке «Закрыть разделы на время».')) + '</div>';
      var m = document.getElementById('msg'); if (m && out) m.innerHTML = out;
    });
  }
  function devFail(e) { var t = String((e && e.message) || e || ''); if (/device_add|device_drop|function .* does not exist|Could not find the function/i.test(t)) return toast(__('Сначала запустите в Supabase файл supabase/devices3.sql.')); fail(e); }
  /* закрытие без срока: отдельное окно — прочитать предупреждение, отметить «Я прочитал» и вписать кодовое слово (скрыто точками, глазок показывает) */
  function purgeOpen(x) {
    purgeOpen.x = x; var old = document.getElementById('purgeM'); if (old) old.remove();
    var names = x.secs.map(function (k) { return '<b>' + esc(k) + ' · ' + esc(secShort(k)) + '</b>'; }).join(', ');
    var h = '<div class="pmodal" id="purgeM" role="dialog" aria-modal="true" aria-labelledby="purgeT"><div class="pm-card">' +
      '<div class="pm-ic">⚠️</div><h3 id="purgeT">' + __('Срок не выбран') + '</h3>' +
      '<p class="pm-what"><span>' + __('Кому:') + '</span> <b>' + esc(x.who) + '</b>' + (x.cnt ? ' · ' + __('учеников:') + ' ' + x.cnt : '') + '<br><span>' + __('Разделы:') + '</span> ' + names + '</p>' +
      '<p><b>' + __('Закрывается полностью, без срока.') + '</b></p>' +
      '<ul class="pm-list"><li>' + __('Доступ к этим разделам будет убран, оплаченные подписки на них отменятся.') + '</li><li>' + __('Прочитанные темы и результаты тестов по этим разделам удалятся навсегда — вернуть их нельзя.') + '</li><li>' + __('Если нужно закрыть только на время, нажмите «Отмена» и выберите дату — тогда всё сохранится.') + '</li></ul>' +
      '<label class="pm-ok"><input type="checkbox" id="purgeOk"> ' + __('Я прочитал(а) и уверен(а), что хочу закрыть') + '</label>' +
      '<label class="field pm-word"><span>' + __('Кодовое слово') + '</span><input type="password" id="purgeW" autocomplete="off" autocapitalize="characters" spellcheck="false" disabled></label>' +
      '<div class="pm-msg" id="purgeMsg" role="alert"></div>' +
      '<div class="row pm-btns"><button type="button" class="btn ghost" data-act="purgeX">' + __('Отмена') + '</button><button type="button" class="btn danger" id="purgeGo" data-act="purgeGo" disabled>' + __('Закрыть и удалить данные') + '</button></div></div></div>';
    $app.insertAdjacentHTML('beforeend', h); eyes(); document.body.classList.add('modal-open');
    var ok = document.getElementById('purgeOk'), w = document.getElementById('purgeW'), go = document.getElementById('purgeGo');
    ok.addEventListener('change', function () { w.disabled = !ok.checked; go.disabled = !ok.checked; if (ok.checked) w.focus(); });
    w.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); acts.purgeGo(go); } });
    document.getElementById('purgeM').addEventListener('click', function (e) { if (e.target.id === 'purgeM') acts.purgeX(); });
  }
  function profOf(p) { var e = String(p.email || '').toLowerCase(); return D.profiles.filter(function (q) { return String(q.email || '').toLowerCase() === e; })[0] || null; }
  function pageAdminAccess() {
    var h = '<span class="label">' + __('Панель администратора') + '</span><h1>' + __('Доступ к материалам') + '</h1>' +
      '<div class="acc-two"><div class="card"><h3>' + __('Открыть доступ') + '</h3>' +
      '<details class="fold" style="margin:0 0 14px"><summary class="small">📱 ' + __('Устройства учеников') + '</summary><p class="muted small" style="margin:0 0 12px">' + __('Ученик с доступом входит не больше чем с двух устройств. Если браузер забыл устройство, а ученик входит с того же типа (Android, Windows…), сайт сам перепривяжет его — до 3 раз за 30 дней. Иначе — запрос здесь.') + '</p></details>' +
      '<form data-form="access"><div class="checks acc-who"><label><input type="radio" name="accwho" value="one" checked> ' + __('Одному человеку по почте') + '</label><label><input type="radio" name="accwho" value="group"> ' + __('Всем ученикам группы') + '</label></div>' +
      '<label class="field" id="accEmailF"><span>' + __('Почта') + '</span><input type="email" name="email" placeholder="pochta@example.com"></label>' +
      '<label class="field" id="accGroupF" style="display:none"><span>' + __('Группа') + '</span><select name="accg"><option value="">—</option>' + D.groups.map(function (g) { var n = studentsOnly().filter(function (p) { return p.group_id === g.id && p.email; }).length; return '<option value="' + g.id + '">' + esc(g.name) + ' (' + n + ')</option>'; }).join('') + '</select></label>' +
      '<div class="secpills">' + accSecs().map(function (x) { var only = ADMIN_ONLY.indexOf(x[0]) >= 0; return '<label title="' + esc(x[1] + (only ? ' — ' + __('пока только для администратора') : '')) + '"' + (only ? ' class="off"' : '') + '><input type="checkbox" name="sec" value="' + x[0] + '"' + (only ? ' disabled' : x[0] === 'A' ? ' checked' : '') + '><b>' + x[0] + '</b>' + esc(secShort(x[0])) + '</label>'; }).join('') + '</div>' +
      '<div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn">' + __('Открыть доступ') + '</button><button type="button" class="btn ghost" data-act="accessRevokeForm">' + __('Убрать доступ') + '</button></div>' +
      '<p class="muted small" style="margin:8px 0 0">' + __('Один раздел можно убрать крестиком в списке ниже.') + '</p></form><div id="msg" style="margin-top:12px"></div></div>' +
      lockCard() + '</div><div class="card"><h3>' + __('У кого есть доступ') + '</h3><div id="acclist"><p class="muted" style="margin:8px 0 0">' + __('Загрузка…') + '</p></div></div>' + paidAccessCard();
    paint(shell('#/admin/access', h));
    var nmOf = {}; accSecs().forEach(function (x) { nmOf[x[0]] = x[1]; });
    Promise.all([API.accessList(), API.deviceList().catch(function () { return []; })]).then(function (res) {
      var rows = res[0], dev = {}; (res[1] || []).forEach(function (d) { dev[String(d.email).toLowerCase()] = d; });
      var el = document.getElementById('acclist'); if (!el) return;
      var pend = function (p) { var x = dev[String(p.email).toLowerCase()]; return p.role === 'student' && x && x.pending_at ? 1 : 0; };
      rows = rows.slice().sort(function (a, b) { return pend(b) - pend(a); });
      var np = rows.filter(pend).length;
      var gOf = function (p) { var x = profOf(p); return x ? (x.role === 'student' ? x.group_id : 'staff') : null; };
      /* закрытые без срока разделы в списке не показываем; если закрыто всё — ученика в списке нет */
      rows = rows.filter(function (p) { var x = profOf(p); return !x || x.role !== 'student' || !(p.chem_access || []).length || (p.chem_access || []).some(function (s) { var st = lockState(x, s); return !(st && st.hide); }); });
      el.innerHTML = (np ? '<div class="notice warn" style="margin:8px 0 4px">🔔 ' + __('Запросов на новое устройство:') + ' ' + np + '</div>' : '') + (rows.length ? byGroup(rows.map(function (p) { return { gid: gOf(p), pend: pend(p), html: accRow(p) }; }), function (x) { return x.pend; }) : '<p class="muted" style="margin:8px 0 0">' + __('Пока ни у кого нет доступа. Всем, кого приняли, открыты: общая химия — темы 1–5, неорганика — 1–4, органика — 1–3 и педагогическая химия.') + '</p>');
      function accRow(p) {
        var d = p.role === 'student' ? dev[String(p.email).toLowerCase()] : null;
        var ds = !d ? [] : [[1, d.label, d.bound_at]].concat(d.label2 ? [[2, d.label2, d.bound2_at]] : []), em = esc(p.email);
        var devTxt = p.role !== 'student' ? '' : '<div class="muted small" style="margin-top:6px">' + (ds.length ? ds.map(function (x) { return '📱 ' + esc(x[1] || '?') + ' · ' + C.fmtDate(x[2]) + (ds.length > 1 ? ' <button type="button" class="chipx" data-act="deviceDrop" data-email="' + em + '" data-slot="' + x[0] + '" data-label="' + esc(x[1] || '?') + '" aria-label="' + esc(__('Убрать это устройство')) + '" title="' + esc(__('Убрать это устройство')) + '">×</button>' : ''); }).join('<br>') : '📱 ' + __('устройство ещё не привязано')) + '</div>';
        if (d && d.swaps30) devTxt += '<div class="muted small" style="margin-top:4px">🔄 ' + __('Сам перепривязывал устройство:') + ' ' + d.swaps30 + ' ' + __('из 3 за 30 дней') + '</div>';
        if (d && d.pending_at) devTxt += '<div class="notice warn small" style="margin-top:8px">🔔 ' + __('Новое устройство:') + ' <b>' + esc(d.pending_label || '?') + '</b> · ' + C.fmtDate(d.pending_at) +
          '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">' + (d.label2
            ? '<button class="btn sm" data-act="deviceAdd" data-email="' + em + '" data-slot="1">' + __('Вместо') + ' «' + esc(d.label || '?') + '»</button><button class="btn sm" data-act="deviceAdd" data-email="' + em + '" data-slot="2">' + __('Вместо') + ' «' + esc(d.label2) + '»</button>'
            : '<button class="btn sm" data-act="deviceAdd" data-email="' + em + '" data-slot="2">' + __('Добавить') + '</button>') + '<button class="btn sm ghost" data-act="deviceApprove" data-email="' + em + '">' + __('Только это устройство') + '</button><button class="btn sm ghost" data-act="deviceReject" data-email="' + em + '">' + __('Отклонить') + '</button></div></div>';
        var who = ((p.first_name || '') + ' ' + (p.last_name || '')).trim() || p.email;
        return '<div class="listrow"><div class="nm"><b>' + esc(who) + '</b><div class="muted small">' + esc(p.email) + '</div><div class="chips" style="margin-top:6px">' + (p.chem_access || []).map(function (s) { var st = lockState(profOf(p), s); if (st && st.hide) return ''; if (st) return secLockChip(s, secShort(s), st); return '<span class="chip ok" title="' + esc(nmOf[s] || s) + '">' + esc(s) + ' · ' + esc(secShort(s)) + ' <button type="button" class="chipx" data-act="accessRevokeSec" data-email="' + esc(p.email) + '" data-sec="' + esc(s) + '" aria-label="' + esc(__('Убрать раздел') + ' ' + s) + '" title="' + esc(__('Убрать этот раздел')) + '">×</button></span>'; }).join('') + '</div>' + devTxt + '</div>' +
          '<div class="acts">' + (d ? '<button class="btn sm ghost" data-act="deviceReset" data-email="' + esc(p.email) + '">' + __('Сбросить устройства') + '</button>' : '') +
          '<button class="btn sm ghost" data-act="accessRevoke" data-email="' + esc(p.email) + '">' + __('Убрать весь доступ') + '</button></div></div>';
      }
    }).catch(function (e) { var el = document.getElementById('acclist'); if (el) el.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; });
  }
  function activityCard(sid) {
    var s = pById(sid), pr = prog(sid);
    var reads = D.reads.filter(function (r) { return r.user_id === sid; }), res = D.results.filter(function (r) { return r.user_id === sid; });
    var allRes = res.filter(function (r) { return !isHT(r.topic_id); }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    function stat(tid) {
      var r = reads.filter(function (x) { return x.topic_id === tid; })[0], rr = res.filter(function (x) { return x.topic_id === tid; }), best = null;
      rr.forEach(function (x) { if (!best || pct(x.score, x.total) > pct(best.score, best.total)) best = x; });
      return { r: r, best: best, n: rr.length, any: !!(r || rr.length) };
    }
    function row(label, st) {
      return '<tr><td data-l="">' + label + '</td><td data-l="' + esc(__('Открыл')) + '">' + (st.r && st.r.opened_at ? C.fmtDate(st.r.opened_at) : '—') + '</td><td data-l="' + esc(__('Прочитал')) + '">' + (st.r && st.r.read_at ? C.fmtDate(st.r.read_at) : '—') + '</td><td data-l="' + esc(__('Лучший тест')) + '">' + (st.best ? pctChip(st.best.score, st.best.total) + ' <span class="muted small">' + st.best.score + __(' из ') + st.best.total + '</span>' : '—') + '</td><td data-l="' + esc(__('Попыток')) + '">' + st.n + '</td></tr>';
    }
    function table(rows) { return '<div class="tblwrap"><table class="tbl stack"><thead><tr><th>' + __('Тема') + '</th><th>' + __('Открыл') + '</th><th>' + __('Прочитал') + '</th><th>' + __('Лучший тест') + '</th><th>' + __('Попыток') + '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
    /* разделы химии: A — общие темы, C — неорганика (201+), B — органика (301+) */
    var cl = function (g, base) { return g && g.topics ? g.topics.map(function (t) { return { tid: base + t.n, label: t.n + '. ' + esc(t.title) }; }) : []; };
    var secs = [
      { k: 'A', name: __('Общая химия'), list: T.map(function (t) { return { tid: t.id, label: t.num + '. ' + t.title }; }) },
      { k: 'B', name: __('Органическая химия'), list: cl(window.ORG, 300) },
      { k: 'C', name: __('Неорганическая химия'), list: cl(window.INORG, 200) },
      { k: 'D', name: __('скоро'), list: [] },
      { k: 'E', name: __('Педагогическая химия'), list: (window.ACAD ? ACAD.items() : []).map(function (a) { return { tid: 400 + a.n, label: (a.track ? ACAD.tracks[a.track].code + ' · ' + a.k : a.n) + '. ' + __(a.title) }; }) }
    ];
    var tot = { o: 0, r: 0, t: 0 };
    reads.forEach(function (r) { if (!isHT(r.topic_id)) { tot.o++; if (r.read_at) tot.r++; } });
    tot.t = allRes.length;
    var openAct = localGet('cheminy_act_open') === '1';
    var h = '<details class="card actcard" data-act-card' + (openAct ? ' open' : '') + '><summary><span class="actsum"><b>' + __('Активность: ') + esc(nm(s)) + '</b><span class="muted small">' +
      __('открыто тем: ') + tot.o + ' · ' + __('прочитано: ') + tot.r + ' · ' + __('тестов: ') + tot.t + ' · ' + __('последний вход: ') + C.ago(s.last_seen).text + '</span></span><span class="actbtn">' + __('Показать') + '</span></summary>' +
      '<p class="muted small" style="margin:10px 0 0">' + esc(s.email) + '</p>';
    var cur = localGet('cheminy_act_sec') || 'A'; if (!secs.some(function (x) { return x.k === cur; })) cur = 'A';
    h += '<div class="acttabs" role="tablist">' + secs.map(function (sc) {
      return '<button type="button" role="tab" class="acttab' + (sc.k === cur ? ' on' : '') + '" data-act="actTab" data-sec="' + sc.k + '" title="' + esc(sc.name) + '"><b>' + sc.k + '</b><span>' + sc.name + '</span></button>';
    }).join('') + '</div>';
    secs.forEach(function (sc) {
      var sts = sc.list.map(function (x) { var st = stat(x.tid); st.label = x.label; return st; });
      var touched = sts.filter(function (x) { return x.any; }), nRead = sts.filter(function (x) { return x.r && x.r.read_at; }).length, nTest = sts.filter(function (x) { return x.n; }).length;
      h += '<div class="actsec" data-sec="' + sc.k + '"' + (sc.k === cur ? '' : ' hidden') + '><h4>' + __('Раздел') + ' ' + sc.k + ' · ' + sc.name + '</h4>' + (!sts.length ? '' : '<p class="muted small" style="margin:2px 0 8px">' +
        __('Открыто тем: ') + touched.length + __(' из ') + sts.length + ' · ' + __('прочитано: ') + nRead + ' · ' + __('с тестом: ') + nTest + '</p>') +
        (!sts.length ? '<p class="muted small" style="margin:0">' + __('В этом разделе пока нет тем.') + '</p>' :
          (touched.length ? table(touched.map(function (x) { return row(x.label, x); })) : '<p class="muted small" style="margin:0">' + __('Пока ни одной темы не открыто.') + '</p>') +
          '<details class="actall"><summary>' + __('Показать все темы раздела') + ' (' + sts.length + ')</summary>' + table(sts.map(function (x) { return row(x.label, x); })) + '</details>') +
        (function () { var rs = allRes.filter(function (r) { return (isET(r.topic_id) ? 'E' : isCT(r.topic_id) ? secOf(r.topic_id) : 'A') === sc.k; });
          return rs.length ? '<h4 style="margin-top:16px">' + __('Тесты раздела ') + sc.k + ': ' + __('подробный разбор') + '</h4><div style="margin-top:6px">' + attemptRows(rs, true) + '</div>' : ''; })() + '</div>';
    });
    return h + '</details>';
  }
  /* карточка ученика для администратора и учителя: телефон, почта, новый пароль */
  function studentInfoCard(s) {
    var ps = phoneState(s);
    var phone = ps === 'ok' ? esc(phoneFmt(s.phone)) + ' <span class="chip ok">' + __('подтверждён') + '</span>'
      : ps === 'manual' && s.phone_pending ? esc(phoneFmt(s.phone_pending)) + ' <span class="chip warn">' + __('ждёт подтверждения') + '</span>'
      : s.phone ? esc(phoneFmt(s.phone)) + ' <span class="chip warn">' + __('не подтверждён') + '</span>' : '<span class="muted">' + __('не указан') + '</span>';
    var tel = (ps === 'ok' ? s.phone : s.phone_pending || s.phone || '').replace(/[^\d+]/g, '');
    return '<div class="card"><h3>' + __('Данные ученика') + '</h3>' +
      '<div class="listrow"><span class="muted">' + __('Телефон') + '</span><b>' + phone + (tel ? ' <a class="btn sm ghost" href="tel:' + esc(tel) + '">' + __('Позвонить') + '</a>' : '') + '</b></div>' +
      '<div class="listrow"><span class="muted">' + __('Почта (логин)') + '</span><b>' + esc(s.email) + '</b></div>' +
      (canBill() && D.bill && D.bill.tgUsers ? '<div class="listrow"><span class="muted">Telegram</span><b>' + (tgOn(s.id) ? '<span class="chip ok">✈️ ' + __('подключён') + '</span>' : '<span class="chip">' + __('не подключён') + '</span> <span class="muted small">' + __('напоминания не придут') + '</span>') + '</b></div>' : '') +
      (canBill() ? '<div class="listrow"><span class="muted">' + __('Группа') + '</span><span class="stgrp"><select id="stgrp" aria-label="' + esc(__('Группа')) + '"><option value="">' + __('Без группы') + '</option>' + D.groups.map(function (g) { return '<option value="' + g.id + '"' + (g.id === s.group_id ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select><button class="btn sm" data-act="stGroup" data-id="' + s.id + '">' + __('Сохранить') + '</button></span></div>' : '') +
      (ps === 'manual' && canBill() ? '<div class="listrow"><span class="muted">' + __('Телефон') + '</span><span class="row" style="gap:8px"><button class="btn sm" data-act="phoneApprove" data-id="' + s.id + '" data-v="1">' + __('Подтвердить телефон') + '</button><button class="btn sm ghost" data-act="phoneApprove" data-id="' + s.id + '" data-v="0">' + __('Отклонить') + '</button></span></div>' : '') +
      (isMgr() ? '</div>' : '<div class="listrow"><span class="muted">' + __('Пароль') + '</span><span><button class="btn sm" data-act="staffPass" data-id="' + s.id + '">' + __('Задать новый пароль') + '</button></span></div>' +
      '<p class="muted small" style="margin:8px 0 0">' + __('Старый пароль увидеть нельзя ни вам, ни нам: сайт хранит его только в зашифрованном виде. Если ученик забыл пароль — задайте новый и передайте ему; потом он сможет сменить его в профиле.') + '</p>' +
      '<div id="passres"></div></div>');
  }
  /* ---------- оплаты: доступ ученика, страница «Оплаты», карточка ученика, подробная активность ---------- */
  function SECN(k) { return { A: __('Общая химия'), B: __('Органическая химия'), C: __('Неорганическая химия'), D: __('Раздел D'), E: __('Педагогическая химия') }[k] || k; }
  var BILL_SECS = ['A', 'B', 'C'], waitTimer2 = null, bf = { q: '', g: '', st: '' };
  function sumF(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + __('сум'); }
  function dmy(x) { var d = new Date(x); return isNaN(d) ? '—' : ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function hm(x) { var d = new Date(x); return isNaN(d) ? '' : ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function daysLeft(x) { return Math.ceil((tms(x) - Date.now()) / 864e5); }
  function monthKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function monthName(k) { var p = String(k).slice(0, 7).split('-'); return [__('Январь'), __('Февраль'), __('Март'), __('Апрель'), __('Май'), __('Июнь'), __('Июль'), __('Август'), __('Сентябрь'), __('Октябрь'), __('Ноябрь'), __('Декабрь')][(+p[1] || 1) - 1] + ' ' + p[0]; }
  function grpName(id) { if (id === 'staff') return __('Сотрудники'); var g = D.groups.filter(function (x) { return x.id === id; })[0]; return g ? g.name : '—'; }
  function minF(sec) { var m = Math.round((+sec || 0) / 60); return m < 60 ? m + ' ' + __('мин') : Math.floor(m / 60) + ' ' + __('ч') + ' ' + (m % 60) + ' ' + __('мин'); }
  /* период оплаты: 30 дней с даты начала (по Ташкенту); разделы покупаются внутри периода и закрываются вместе с ним */
  function startTs(day) { return tms(String(day).slice(0, 10) + 'T00:00:00+05:00'); }
  function lastDay(end) { return dmy(new Date(tms(end) - 1000)); }
  function todayT() { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
  var METH = function () { return { cash: __('Наличные'), card: __('Карта'), transfer: __('Перевод'), uzum: 'Uzum Bank', other: __('Другое') }; };
  var TU_METH = ['cash', 'card'];
  function ordersOf(sid, st) { return ((D.bill && D.bill.orders) || []).filter(function (o) { return (!sid || o.user_id === sid) && (!st || o.status === st); }); }
  function orderRow(o, withName) {
    var adm = ME.role === 'admin', s = pById(o.user_id), cr = pById(o.created_by), cash = o.pay_method === 'cash', rej = o.status === 'rejected';
    var st = cash ? (rej ? '<span class="chip bad">❌ ' + __('наличные не подтверждены') + '</span>' : '<span class="chip warn">💵 ' + __('наличные · ждёт подтверждения') + '</span>') : '<span class="chip warn">' + __('ждёт оплаты') + '</span>';
    var btns = cash && adm ? (rej ? '<button class="btn sm" data-act="cashOk" data-id="' + o.id + '">✅ ' + __('Всё-таки получил(а)') + '</button>' :
        '<button class="btn sm" data-act="cashOk" data-id="' + o.id + '">✅ ' + __('Получил(а) — одобрить') + '</button><button class="btn sm ghost danger" data-act="cashNo" data-id="' + o.id + '">❌ ' + __('Не получил(а)') + '</button>') : '';
    return '<div class="listrow orderrow' + (cash && !rej ? ' cashrow' : '') + '"><div class="nm">' + (withName ? '<a href="#/view/student/' + o.user_id + '"><b>' + esc(nm(s)) + '</b></a> · ' : '') + '<b>' + o.secs.map(SECN).map(esc).join(', ') + '</b> — <b style="white-space:nowrap">' + sumF(o.total) + '</b>' +
      '<div class="muted small">' + o.days + ' ' + __('дн.') + ' × ' + o.secs.length + ' · ' + (cash ? __('наличные принял(а)') : __('оформил(а)')) + ' ' + esc(cr ? nm(cr) : '—') + ', ' + dmy(o.created_at) + ' ' + hm(o.created_at) + '</div>' +
      '<div style="margin-top:6px">' + st + '</div></div><div class="acts">' + btns +
      (!rej && (adm || o.created_by === ME.id) ? '<button class="btn sm ghost" data-act="orderCancel" data-id="' + o.id + '">' + __('Отменить') + '</button>' : '') + '</div></div>';
  }
  function cashPending() { return ordersOf(null, 'pending').filter(function (o) { return o.pay_method === 'cash'; }); }
  function tuOf(sid) { return ((D.bill && D.bill.tuition) || []).filter(function (t) { return t.user_id === sid && !t.deleted_at; }); }
  function periodFor(sid) {
    var now = Date.now(), td = todayT();
    return tuOf(sid).filter(function (t) { return tms(t.ends_at) > now; }).sort(function (a, b) { var x = a.starts_on <= td, y = b.starts_on <= td; return x !== y ? (x ? -1 : 1) : (a.starts_on < b.starts_on ? -1 : 1); })[0] || null;
  }
  function lastTu(sid) { return tuOf(sid).sort(function (a, b) { return tms(b.ends_at) - tms(a.ends_at); })[0] || null; }
  function quote(t) {
    var price = (D.bill && D.bill.price) || 60000, st = Math.max(Date.now(), startTs(t.starts_on)), days = Math.max(1, Math.min(30, Math.ceil((tms(t.ends_at) - st) / 864e5)));
    return { days: days, per: Math.round(price * days / 30), day: Math.round(price / 30) };
  }
  /* доступ ученика по данным страницы «Оплаты» (для администратора и менеджера) */
  function accFor(sid) {
    var B = D.bill || {}, s = pById(sid) || {}, subs = {};
    (B.subs || []).forEach(function (x) {
      if (x.user_id !== sid || x.canceled_at) return;
      var c = subs[x.sec] || (subs[x.sec] = { sec: x.sec, starts_at: x.starts_at, until: x.ends_at });
      if (tms(x.ends_at) > tms(c.until)) c.until = x.ends_at; if (tms(x.starts_at) < tms(c.starts_at)) c.starts_at = x.starts_at;
    });
    var t = (B.trials || []).filter(function (x) { return x.group_id && x.group_id === s.group_id; })[0];
    return { subs: Object.keys(subs).sort().map(function (k) { return subs[k]; }), trial: t ? { until: t.until, secs: t.secs } : null };
  }
  function trialOn(a, k) { return !!(a && a.trial && (a.trial.secs || []).indexOf(k) >= 0 && dayStr() <= String(a.trial.until).slice(0, 10)); }
  /* состояние раздела: постоянно / открыт по … / пробный / закрыт */
  function secState(a, perm, k) {
    var x = (a.subs || []).filter(function (y) { return y.sec === k; })[0];
    if ((perm || []).indexOf(k) >= 0) return { on: true, txt: __('открыт постоянно') };
    if (x && tms(x.until) > Date.now()) return { on: true, txt: __('открыт по') + ' ' + lastDay(x.until), until: x.until };
    if (trialOn(a, k)) return { on: true, txt: __('пробный доступ по') + ' ' + dmy(String(a.trial.until).slice(0, 10) + 'T12:00:00') };
    if (x) return { on: false, txt: __('закрыт с') + ' ' + dmy(x.until) };
    return { on: false, txt: __('закрыт') };
  }
  function secLetters(a, perm) { return BILL_SECS.filter(function (k) { return secState(a, perm, k).on; }).join(', '); }
  /* ученик: оплата и доступ (главная и профиль) */
  function accCard() {
    var a = ME.acc; if (!a) return '';
    var p = a.period, rows = '', tu = (D.tuition || []).slice(0, 6), any = false;
    BILL_SECS.forEach(function (k) { var st = secState(a, ME.chem_access, k); if (st.on || st.until) any = true; rows += '<div class="listrow"><span>' + esc(SECN(k)) + '</span><b>' + (st.on ? '<span class="chip ok">' + st.txt + '</span>' : '<span class="chip">' + st.txt + '</span>') + '</b></div>'; });
    if (!p && !tu.length && !any) return '';
    var h = '<div class="card" style="margin-bottom:18px"><h3>' + __('Оплата и доступ') + '</h3>';
    if (p) {
      var left = Math.ceil((tms(p.ends_at) - Date.now()) / 864e5);
      h += '<div class="payperiod"><b>' + __('Оплачено') + ' ' + dmy(p.paid_on + 'T12:00:00') + ' · ' + sumF(p.amount) + '</b><span>' + __('Период') + ': ' + dmy(p.starts_on + 'T12:00:00') + ' – ' + lastDay(p.ends_at) + '</span>' +
        (left > 0 ? '<span class="chip ' + (left <= 5 ? 'warn' : 'ok') + '">' + __('осталось') + ' ' + left + ' ' + __('дн.') + '</span>' : '<span class="chip bad">' + __('период закончился') + '</span>') + '</div>';
    }
    h += '<h4 style="margin:14px 0 4px">' + __('Разделы') + '</h4>' + rows;
    if (tu.length) h += '<h4 style="margin:14px 0 4px">' + __('Мои оплаты') + '</h4>' + tu.map(function (t) { return '<div class="listrow"><span>' + dmy(t.paid_on + 'T12:00:00') + ' · ' + __('период') + ' ' + dmy(t.starts_on + 'T12:00:00') + ' – ' + lastDay(t.ends_at) + '</span><b>' + sumF(t.amount) + '</b></div>'; }).join('');
    return h + '</div>';
  }
  function accSum() {
    var p = ME.acc && ME.acc.period; if (!p) return __('нет оплат');
    var left = Math.ceil((tms(p.ends_at) - Date.now()) / 864e5);
    return left > 0 ? __('до') + ' ' + lastDay(p.ends_at) + ' · ' + __('осталось') + ' ' + left + ' ' + __('дн.') : __('период закончился');
  }
  /* напоминание подключить Telegram (ученик подключается сам, когда подтверждает номер через бота) */
  function tgNotice() {
    if (!ME || ME.role === 'teacher' || !ME.acc || ME.acc.tg !== false || (ME.role === 'student' && !isApproved())) return '';
    try { /* кнопки «Позже» больше нет: плашка видна, пока Telegram не подключён */ } catch (e) {}
    return '<div class="notice info billtg" style="margin:0 0 14px"><span>🔔 ' + (ME.role === 'student' || ME.role === 'parent' ? __('Подключите Telegram: туда придут напоминания об оплате и важные сообщения.') : __('Подключите Telegram, чтобы получать напоминания об оплатах.')) + '</span><span class="row" style="gap:6px"><button class="btn sm" data-act="tgLink">' + __('Подключить') + '</button></span></div>';
  }
  function accNotice() {
    var tn = tgNotice();
    var a = ME && ME.role === 'student' && ME.acc, p = a && a.period; if (!p) return tn;
    var left = Math.ceil((tms(p.ends_at) - Date.now()) / 864e5);
    if (left <= 0 && left > -14) return tn + '<div class="notice err" style="margin:0 0 14px">🔒 ' + __('Период оплаты закончился') + ' ' + lastDay(p.ends_at) + ', ' + __('доступ к разделам закрыт.') + ' ' + __('Чтобы продлить, обратитесь к менеджеру.') + '</div>';
    if (left > 0 && left <= 5) return tn + '<div class="notice warn" style="margin:0 0 14px">⏰ ' + __('Осталось') + ' ' + left + ' ' + __('дн.') + ': ' + __('доступ по') + ' ' + lastDay(p.ends_at) + '. ' + __('Чтобы продлить, обратитесь к менеджеру.') + '</div>';
    return tn;
  }
  function pageAwaitApproval() {
    var h = '<section class="hero"><span class="label">' + __('Добро пожаловать') + '</span><h1>✅ ' + __('Регистрация успешно завершена') + '</h1><p>' + __('Подтвердите номер телефона и дождитесь одобрения администратора. Бесплатные темы уже открыты.') + '</p>' + freeBtn() + '</section>' + pendTop() +
      generalHtml('s', GENERAL.title, GENERAL.intro).replace('<div class="general">', '<div class="general gen2">');
    paint(shell('#/', h));
    clearInterval(waitTimer2);
    waitTimer2 = setInterval(function () { if (!ME || ME.role !== 'student' || isApproved() || !/^#?\/?$/.test(location.hash || '')) { clearInterval(waitTimer2); return; } softRefresh(); }, 20000);
  }
  /* одобрение новых учеников: администратор и менеджер */
  function approvalCard() {
    if (!canBill()) return '';
    var w = studentsOnly().filter(function (p) { return !isApproved(p); }).sort(function (a, b) { return String(b.created_at) < String(a.created_at) ? -1 : 1; });
    if (!w.length) return '';
    var opts = D.groups.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
    return '<div class="card hl" style="margin:18px 0"><h3>' + __('Ждут одобрения') + ' (' + w.length + ')</h3>' + clipList('approve', w.map(function (s) {
      var ps = phoneState(s), chip = ps === 'ok' ? '<span class="chip ok">' + __('телефон подтверждён') + ' ' + esc(phoneFmt(s.phone)) + '</span>' : ps === 'manual' ? '<span class="chip warn">' + __('просит ручное подтверждение') + ' ' + esc(phoneFmt(s.phone_pending)) + '</span>' : '<span class="chip">' + __('телефон не подтверждён') + '</span>';
      return '<div class="listrow"><div class="nm"><b>' + esc(nm(s)) + '</b><div class="muted small">' + esc(s.email) + ' · ' + __('регистрация') + ' ' + dmy(s.created_at) + '</div></div><div class="nst-chips">' + chip + tgChip(s.id) + '</div><div class="acts">' +
        (ps === 'manual' ? '<button class="btn sm ghost" data-act="phoneApprove" data-id="' + s.id + '" data-v="1">' + __('Подтвердить телефон') + '</button>' : '') +
        (D.groups.length ? '<select aria-label="' + __('Группа') + '">' + opts + '</select><button class="btn sm" data-act="addToGroup" data-id="' + s.id + '">' + __('Одобрить и в группу') + '</button>' : '') +
        '<button class="btn sm ghost" data-act="approveSt" data-id="' + s.id + '">' + (D.groups.length ? __('Одобрить без группы') : __('Одобрить')) + '</button></div></div>';
    })) + '</div>';
  }
  /* подключён ли Telegram (бот подключается сам, когда ученик подтверждает номер через бота) */
  function tgOn(id) { return !!(D.bill && (D.bill.tgUsers || []).indexOf(id) >= 0); }
  function tgChip(id) { return D.bill && D.bill.tgUsers ? ' <span class="chip tgc' + (tgOn(id) ? ' ok' : '') + '">' + (tgOn(id) ? '✈️ Telegram' : __('нет Telegram')) + '</span>' : ''; }
  function billRows() {
    var q = bf.q.trim().toLowerCase();
    var rows = studentsOnly().filter(function (p) {
      if (q) return (nm(p) + ' ' + p.email + ' ' + (p.phone || '')).toLowerCase().indexOf(q) >= 0;
      if (bf.tg && D.bill && D.bill.tgUsers && tgOn(p.id)) return false;
      return bf.g === 'none' ? !p.group_id : p.group_id === bf.g;
    }).sort(function (a, b) { return nm(a).localeCompare(nm(b)); });
    if (!rows.length) return '<tr><td colspan="6" class="muted">' + __('Никого не найдено.') + '</td></tr>';
    return rows.map(function (p) {
      var tel = (p.phone || '').replace(/[^\d+]/g, ''), t = periodFor(p.id) || lastTu(p.id), left = t ? Math.ceil((tms(t.ends_at) - Date.now()) / 864e5) : null, ag = C.ago(p.last_seen), sl = secLetters(accFor(p.id), p.chem_access);
      return '<tr class="rowlink" data-href="#/view/student/' + p.id + '"><td data-l=""><a href="#/view/student/' + p.id + '"><b>' + esc(nm(p)) + '</b></a>' + (isApproved(p) ? '' : ' <span class="chip warn">' + __('ждёт одобрения') + '</span>') + tgChip(p.id) + '<div class="muted small">' + (tel ? '<a href="tel:' + esc(tel) + '">' + esc(phoneFmt(p.phone)) + '</a>' : esc(p.email)) + '</div></td>' +
        '<td data-l="' + esc(__('Оплачено')) + '"><span class="cellin">' + (t ? '<span>' + dmy(t.paid_on + 'T12:00:00') + '</span><span class="muted">' + sumF(t.amount) + '</span>' : '<span class="chip">' + __('нет оплат') + '</span>') + '</span></td>' +
        '<td data-l="' + esc(__('Доступ до')) + '"><span class="cellin">' + (t ? '<span>' + lastDay(t.ends_at) + '</span>' + (left > 0 ? '<span class="chip ' + (left <= 5 ? 'warn' : 'ok') + '">' + left + ' ' + __('дн.') + '</span>' : '<span class="chip bad">' + __('закончился') + '</span>') : '—') + '</span></td>' +
        '<td data-l="' + esc(__('Разделы')) + '">' + (sl || '—') + '</td>' +
        '<td data-l="' + esc(__('Заходил')) + '" class="' + (ag.stale ? 'stale' : '') + '">' + ag.text + '</td>' +
        '<td><a class="btn sm ghost" href="#/view/student/' + p.id + '">' + __('Открыть') + ' →</a></td></tr>';
    }).join('');
  }
  function pageBilling() {
    var B = D.bill, adm = ME.role === 'admin';
    var h = '<span class="label">' + (adm ? __('Панель администратора') : __('Панель менеджера')) + '</span><h1>' + __('Группы и оплаты') + '</h1>';
    if (!B) { paint(shell('#/admin/billing', h + '<div class="notice warn" style="margin-top:14px">' + __('На сервере нужно один раз запустить файл supabase/billing.sql (SQL Editor в Supabase).') + '</div>')); return; }
    if (!B.tg) h += '<div class="notice info billtg" style="margin-top:14px"><span>🔔 ' + __('Подключите Telegram, чтобы получать напоминания об оплатах.') + '</span><button class="btn sm" data-act="tgLink">' + __('Подключить') + '</button></div>';
    h += approvalCard();
    var cp = cashPending(), pend = ordersOf(null, 'pending').filter(function (o) { return o.pay_method !== 'cash'; });
    if (cp.length) h += '<div class="card hl" style="margin-top:16px"><h3>💵 ' + (ME.role === 'admin' ? __('Наличные: подтвердите получение') : __('Наличные ждут подтверждения администратора')) + ' (' + cp.length + ')</h3>' +
      (ME.role === 'admin' ? '<p class="muted small" style="margin:4px 0 6px">' + __('Менеджер принял наличные. Если деньги у вас — нажмите «Получил(а)», разделы откроются сразу. Если нет — «Не получил(а)», разделы не откроются.') + '</p>' : '') + clipList('cash', cp.map(function (o) { return orderRow(o, true); })) + '</div>';
    if (pend.length) h += '<div class="card" style="margin-top:16px"><h3>' + __('Ждут оплаты') + ' (' + pend.length + ')</h3>' + clipList('orders', pend.map(function (o) { return orderRow(o, true); })) + '</div>';
    var st = studentsOnly(), cnt = function (g) { return st.filter(function (p) { return g === 'none' ? !p.group_id : p.group_id === g; }).length; };
    if (!bf.g || (bf.g !== 'none' && !D.groups.some(function (g) { return g.id === bf.g; }))) bf.g = D.groups.length ? D.groups[0].id : 'none';
    h += '<div class="grpchips">' + D.groups.map(function (g) { return '<button type="button" class="grpchip' + (bf.g === g.id ? ' on' : '') + '" data-act="billGroup" data-g="' + g.id + '"><b>' + esc(g.name) + '</b><span>' + cnt(g.id) + '</span></button>'; }).join('') +
      '<button type="button" class="grpchip' + (bf.g === 'none' ? ' on' : '') + '" data-act="billGroup" data-g="none"><b>' + __('Без группы') + '</b><span>' + cnt('none') + '</span></button></div>';
    var inG = st.filter(function (p) { return bf.g === 'none' ? !p.group_id : p.group_id === bf.g; }), noTg = inG.filter(function (p) { return !tgOn(p.id); }).length, hasTg = !!(B.tgUsers);
    h += '<div class="card" style="margin-top:14px"><div class="toolbar"><input id="bq" type="search" placeholder="' + esc(__('Поиск по всем: имя, почта, телефон')) + '" value="' + esc(bf.q) + '">' +
      (hasTg ? '<button type="button" class="btn sm ' + (bf.tg ? '' : 'ghost') + '" data-act="billNoTg">✈️ ' + __('Без Telegram') + ': ' + noTg + ' / ' + inG.length + '</button>' : '') + '</div>' +
      '<div class="tblwrap"><table class="tbl stack"><thead><tr><th>' + __('Ученик') + '</th><th>' + __('Оплачено') + '</th><th>' + __('Доступ до') + '</th><th>' + __('Разделы') + '</th><th>' + __('Заходил') + '</th><th></th></tr></thead><tbody id="btb">' + billRows() + '</tbody></table></div></div>';
    if (adm) {
      var trials = (B.trials || []).map(function (t) { return '<div class="listrow"><span><b>' + esc(grpName(t.group_id)) + '</b> · ' + (t.secs || []).join(', ') + '</span><span>' + __('бесплатно по') + ' ' + dmy(String(t.until).slice(0, 10) + 'T12:00:00') + ' <button class="btn sm ghost" data-act="trialDel" data-g="' + t.group_id + '">' + __('Убрать') + '</button></span></div>'; }).join('');
      var mgrs = D.profiles.filter(function (p) { return p.role === 'manager'; }).map(function (p) { return '<div class="listrow"><span><b>' + esc(nm(p)) + '</b> <span class="muted small">' + esc(p.email) + '</span></span><button class="btn sm ghost" data-act="mgrSet" data-email="' + esc(p.email) + '" data-on="0">' + __('Снять') + '</button></div>'; }).join('');
      h += '<div class="grid2" style="margin-top:18px">' +
        '<div class="card"><h3>' + __('Пробный доступ групп') + '</h3><p class="muted small" style="margin:4px 0 10px">' + __('Все ученики группы бесплатно получают выбранные разделы до указанной даты.') + '</p>' + trials +
        '<div class="row" style="margin-top:10px;align-items:end"><label class="field" style="margin:0"><span>' + __('Группа') + '</span><select id="trg">' + D.groups.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="field" style="margin:0"><span>' + __('По') + '</span><input id="trd" type="date" value="2026-12-31"></label></div>' +
        '<div class="billsecs" style="margin-top:8px">' + BILL_SECS.map(function (k) { return '<label class="check"><input type="checkbox" name="trs" value="' + k + '" checked> <span>' + k + '</span></label>'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn sm" data-act="trialSet">' + __('Сохранить пробный доступ') + '</button></div></div>' +
        '<div class="card"><h3>' + __('Цена и менеджеры') + '</h3><div class="row" style="align-items:end"><label class="field" style="margin:0"><span>' + __('Цена раздела на 30 дней, сум') + '</span><input id="bprice" type="number" min="0" step="1000" value="' + (B.price || 60000) + '"></label><button class="btn sm" data-act="billPrice">' + __('Сохранить') + '</button></div>' +
        '<h4 style="margin:18px 0 6px">' + __('Менеджеры') + '</h4>' + (mgrs || '<p class="muted small" style="margin:0">' + __('Пока нет.') + '</p>') +
        '<div class="row" style="margin-top:10px;align-items:end"><label class="field" style="margin:0;flex:1;min-width:200px"><span>' + __('Почта зарегистрированного человека') + '</span><input id="mgre" type="email" placeholder="manager@example.com"></label><button class="btn sm" data-act="mgrSet" data-on="1">' + __('Сделать менеджером') + '</button></div></div></div>';
      h += logCard();
    }
    paint(shell('#/admin/billing', h));
    var bq = document.getElementById('bq'); if (bq) bq.addEventListener('input', function () { bf.q = bq.value; var b = document.getElementById('btb'); if (b) b.innerHTML = billRows(); });
  }
  /* журнал действий с оплатами и учениками: видит только администратор (кто, когда и что добавил, исправил или удалил) */
  var logF = { k: 'all', n: 60 };
  function logText(l) {
    var d = l.detail || {}, o = d.old || null, day = function (x) { return x ? dmy(String(x).slice(0, 10) + 'T12:00:00') : ''; };
    switch (l.action) {
      case 'tuition_add': return __('отметил(а) оплату') + ': <b>' + sumF(d.amount) + '</b>' + (d.start ? ' · ' + __('с') + ' ' + day(d.start) : '');
      case 'tuition_update': return __('исправил(а) оплату') + ': ' + (o ? sumF(o.amount) + ' · ' + day(o.starts_on) : '') + ' → <b>' + sumF(d.amount) + '</b>' + (d.start ? ' · ' + day(d.start) : '');
      case 'tuition_delete': return '<b class="bad">' + __('удалил(а) оплату') + '</b>' + (o ? ': ' + sumF(o.amount) + ' · ' + day(o.starts_on) + ' – ' + lastDay(o.ends_at) : '');
      case 'tuition_restore': return __('восстановил(а) оплату');
      case 'approve': return __('одобрил(а) ученика');
      case 'unapprove': return __('снял(а) одобрение');
      case 'group': return d.group ? __('перевёл(а) в группу') + ' ' + esc(grpName(d.group)) : __('убрал(а) из группы');
      case 'manager': return (d.on ? __('назначил(а) менеджером') : __('снял(а) менеджера')) + ' ' + esc(d.email || '');
      case 'order_create': return (d.method === 'cash' ? '💵 ' + __('принял(а) наличные за разделы') : __('оформил(а) заказ разделов')) + ' ' + esc((d.secs || []).join(', ')) + ' · ' + sumF(d.total);
      case 'order_pay': return (d.provider === 'cash' ? '💵 ' + __('подтвердил(а) наличные') : __('заказ оплачен')) + (d.total ? ': <b>' + sumF(d.total) + '</b>' : '') + (d.secs ? ' · ' + esc(d.secs.join(', ')) : '');
      case 'order_reject': return '<b class="bad">❌ ' + __('не подтвердил(а) наличные') + '</b>' + (d.total ? ': ' + sumF(d.total) : '') + (d.secs ? ' · ' + esc(d.secs.join(', ')) : '');
      case 'sub_cancel': return __('отменил(а) раздел');
      case 'trial': return __('пробный доступ группы') + ' ' + esc(grpName(d.group)) + (d.until ? ' · ' + __('до') + ' ' + day(d.until) : ' · ' + __('снят'));
      case 'lock': return __('закрыл(а) разделы') + ' ' + esc((d.secs || []).join(', '));
      case 'unlock': return __('открыл(а) разделы');
      default: return esc(l.action);
    }
  }
  function logCard() {
    var all = (D.bill && D.bill.log) || [], pay = /^tuition_|^order_|^sub_/;
    var L = all.filter(function (l) { return logF.k === 'all' || (logF.k === 'mgr' ? l.actor_role === 'manager' : logF.k === 'del' ? l.action === 'tuition_delete' : pay.test(l.action)); });
    var nDel = all.filter(function (l) { return l.action === 'tuition_delete'; }).length, day = '';
    var rows = L.slice(0, logF.n).map(function (l) {
      var dd = dmy(l.at), head = dd !== day ? '<div class="logday">' + dd + '</div>' : ''; day = dd;
      var role = l.actor_role === 'manager' ? '<span class="chip warn">' + __('менеджер') + '</span>' : l.actor_role === 'admin' ? '<span class="chip">' + __('администратор') + '</span>' : l.actor ? '' : '<span class="chip">' + __('система') + '</span>';
      return head + '<div class="logrow' + (l.action === 'tuition_delete' ? ' del' : '') + '"><time>' + hm(l.at) + '</time><div><b>' + esc(l.actor_name || (l.actor ? '—' : 'SQL')) + '</b> ' + role + ' ' + logText(l) +
        (l.user_id ? ' · <a href="#/view/student/' + l.user_id + '">' + esc(l.user_name || '—') + '</a>' : '') + '</div></div>';
    }).join('');
    var chip = function (k, t) { return '<button type="button" class="grpchip' + (logF.k === k ? ' on' : '') + '" data-act="logF" data-k="' + k + '"><b>' + t + '</b></button>'; };
    return '<details class="card fold big" id="billlog" style="margin-top:18px"' + (logF.open ? ' open' : '') + '><summary><b>' + __('Журнал действий') + '</b><span class="muted small">' + all.length + (nDel ? ' · 🗑 ' + nDel : '') + '</span></summary>' +
      '<p class="muted small" style="margin:4px 0 10px">' + __('Кто и когда отмечал, исправлял и удалял оплаты, одобрял учеников и менял группы. Видит только администратор. Удалённую оплату можно восстановить на странице ученика.') + '</p>' +
      '<div class="grpchips" style="margin:0 0 10px">' + chip('all', __('Все')) + chip('mgr', __('Менеджеры')) + chip('pay', __('Оплаты')) + chip('del', '🗑 ' + __('Удаления')) + '</div>' +
      (rows || '<p class="muted small" style="margin:0">' + __('Пока пусто.') + '</p>') +
      (L.length > logF.n ? '<div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="logMore">' + __('Показать ещё') + '</button></div>' : '') + '</details>';
  }
  /* страница ученика: оплата, разделы, «Открыть доступ», история */
  function tuForm(t, sid) {
    var M = METH(), def = t ? t.starts_on : (function () { var p = periodFor(sid); return p ? new Date(tms(p.ends_at) + 5 * 3600e3).toISOString().slice(0, 10) : todayT(); })();
    return '<div class="row billform"><label class="field"><span>' + __('Дата начала') + '</span><input name="tst" type="date" value="' + esc(def) + '"></label><label class="field"><span>' + __('Сумма, сум') + '</span><input name="tamt" type="number" min="0" step="1000" value="' + (t ? t.amount : 600000) + '"></label>' +
      '<label class="field"><span>' + __('Способ') + '</span><select name="tmeth">' + TU_METH.map(function (k) { return '<option value="' + k + '"' + (t && t.method === k ? ' selected' : '') + '>' + M[k] + '</option>'; }).join('') + '</select></label><label class="field grow"><span>' + __('Комментарий') + '</span><input name="tnote" maxlength="300" value="' + esc(t ? t.note || '' : '') + '"></label>' +
      '<button class="btn" data-act="' + (t ? 'tuSave' : 'tuitionAdd') + '" data-id="' + (t ? t.id : sid) + '">' + (t ? __('Сохранить') : __('Отметить оплату')) + '</button></div>' +
      '<p class="muted small" style="margin:6px 0 0">' + __('Период — 30 дней с даты начала. 0 — учится бесплатно.') + '</p>';
  }
  function billingCard(s) {
    var B = D.bill; if (!canBill()) return '';
    if (!B) return '<div class="notice warn" style="margin-top:16px">' + __('На сервере нужно один раз запустить файл supabase/billing.sql (SQL Editor в Supabase).') + '</div>';
    var adm = ME.role === 'admin', M = METH(), p = periodFor(s.id), a = accFor(s.id), who = function (id) { var x = pById(id); return x ? nm(x) : '—'; };
    var h = '<div class="card" id="bill" style="margin-top:16px"><h3>' + __('Оплата и доступ') + '</h3>';
    if (p) {
      var left = Math.ceil((tms(p.ends_at) - Date.now()) / 864e5);
      h += '<div class="payperiod"><b>' + __('Оплачено') + ' ' + dmy(p.paid_on + 'T12:00:00') + ' · ' + sumF(p.amount) + '</b><span>' + __('Период') + ': ' + dmy(p.starts_on + 'T12:00:00') + ' – ' + lastDay(p.ends_at) + ' <span class="chip ' + (left <= 5 ? 'warn' : 'ok') + '">' + __('осталось') + ' ' + left + ' ' + __('дн.') + '</span></span>' +
        '<span class="muted small">' + (M[p.method] || '') + ' · ' + __('отметил(а)') + ' ' + esc(who(p.created_by)) + ', ' + dmy(p.created_at) + ' ' + hm(p.created_at) + '</span>' +
        '<div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="tuEdit" data-id="' + p.id + '">' + __('Исправить') + '</button><button class="btn sm ghost danger" data-act="tuitionDel" data-id="' + p.id + '">' + __('Удалить') + '</button><button class="btn sm ghost" data-act="tuNew">' + __('Отметить следующую оплату') + '</button></div></div>' +
        '<div id="tuedit-' + p.id + '" class="tubox" hidden>' + tuForm(p, s.id) + '</div><div id="tunew" class="tubox" hidden>' + tuForm(null, s.id) + '</div>';
    } else {
      var lt = lastTu(s.id);
      h += '<div class="notice warn" style="margin:8px 0">' + (lt ? __('Период оплаты закончился') + ' ' + lastDay(lt.ends_at) + '. ' : '') + __('Отметьте оплату обучения — с неё начнётся период доступа (30 дней).') + '</div><div class="tubox">' + tuForm(null, s.id) + '</div>';
    }
    h += '<h4 style="margin:18px 0 6px">' + __('Разделы') + '</h4>' + BILL_SECS.map(function (k) { var st = secState(a, s.chem_access, k); return '<div class="listrow"><span>' + k + ' · ' + esc(SECN(k)) + '</span><b><span class="chip' + (st.on ? ' ok' : '') + '">' + st.txt + '</span></b></div>'; }).join('');
    if (p) {
      var qt = quote(p), closed = BILL_SECS.filter(function (k) { var x = (a.subs || []).filter(function (y) { return y.sec === k; })[0]; return !(x && tms(x.until) >= tms(p.ends_at)) && (s.chem_access || []).indexOf(k) < 0; });
      h += closed.length ? '<div class="row" style="margin-top:12px"><button class="btn" data-act="buyOpen">' + __('Открыть доступ') + '</button></div>' +
        '<div id="buybox" class="buybox" hidden data-per="' + qt.per + '"><p class="muted small" style="margin:0 0 8px">' + __('До конца периода') + ' (' + lastDay(p.ends_at) + ') ' + __('осталось') + ' ' + qt.days + ' ' + __('дн.') + ' · ' + sumF(qt.day) + ' ' + __('в день') + '</p>' +
        closed.map(function (k) { return '<label class="check buyrow"><input type="checkbox" name="bsec" value="' + k + '"> <span>' + esc(SECN(k)) + '</span><b>' + sumF(qt.per) + '</b></label>'; }).join('') +
        '<div class="buytotal">' + __('Итого') + ': <b id="buysum">' + sumF(0) + '</b></div>' +
        '<div class="paybtns">' + (B.pay ? '<button class="btn block" data-act="orderCreate" data-id="' + s.id + '">💳 ' + __('Оплатить картой') + '</button>' : '<button class="btn block" disabled>💳 ' + __('Картой') + ' · ' + __('скоро') + '</button>') +
        '<button class="btn block cashbtn" data-act="orderCash" data-id="' + s.id + '">💵 ' + __('Наличными') + '</button></div>' +
        '<p class="muted small" style="margin:8px 0 0">' + (ME.role === 'admin' ? __('Наличными: разделы откроются сразу.') : __('Наличными: администратор получит уведомление на сайте и в Telegram и подтвердит получение денег — после этого разделы откроются.')) + '</p></div>' : '<p class="muted small" style="margin:10px 0 0">' + __('Все разделы уже открыты до конца периода.') + '</p>';
    }
    var dv = ((B.deliveries) || []).filter(function (d) { return d.about === s.id || (!d.about && d.user_id === s.id); }).sort(function (u, v) { return v.id - u.id; }).slice(0, 12);
    var dvRead = dv.filter(function (d) { return d.acked_at; }).length, dvBad = dv.filter(function (d) { return !d.acked_at && d.error; }).length;
    if (dv.length) h += '<details class="fold"><summary><b>' + __('Напоминания в Telegram') + '</b><span class="muted small">' + dv.length + ' · ✅ ' + dvRead + (dvBad ? ' · ⚠️ ' + dvBad : '') + '</span></summary>' + dv.map(function (d) {
      var to = pById(d.user_id), role = to ? (to.id === s.id ? __('ученик') : to.role === 'parent' ? __('родитель') : to.role === 'manager' ? __('менеджер') : __('администратор')) : '';
      var stt = d.acked_at ? '<span class="chip ok">✅ ' + __('прочитал(а)') + ' ' + dmy(d.acked_at) + ' ' + hm(d.acked_at) + '</span>' : d.error ? '<span class="chip bad">⚠️ ' + (d.error === 'no_telegram' ? __('бот не запущен') : __('не доставлено')) + '</span>' : d.sent_at ? '<span class="chip warn">📨 ' + __('доставлено, не прочитано') + '</span>' : '<span class="chip">' + __('в очереди') + '</span>';
      return '<div class="listrow dlvrow"><div class="nm"><b>' + esc(to ? nm(to) : '—') + '</b> <span class="muted small">· ' + role + ' · ' + dmy(d.created_at) + ' ' + hm(d.created_at) + '</span><div class="muted small">' + esc(String(d.text).slice(0, 140)) + '</div></div><div class="acts">' + stt + '</div></div>';
    }).join('') + '</details>';
    var po = ordersOf(s.id, 'pending').concat(ordersOf(s.id, 'rejected').filter(function (o) { return o.pay_method === 'cash' && Date.now() - tms(o.decided_at || o.created_at) < 14 * 864e5; }));
    if (po.length) h += '<h4 style="margin:18px 0 6px">' + __('Ждут оплаты') + '</h4>' + po.map(function (o) { return orderRow(o, false); }).join('');
    var hist = tuOf(s.id).map(function (t) { return { at: t.created_at, kind: 't', x: t }; }).concat(((adm && B.tuition_del) || []).filter(function (t) { return t.user_id === s.id; }).map(function (t) { return { at: t.created_at, kind: 'd', x: t }; })).concat(((B.subs || []).filter(function (x) { return x.user_id === s.id; })).map(function (x) { return { at: x.created_at, kind: 's', x: x }; })).sort(function (u, v) { return tms(v.at) - tms(u.at); });
    if (hist.length) h += '<details class="fold"><summary><b>' + __('История оплат') + '</b><span class="muted small">' + hist.length + '</span></summary><div class="tblwrap"><table class="tbl stack"><thead><tr><th>' + __('Дата и время') + '</th><th>' + __('Что') + '</th><th>' + __('Сумма') + '</th><th>' + __('Период') + '</th><th>' + __('Отметил') + '</th><th></th></tr></thead><tbody>' + hist.slice(0, 40).map(function (e) {
      var x = e.x, isT = e.kind === 't';
      if (e.kind === 'd') return '<tr class="deleted"><td data-l="">' + dmy(x.created_at) + ' ' + hm(x.created_at) + '</td><td data-l="' + esc(__('Что')) + '"><div>' + __('Оплата обучения') + ' · <b class="bad">🗑 ' + __('удалена') + '</b><div class="muted small">' + esc(x.deleted_by_name || '—') + ', ' + dmy(x.deleted_at) + ' ' + hm(x.deleted_at) + '</div></div></td>' +
        '<td data-l="' + esc(__('Сумма')) + '"><s>' + sumF(x.amount) + '</s></td><td data-l="' + esc(__('Период')) + '"><s>' + dmy(x.starts_on + 'T12:00:00') + ' – ' + lastDay(x.ends_at) + '</s></td><td data-l="' + esc(__('Отметил')) + '">' + esc(who(x.created_by)) + '</td>' +
        '<td><button class="btn sm ghost" data-act="tuitionRestore" data-id="' + x.id + '">' + __('Восстановить') + '</button></td></tr>';
      return '<tr' + (x.canceled_at ? ' class="muted"' : '') + '><td data-l="">' + dmy(x.created_at) + ' ' + hm(x.created_at) + '</td><td data-l="' + esc(__('Что')) + '">' + (isT ? __('Оплата обучения') : __('Раздел') + ' ' + x.sec + ' · ' + esc(SECN(x.sec))) + (x.canceled_at ? ' <span class="chip bad">' + __('отменено') + '</span>' : '') + (x.note ? '<div class="muted small">' + esc(x.note) + '</div>' : '') + '</td>' +
        '<td data-l="' + esc(__('Сумма')) + '">' + sumF(x.amount) + '<div class="muted small">' + (M[x.method] || '') + '</div></td>' +
        '<td data-l="' + esc(__('Период')) + '">' + (isT ? dmy(x.starts_on + 'T12:00:00') : dmy(x.starts_at)) + ' – ' + lastDay(x.ends_at) + '</td>' +
        '<td data-l="' + esc(__('Отметил')) + '">' + esc(who(x.created_by)) + (x.updated_at ? '<div class="muted small">' + __('исправил(а)') + ' ' + esc(who(x.updated_by)) + ' ' + dmy(x.updated_at) + ' ' + hm(x.updated_at) + '</div>' : '') + '</td>' +
        '<td>' + (isT ? '<button class="btn sm ghost" data-act="tuEdit" data-id="' + x.id + '">' + __('Исправить') + '</button>' + '<button class="btn sm ghost danger" data-act="tuitionDel" data-id="' + x.id + '">' + __('Удалить') + '</button>' : (adm && !x.canceled_at ? '<button class="btn sm ghost" data-act="subCancel" data-id="' + x.id + '">' + __('Отменить') + '</button>' : '')) + '</td></tr>' +
        (isT && (!p || p.id !== x.id) ? '<tr id="tuedit-' + x.id + '" class="tubox" hidden><td colspan="6">' + tuForm(x, s.id) + '</td></tr>' : '');
    }).join('') + '</tbody></table></div></details>';
    return h + '</div>';
  }
  /* заметки об ученике: пишут администратор и менеджер, ученик не видит */
  function notesCard(s) {
    if (!canBill() || !D.bill) return '';
    var ns = (D.bill.notes || []).filter(function (n) { return n.user_id === s.id; }).sort(function (a, b) { return tms(b.created_at) - tms(a.created_at); });
    return '<details class="card fold big" style="margin-top:16px"><summary><b>' + __('Заметки') + '</b><span class="muted small">' + (ns.length ? ns.length + ' · ' + esc(String(ns[0].text).slice(0, 40)) + (ns[0].text.length > 40 ? '…' : '') : __('нет')) + '</span></summary><p class="muted small" style="margin:4px 0 10px">' + __('Видят только администратор и менеджер.') + '</p>' +
      '<label class="field" style="margin:0"><textarea id="ntext" rows="2" maxlength="2000" placeholder="' + esc(__('Например: родители платят 5-го числа, звонить маме')) + '"></textarea></label>' +
      '<div class="row" style="margin-top:8px"><button class="btn sm" data-act="noteAdd" data-id="' + s.id + '">' + __('Добавить заметку') + '</button></div>' +
      ns.map(function (n) { var a = pById(n.author_id); return '<div class="note"><p>' + esc(n.text).replace(/\n/g, '<br>') + '</p><div class="muted small">' + esc(a ? nm(a) : '—') + ' · ' + dmy(n.created_at) + ' ' + hm(n.created_at) + ((n.author_id === ME.id || ME.role === 'admin') ? ' · <a href="#" data-act="noteDel" data-id="' + n.id + '">' + __('Удалить') + '</a>' : '') + '</div></div>'; }).join('') + '</details>';
  }
  /* подробная активность: входы, время на страницах, по дням (ученик это не видит) */
  function pageLabel(p) {
    var m, T_ = window.TOPICS || [];
    if ((m = /^#\/topic\/(\d+)(\/test|\/run)?/.exec(p))) { var t = topicOf ? topicOf(+m[1]) : null; return (m[2] ? __('Тест') + ' · ' : '') + __('Тема') + ' ' + m[1] + (t ? '. ' + t.title : ''); }
    if ((m = /^#\/e\/(a|t)\/(\d+)/.exec(p)) && window.ACAD) { var it = ACAD.items().filter(function (x) { return x.n === +m[2]; })[0]; return 'E · ' + (it ? __(it.title) : m[2]); }
    if ((m = /^#\/(c|b)\/t\/(\d+)/.exec(p))) return m[1].toUpperCase() + ' · ' + __('тема') + ' ' + m[2];
    if ((m = /^#\/exam\//.exec(p))) return __('Экзамен');
    var names = { '#/': __('Главная'), '#/sections': __('Разделы'), '#/topics': __('Темы'), '#/tests': __('Тесты'), '#/formulas': __('Формулы'), '#/e': 'E · ' + __('Педагогическая химия'), '#/c': 'C · ' + __('Неорганическая химия'), '#/b': 'B · ' + __('Органическая химия'), '#/profile': __('Профиль'), '#/group': __('Группа'), '#/messages': __('Сообщения'), '#/calendar': __('Календарь'), '#/info': __('Информация'), '#/journal': __('Журнал'), '#/exams': __('Экзамены'), '#/sec/A': 'A · ' + __('Общая химия'), '#/sec/B': 'B · ' + __('Органическая химия'), '#/sec/C': 'C · ' + __('Неорганическая химия'), '#/sec/D': 'D', '#/sec/E': 'E · ' + __('Педагогическая химия') };
    if (!names[p] && /^#\/messages\//.test(p)) return __('Сообщения');
    return names[p] || p;
  }
  /* хронология по дням: вход, что открывал, тесты и экзамены, выход */
  function actTimeline(sid, ss, evs) {
    var it = [], lim = Date.now() - 7 * 864e5, add = function (t, ic, txt, cls) { if (t && tms(t) > lim) it.push({ t: tms(t), ic: ic, txt: txt, cls: cls || '' }); };
    ss.forEach(function (x) {
      add(x.started_at, '🟢', __('Вход') + (x.device ? ' · ' + esc(x.device) : ''), 'in');
      if (x.ended_at) add(x.ended_at, '⚪', __('Выход'), 'out');
      else if (Date.now() - tms(x.last_at) > 5 * 60000) add(x.last_at, '⚪', __('Ушёл с сайта (последнее действие)'), 'out');
    });
    evs.forEach(function (e) { add(e.at, '📄', esc(pageLabel(e.page))); });
    D.results.filter(function (x) { return x.user_id === sid; }).forEach(function (x) { add(x.created_at, '✏️', '<b>' + esc(pageLabel('#/topic/' + x.topic_id + '/test')) + '</b> — ' + pcChip(pct(x.score, x.total)), 'res'); });
    D.reads.filter(function (x) { return x.user_id === sid && x.read_at; }).forEach(function (x) { add(x.read_at, '✅', __('Прочитал(а)') + ': ' + esc(pageLabel('#/topic/' + x.topic_id))); });
    (D.examAttempts || []).filter(function (x) { return x.user_id === sid; }).forEach(function (x) { var e = exById(x.exam_id); add(x.finished_at, '📝', '<b>' + __('Экзамен') + (e ? ': ' + esc(e.title) : '') + '</b>' + (x.total ? ' — ' + pcChip(x.score / x.total * 100) : ''), 'res'); });
    if (!it.length) return '';
    it.sort(function (a, b) { return a.t - b.t; });
    var by = {}, order = [];
    it.forEach(function (x) { var k = dmy(x.t); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(x); });
    order.reverse();
    return '<h4 style="margin:12px 0 6px">' + __('Хронология (7 дней)') + '</h4><div class="tline">' + order.map(function (k, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary><b>' + k + '</b> <span class="muted small">' + by[k].length + '</span></summary>' + by[k].map(function (x) { return '<div class="tl ' + x.cls + '"><time>' + hm(x.t) + '</time><span class="ic">' + x.ic + '</span><span>' + x.txt + '</span></div>'; }).join('') + '</details>';
    }).join('') + '</div>';
  }
  function actDetailCard() { return '<details class="card fold big" style="margin-top:16px"><summary><b>' + __('Входы и время на сайте') + '</b><span class="muted small" id="actsum">' + __('Загрузка…') + '</span></summary><div id="actdet"></div></details>'; }
  function actDetailLoad(sid) {
    API.actGet(sid).then(function (r) {
      var el = document.getElementById('actdet'); if (!el) return; r = r || {};
      var days = r.days || [], mx = days.reduce(function (a, d) { return Math.max(a, d.seconds); }, 1), ss = r.sessions || [], pg = r.pages || [], evs = r.events || [];
      var h = '', sm = document.getElementById('actsum');
      var live = ss[0] && !ss[0].ended_at && Date.now() - tms(ss[0].last_at) < 5 * 60000;
      if (sm && live) sm.textContent = '🟢 ' + __('сейчас на сайте') + (evs[0] ? ': ' + pageLabel(evs[0].page) : '');
      else if (sm) sm.textContent = ss.length ? __('последний вход') + ' ' + dmy(ss[0].started_at) + ' ' + hm(ss[0].started_at) + ' · ' + __('за 14 дней') + ' ' + minF(days.reduce(function (a, d) { return a + d.seconds; }, 0)) : __('нет данных');
      if (!ss.length && !pg.length) { el.innerHTML = h + '<p class="muted small" style="margin:6px 0 0">' + __('Пока нет данных. Время начнёт записываться, когда ученик зайдёт на сайт.') + '</p>'; return; }
      h += actTimeline(sid, ss, evs);
      if (days.length) h += '<h4 style="margin:12px 0 6px">' + __('По дням (14 дней)') + '</h4><div class="actdays">' + days.map(function (d) { return '<div title="' + esc(dmy(d.day + 'T12:00:00') + ': ' + minF(d.seconds)) + '"><i style="height:' + Math.max(4, Math.round(60 * d.seconds / mx)) + 'px"></i><span>' + String(d.day).slice(8, 10) + '</span></div>'; }).join('') + '</div>';
      if (ss.length) h += '<h4 style="margin:16px 0 6px">' + __('Входы') + '</h4><div class="tblwrap"><table class="tbl stack"><thead><tr><th>' + __('Вход') + '</th><th>' + __('Выход') + '</th><th>' + __('На сайте') + '</th><th>' + __('Активно') + '</th><th>' + __('Устройство') + '</th></tr></thead><tbody>' + ss.slice(0, 15).map(function (x) {
        var end = x.ended_at || x.last_at;
        return '<tr><td data-l="">' + dmy(x.started_at) + ' ' + hm(x.started_at) + '</td><td data-l="' + esc(__('Выход')) + '">' + hm(end) + (x.ended_at ? '' : ' <span class="muted small">(' + __('последнее действие') + ')</span>') + '</td><td data-l="' + esc(__('На сайте')) + '">' + minF((tms(end) - tms(x.started_at)) / 1000) + '</td><td data-l="' + esc(__('Активно')) + '">' + minF(x.active_sec) + '</td><td data-l="' + esc(__('Устройство')) + '">' + esc(x.device || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
      if (pg.length) h += '<h4 style="margin:16px 0 6px">' + __('Что открывал (30 дней)') + '</h4><div class="tblwrap"><table class="tbl stack"><thead><tr><th>' + __('Страница') + '</th><th>' + __('Время') + '</th><th>' + __('Последний раз') + '</th></tr></thead><tbody>' + pg.slice(0, 25).map(function (x) {
        return '<tr><td data-l="">' + esc(pageLabel(x.page)) + '</td><td data-l="' + esc(__('Время')) + '">' + minF(x.seconds) + '</td><td data-l="' + esc(__('Последний раз')) + '">' + dmy(x.last_at) + ' ' + hm(x.last_at) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
      el.innerHTML = h;
    }).catch(function (e) { var el = document.getElementById('actdet'); if (el) el.innerHTML = '<p class="muted small" style="margin:6px 0 0">' + esc(API.niceError(e)) + '</p>'; var sm = document.getElementById('actsum'); if (sm) sm.textContent = ''; });
  }
  /* запись активности ученика: каждые 15 секунд, пока вкладка открыта и было действие за последние 2 минуты */
  var ACT = { sess: null, uid: null, buf: {}, input: Date.now(), starting: false };
  function actPage() {
    var h = (location.hash || '#/').split('?')[0], p = h.split('/').slice(0, 4).join('/'), m, sec = '', tid = null;
    if ((m = /^#\/topic\/(\d+)(\/(test|run))?/.exec(h))) { tid = +m[1]; sec = tid <= 63 ? 'A' : ''; p = '#/topic/' + tid + (m[2] ? '/test' : ''); }
    else if ((m = /^#\/(c|b)(\/|$)/.exec(h))) sec = m[1].toUpperCase();
    else if (/^#\/e(\/|$)/.test(h)) sec = 'E';
    else if (/^#\/exam\//.test(h)) p = '#/exam/' + h.split('/')[2];
    return { page: p.slice(0, 80) || '#/', sec: sec, tid: tid };
  }
  function actStart() {
    if (!actOn() || ACT.uid === ME.id || ACT.starting) return;
    ACT.starting = true; ACT.uid = ME.id;
    API.actSession((window.DEVICE && DEVICE.label ? DEVICE.label() : navigator.platform || '').slice(0, 60)).then(function (id) { ACT.sess = id; ACT.starting = false; ACT.last = null; actNav(); }, function () { ACT.starting = false; });
  }
  function actNav() { actStart(); if (!actOn() || !ACT.sess) return; var p = actPage().page; if (p === ACT.last) return; ACT.last = p; API.actEvent(ACT.sess, p); }
  function actOn() { return !!ME && ME.role === 'student' && isApproved() && !ME.device_blocked; }
  function actFlush() {
    if (!ACT.sess || !navigator.onLine) return;
    var items = Object.keys(ACT.buf).map(function (k) { return ACT.buf[k]; }); if (!items.length) return;
    ACT.buf = {}; API.actPush(ACT.sess, items);
  }
  /* «Открыть доступ»: сумма считается сразу при выборе разделов; строка таблицы групп открывает ученика */
  document.addEventListener('change', function (e) {
    var t = e.target; if (t && t.name === 'lkall' && t.checked) [].forEach.call(document.querySelectorAll('input[name="lkg"]'), function (x) { x.checked = false; });
    if (t && t.name === 'lkg' && t.checked) { var a = document.querySelector('input[name="lkall"]'); if (a) a.checked = false; }
    if (!t || t.name !== 'bsec') return; var box = document.getElementById('buybox'), out = document.getElementById('buysum'); if (!box || !out) return;
    out.textContent = sumF((+box.dataset.per || 0) * box.querySelectorAll('input[name="bsec"]:checked').length);
  });
  document.addEventListener('click', function (e) {
    var tr = e.target.closest && e.target.closest('tr.rowlink'); if (!tr || e.target.closest('a,button,input,select,label')) return; go(tr.dataset.href);
  });
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function () { ACT.input = Date.now(); }, { passive: true, capture: true }); });
  setInterval(function () {
    if (!actOn()) return;
    actStart();
    if (document.hidden || Date.now() - ACT.input > 120000) return;
    var p = actPage(), b = ACT.buf[p.page] || (ACT.buf[p.page] = { page: p.page, sec: p.sec, tid: p.tid, s: 0 }); b.s = Math.min(b.s + 15, 120);
  }, 15000);
  setInterval(actFlush, 60000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) actFlush(); });
  function pageViewStudent(sid) {
    var s = pById(sid); if (!s) return go('#/admin');
    var banner = __('<div class="banner"><span>Просмотр кабинета ученика: ') + esc(nm(s)) + __('. Только чтение.</span><span class="acts" style="display:flex;gap:8px">') + (ME.role === 'admin' && s.group_id ? '<button class="btn sm ghost" data-act="removeFromGroup" data-id="' + s.id + __('">Убрать из группы</button>') : '') + (s.history_access ? '<a class="btn sm ghost" href="#/h/student/' + s.id + '">' + __('История') + '</a>' : '') + __('<a class="btn sm" href="#/admin">Закрыть</a></span></div>');
    var wait = !isApproved(s) ? '<div class="notice warn row billtg" style="margin-bottom:14px"><span>' + __('Ученик ждёт одобрения.') + '</span>' + (canBill() ? '<button class="btn sm" data-act="approveSt" data-id="' + s.id + '">' + __('Одобрить') + '</button>' : '') + '</div>' : '';
    paint(shell('#/admin', wait + studentInfoCard(s) + billingCard(s) + notesCard(s) + actDetailCard() + '<div style="height:16px"></div>' + activityCard(sid) + '<div style="height:22px"></div>' + (s.group_id ? studentDash(sid, true) : pendingViewNote(s)), banner));
    actDetailLoad(sid);
    if (/bill/.test(location.search) || sessionStorage.getItem('cheminy_tobill') === '1') { try { sessionStorage.removeItem('cheminy_tobill'); } catch (e) {} var bc = document.getElementById('bill'); if (bc) bc.scrollIntoView({ block: 'start' }); }
    var dc = document.querySelector('[data-act-card]'); if (dc) dc.addEventListener('toggle', function () { localSet('cheminy_act_open', dc.open ? '1' : '0'); var b = dc.querySelector('.actbtn'); if (b) b.textContent = dc.open ? __('Скрыть') : __('Показать'); });
    if (dc && dc.open) { var bb = dc.querySelector('.actbtn'); if (bb) bb.textContent = __('Скрыть'); }
  }
  function pendingViewNote(s) { return __('<div class="card flat">Ученик пока без группы и видит общий раздел «') + esc(GENERAL.title) + __('». Код для родителя: <b class="mono">') + esc(s.parent_code || '') + '</b></div>'; }
  function pageViewParent(pid) {
    var p = pById(pid); if (!p) return go('#/admin/parents');
    var banner = __('<div class="banner"><span>Просмотр кабинета родителя: ') + esc(nm(p)) + __('. Только чтение.</span><a class="btn sm" href="#/admin/parents">Закрыть</a></div>');
    var ok = D.links.some(function (l) { return l.parent_id === pid && l.status === 'approved' && pById(l.student_id); });
    var h = __('<section class="hero"><span class="label">Кабинет родителя</span><h1>') + esc(nm(p)) + '</h1><p>' + (ok ? __('Так родитель видит успехи ребёнка.') : __('Родитель ещё не подтверждён и видит экран ожидания.')) + '</p></section>' + childrenBlock(pid, false);
    paint(shell('#/admin/parents', h, banner));
  }

  /* ---------- маршрутизация ---------- */
  /* ---------- раздел «История» (для организаторов) ---------- */
  var H = window.HISTORY, CHEV = '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* цвет верхней строки браузера на телефоне — под предмет */
  function themeColor(hist) {
    var c = hist ? '#b5172b' : '#0b7a69';
    var m = document.querySelector('meta[name="theme-color"]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    if (m.content !== c) m.content = c;
  }
  function subjBtn(mark, name) { return '<button type="button" class="site-logo subjbtn" data-act="subjMenu" aria-haspopup="menu" title="' + __('Сменить предмет') + '">' + mark + '<span><b>' + name + '</b><small>Cheminy</small></span>' + CHEV + '</button>'; }
  function subjBtnTop(mark, name) { return '<button type="button" class="mb-logo subjbtn" data-act="subjMenu" aria-haspopup="menu" title="' + __('Сменить предмет') + '">' + mark + '<b>' + name + '</b>' + CHEV + '</button>'; }
  function subjMenuHtml() {
    var cur = location.hash.indexOf('#/h') === 0 ? 'hist' : 'chem';
    var item = function (s, mark, name, sub) {
      var on = s === cur;
      return '<button type="button" role="menuitem" class="subjitem' + (on ? ' on' : '') + '" data-act="subj" data-s="' + s + '">' + mark + '<span class="t"><b>' + name + '</b><span>' + (on ? __('вы здесь') : sub) + '</span></span>' +
        (on ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '') + '</button>';
    };
    return '<div class="subjov" data-act="subjClose"><div class="subjmenu" role="menu"><span class="label">' + __('Предмет') + '</span>' +
      item('chem', C.logoMark(44), __('Химия'), __('конспекты и тесты')) + item('hist', C.histMark(44), __('История'), __('6–11 классы')) + '</div></div>';
  }
  function hTopics(g) { return (window.HTOPICS || []).filter(function (t) { return t.grade === g; }).sort(function (a, b) { return a.n - b.n; }); }
  function hTopic(g, n) { return hTopics(g).filter(function (t) { return t.n === n; })[0]; }
  function hTotal(g) { return (H.contents[g] || []).length; }
  function langTopHist() { return '<div class="langtop" role="group" aria-label="Language">' + [['uz', 'UZ'], ['ru', 'RU']].map(function (x) { return '<button type="button" data-lang="' + x[0] + '"' + (x[0] === I18N.lang ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
  function histShell(cur, main, g, banner) {
    var nav = '<div class="nav-h">' + __('История') + '</div>' + nvl('#/h', __('Классы'), cur).replace('class="nv', 'class="nv' + (g ? ' nv-grades' : ''));
    if (g) nav += nvl('#/h/' + g, __('Темы'), cur) + nvl('#/h/' + g + '/tests', __('Тесты'), cur);
    if (isStaff()) nav += '<div class="nav-h">' + __('Наблюдение') + '</div>' + nvl('#/h/students', __('Ученики'), cur) + nvl('#/h/stats', __('Ошибки по вопросам'), cur);
    nav += nvl('#/h/profile', __('Профиль'), cur);
    var role = { student: __('Ученик'), parent: __('Родитель'), teacher: __('Учитель'), admin: __('Администратор') }[ME.role];
    var back = location.hash.replace(/\/$/, '') !== '#/h' ? '<button type="button" class="backbtn" data-act="back" aria-label="' + __('Назад') + '">' + BACK_IC + '<span>' + __('Назад') + '</span></button>' : '';
    var meTop = '<a class="mb-me" href="#/h/profile" title="' + __('Профиль') + '">' + AVATARS.img(ME, 34) + '<span class="who"><b>' + esc(shortNm(ME)) + '</b><span>' + role + '</span></span></a>';
    var mbar = '<header class="mbar">' + back + subjBtnTop(C.histMark(32), __('История')) + meTop + langTopHist() +
      '<button type="button" class="mb-menu" data-act="menu" aria-label="' + __('Меню') + '" aria-expanded="false">' + MENU_IC + '</button></header>';
    return '<div class="shell topnav">' + mbar + '<div class="scrim" data-act="menuClose"></div><aside class="side" id="sidenav"><div class="side-top">' + subjBtn(C.histMark(40), __('История')) +
      '<button type="button" class="side-x" data-act="menuClose" aria-label="' + __('Закрыть') + '">×</button></div>' +
      '<nav class="nav">' + nav + '</nav>' +
      '<div class="side-foot">' + '<a class="me" href="#/h/profile" title="' + __('Профиль') + '">' + AVATARS.img(ME, 40) + '<span class="who"><b>' + esc(shortNm(ME)) + '</b><span>' + role + '</span></span></a>' + langTopHist() + '</div></aside>' +
      '<main class="main">' + (back ? '<div class="backrow">' + back + '</div>' : '') + (banner || '') + main + '</main></div>';
  }
  /* прогресс по истории: что прочитано и лучший результат теста по каждой теме */
  function hprog(uid) {
    var read = D.reads.filter(function (r) { return r.user_id === uid && isHT(r.topic_id) && r.read_at; }).map(function (r) { return r.topic_id; });
    var best = {}, att = {};
    D.results.filter(function (r) { return r.user_id === uid && isHT(r.topic_id); }).forEach(function (r) {
      att[r.topic_id] = (att[r.topic_id] || 0) + 1;
      if (!best[r.topic_id] || pct(r.score, r.total) > pct(best[r.topic_id].score, best[r.topic_id].total)) best[r.topic_id] = r;
    });
    return { read: read, best: best, att: att };
  }
  function firstOpen(items) { for (var i = 0; i < items.length; i++) if (items[i].kind === 'open') return items[i].n; return 0; }
  function openMax(items) { return items.filter(function (it) { return it.kind === 'open'; }).reduce(function (s, it) { return s + it.points; }, 0); }
  function hBankInfo(tid) {
    var b = window.BANKS && BANKS[tid]; if (!b) return null;
    var per = b.per || 10, op = TS.OPEN_POINTS || [3, 3, 4, 5, 5], open = op.reduce(function (s, x) { return s + x; }, 0);
    return { n: per * 3 + 5, per: per, op: op, max: per * 6 + open };
  }
  function histRules(tid, mins) {
    var b = hBankInfo(tid), f = b.per * 3 + 1;
    return '<li>' + __('В тесте') + ' <b>' + b.n + ' ' + __('вопросов') + '</b>: ' + b.per + ' ' + __('лёгких (по 1 баллу)') + ', ' + b.per + ' ' + __('средних (по 2 балла)') + ', ' + b.per + ' ' + __('сложных (по 3 балла) и 5 вопросов с открытым ответом.') + '</li>' +
      '<li>' + __('Открытые вопросы') + ' (' + f + '–' + b.n + ') ' + __('стоят') + ' ' + b.op.join(', ') + ' ' + __('баллов. В них несколько пунктов: полный балл за все верные пункты, за часть пунктов часть балла.') + '</li>' +
      '<li>' + __('Всего за тест') + ' <b>' + b.max + ' ' + __('баллов') + '</b>.</li>' +
      '<li>' + __('На весь тест даётся') + ' <b>' + mins + ' ' + __('минут') + '</b>. ' + __('Таймер идёт сверху и не останавливается, даже если вы закроете страницу.') + '</li>' +
      '<li>' + __('Вопросы идут по одному. Кнопками «Назад» и «Дальше» можно вернуться к любому вопросу и изменить ответ до завершения.') + '</li>' +
      '<li>' + __('Когда время закончится, тест завершится сам и засчитается то, что вы успели ответить.') + '</li>' +
      '<li>' + __('В открытых вопросах пишите коротко: год, имя, город или термин. Регистр и кавычки не важны.') + '</li>' +
      '<li>' + __('После завершения вы увидите результат и разбор: где верно, где ошибка, правильный ответ и объяснение.') + '</li></ul>';
  }
  /* ---------- наблюдение за учениками по истории (учитель и администратор), как в химии ---------- */
  var hmon = { g: '', q: '', sort: 'name', tid: 0 };
  function hReady(g) { return hTopics(g).filter(function (t) { return TS.hasBank(hTid(g, t.n)) || t.steps.length; }); }
  function hAllTopics() { var a = []; H.grades.forEach(function (g) { hTopics(g).forEach(function (t) { a.push({ g: g, t: t, tid: hTid(g, t.n) }); }); }); return a; }
  function hGroupSel(id, cur, allLabel) {
    var gs = D.groups.filter(function (g) { return studentsOnly().some(function (s) { return s.group_id === g.id; }); });
    return '<select id="' + id + '" aria-label="' + __('Группа') + '"><option value="">' + allLabel + '</option>' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === cur ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>';
  }
  function hStudents() {
    var q = hmon.q.trim().toLowerCase();
    var l = studentsOnly().filter(function (s) { return (!hmon.g || s.group_id === hmon.g) && (!q || (nm(s) + ' ' + s.email).toLowerCase().indexOf(q) >= 0); });
    var key = function (s) { var p = hprog(s.id); return hmon.sort === 'seen' ? (s.last_seen || '') : hmon.sort === 'read' ? -p.read.length : nm(s).toLowerCase(); };
    return l.sort(function (a, b) { var x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
  }
  function hStRow(s) {
    var p = hprog(s.id), ag = C.ago(s.last_seen), all = hAllTopics().length;
    var res = D.results.filter(function (r) { return r.user_id === s.id && isHT(r.topic_id); }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }), l = res[0];
    var ks = Object.keys(p.best), avg = ks.length ? ks.reduce(function (t, k) { return t + p.best[k].score / p.best[k].total * 100; }, 0) / ks.length : null;
    var acc = s.history_access ? '' : ' <span class="chip warn">' + __('нет доступа к истории') + '</span>';
    return '<tr><td class="nm"><b>' + esc(nm(s)) + '</b><span>' + esc(s.email) + '</span>' + acc + '</td><td>' + (s.group_id ? esc(gName(s.group_id)) : '<span class="chip warn">' + __('без группы') + '</span>') + '</td>' +
      '<td class="mono">' + p.read.length + __(' из ') + all + '</td><td>' + (l ? 'T' + tNum(l.topic_id) + ' · ' + pctChip(l.score, l.total) : __('нет')) + '</td><td>' + (avg == null ? '—' : pcChip(avg)) + '</td>' +
      '<td class="' + (ag.stale ? 'stale' : '') + '">' + onChip(s) + ' ' + ag.text + '</td><td><a class="btn sm ghost" href="#/h/student/' + s.id + '">' + __('Открыть') + '</a></td></tr>';
  }
  function hStBody() { var l = hStudents(); return l.length ? l.map(hStRow).join('') : '<tr><td colspan="7" class="muted">' + __('Никого не найдено.') + '</td></tr>'; }
  function pageHistStudents() {
    var h = '<span class="label">' + __('История · наблюдение') + '</span><h1>' + __('Ученики') + '</h1><p class="muted" style="margin:8px 0 16px">' + __('Чтение тем и тесты по истории у учеников ваших групп. Открывать раздел могут только те, кому выдан доступ к истории.') + '</p>' +
      '<div class="card"><div class="toolbar"><input id="hfq" type="search" placeholder="' + __('Поиск по имени или почте') + '" value="' + esc(hmon.q) + '">' + hGroupSel('hfg', hmon.g, __('Все группы')) +
      '<select id="hfs"><option value="name">' + __('По имени') + '</option><option value="seen"' + (hmon.sort === 'seen' ? ' selected' : '') + '>' + __('Давно не заходили') + '</option><option value="read"' + (hmon.sort === 'read' ? ' selected' : '') + '>' + __('Больше прочитано') + '</option></select></div>' +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>' + __('Ученик') + '</th><th>' + __('Группа') + '</th><th>' + __('Прочитано тем') + '</th><th>' + __('Последний тест') + '</th><th>' + __('Средний результат') + '</th><th>' + __('Заходил') + '</th><th></th></tr></thead><tbody id="hstb">' + hStBody() + '</tbody></table></div></div>';
    paint(histShell('#/h/students', h));
  }
  function pageHistStudent(sid) {
    var s = pById(sid); if (!s || s.role !== 'student') return go('#/h/students');
    var p = hprog(sid), reads = D.reads.filter(function (r) { return r.user_id === sid && isHT(r.topic_id); });
    var res = D.results.filter(function (r) { return r.user_id === sid && isHT(r.topic_id); }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    var banner = '<div class="banner"><span>' + __('Активность ученика по истории: ') + esc(nm(s)) + '. ' + __('Только чтение.') + '</span><a class="btn sm" href="#/h/students">' + __('Закрыть') + '</a></div>';
    var h = '<div class="card"><h3>' + __('Активность: ') + esc(nm(s)) + '</h3><p class="muted small" style="margin:4px 0 12px">' + esc(s.email) + (s.group_id ? ' · ' + __('группа ') + esc(gName(s.group_id)) : '') + __(' · последний вход: ') + C.ago(s.last_seen).text + (s.history_access ? '' : ' · <span class="chip warn">' + __('нет доступа к истории') + '</span>') + '</p>' +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>' + __('Тема') + '</th><th>' + __('Открыл') + '</th><th>' + __('Прочитал') + '</th><th>' + __('Лучший тест') + '</th><th>' + __('Попыток') + '</th></tr></thead><tbody>' +
      hAllTopics().map(function (x) {
        var r = reads.filter(function (y) { return y.topic_id === x.tid; })[0], b = p.best[x.tid];
        return '<tr><td>' + x.g + __(' кл.') + ' · ' + x.t.n + '. ' + esc(x.t.title) + '</td><td>' + (r && r.opened_at ? C.fmtDate(r.opened_at) : '—') + '</td><td>' + (r && r.read_at ? C.fmtDate(r.read_at) : '—') + '</td><td>' + (b ? pctChip(b.score, b.total) + ' <span class="muted small">' + b.score + __(' из ') + b.total + '</span>' : '—') + '</td><td>' + (p.att[x.tid] || 0) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    h += res.length ? '<h3 style="margin-top:18px">' + __('Тесты: подробный разбор') + '</h3><div style="margin-top:8px">' + attemptRows(res, true) + '</div>' : '<p class="muted" style="margin:16px 0 0">' + __('Тестов по истории пока нет.') + '</p>';
    paint(histShell('#/h/students', h + '</div>', 0, banner));
  }
  /* ошибки по вопросам: по всем попыткам учеников выбранной группы и темы */
  function hQStats(tid, gid) {
    var studs = studentsOnly().filter(function (s) { return !gid || s.group_id === gid; }).map(function (s) { return s.id; });
    var at = D.results.filter(function (r) { return r.topic_id === tid && studs.indexOf(r.user_id) >= 0; });
    var q = {}, people = {}, sum = 0;
    at.forEach(function (r) {
      people[r.user_id] = 1; sum += r.total ? r.score / r.total * 100 : 0;
      var d = r.detail; if (!d || !d.items) return;
      var items = TS.localize(d.items), g = TS.grade(items, d.answers || {}, d.overrides || {});
      items.forEach(function (it, i) {
        var row = g.rows[i], k = it.id || ('n' + it.n), x = q[k] || (q[k] = { it: it, seen: 0, ok: 0, bad: 0, skip: 0, part: 0 });
        x.seen++; if (!row.answered) x.skip++; else if (row.ok) x.ok++; else if (it.kind === 'open' && (row.right || row.got) > 0) x.part++; else x.bad++;
      });
    });
    var list = Object.keys(q).map(function (k) { var x = q[k]; x.ans = x.seen - x.skip; x.err = x.ans ? (x.bad + x.part * 0.5) / x.ans * 100 : 0; return x; });
    list.sort(function (a, b) { return b.err - a.err || b.bad - a.bad; });
    return { attempts: at.length, people: Object.keys(people).length, avg: at.length ? sum / at.length : null, list: list };
  }
  function qShort(s) { var t = String(s || '').replace(/<[^>]+>/g, ''); return t.length > 160 ? t.slice(0, 157) + '…' : t; }
  function pageHistStats() {
    var tops = hAllTopics(), tid = hmon.tid && tops.some(function (x) { return x.tid === hmon.tid; }) ? hmon.tid : 0;
    var h = '<span class="label">' + __('История · наблюдение') + '</span><h1>' + __('Ошибки по вопросам') + '</h1><p class="muted" style="margin:8px 0 16px">' + __('По всем попыткам учеников: в каких вопросах чаще ошибаются. Выберите группу и тему.') + '</p>' +
      '<div class="card"><div class="toolbar">' + hGroupSel('hsg', hmon.g, __('Все группы')) + '<select id="hst" style="max-width:100%;min-width:0;flex:1 1 220px" aria-label="' + __('Тема') + '"><option value="0">' + __('Все темы') + '</option>' + tops.map(function (x) { return '<option value="' + x.tid + '"' + (x.tid === tid ? ' selected' : '') + '>' + x.g + __(' кл.') + ' · ' + x.t.n + '. ' + esc(x.t.title) + '</option>'; }).join('') + '</select></div>';
    if (!tid) {
      h += '<div class="tblwrap"><table class="tbl"><thead><tr><th>' + __('Тема') + '</th><th>' + __('Учеников') + '</th><th>' + __('Попыток') + '</th><th>' + __('Средний результат') + '</th><th></th></tr></thead><tbody>' +
        tops.map(function (x) {
          var st = hQStats(x.tid, hmon.g);
          return '<tr><td>' + x.t.n + '. ' + esc(x.t.title) + '</td><td class="mono">' + st.people + '</td><td class="mono">' + st.attempts + '</td><td>' + (st.avg == null ? '—' : pcChip(st.avg)) + '</td><td>' + (st.attempts ? '<button class="btn sm ghost" data-act="hStatTopic" data-id="' + x.tid + '">' + __('Вопросы') + '</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    } else {
      var st = hQStats(tid, hmon.g);
      h += '<div class="stats" style="margin:4px 0 14px"><div class="stat"><div class="n">' + st.people + '</div><div class="t">' + __('учеников') + '</div></div><div class="stat"><div class="n">' + st.attempts + '</div><div class="t">' + __('попыток') + '</div></div><div class="stat"><div class="n">' + (st.avg == null ? '—' : TS.fmtPct(st.avg)) + '</div><div class="t">' + __('средний результат') + '</div></div></div>';
      if (!st.list.length) h += '<p class="muted" style="margin:0">' + __('По этой теме пока нет попыток с подробным разбором.') + '</p>';
      else h += '<div class="tblwrap"><table class="tbl hqs"><thead><tr><th>' + __('Вопрос') + '</th><th>' + __('Ответили') + '</th><th>' + __('Верно') + '</th><th>' + __('Ошибки') + '</th><th>' + __('Без ответа') + '</th><th>' + __('Доля ошибок') + '</th></tr></thead><tbody>' +
        st.list.map(function (x) {
          var it = x.it, right = it.kind === 'closed' ? (it.opts || [])[it.right] : (it.parts || []).map(function (p) { return p.accept && __(p.accept[0]); }).join('; ');
          return '<tr><td><div class="muted small">' + (it.kind === 'open' ? __('открытый') : [__('лёгкий'), __('средний'), __('сложный')][(it.level || it.points || 1) - 1]) + '</div>' + esc(qShort(it.text)) + (right ? '<div class="small" style="margin-top:4px">' + __('Верный ответ: ') + '<b>' + esc(qShort(right)) + '</b></div>' : '') + '</td>' +
            '<td class="mono">' + x.ans + '</td><td class="mono">' + x.ok + '</td><td class="mono">' + x.bad + (x.part ? ' <span class="muted small">+' + x.part + ' ' + __('частично') + '</span>' : '') + '</td><td class="mono">' + x.skip + '</td><td>' + (x.ans ? '<span class="chip pc-' + TS.band(100 - x.err) + '">' + TS.fmtPct(x.err) + '</span>' : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      h += '</div>';
    }
    paint(histShell('#/h/stats', h));
  }
  function pageHistGrades() {
    var h = '<span class="label">' + (isStaff() ? __('Панель организатора') : __('История')) + '</span><h1>' + __('Выберите класс') + '</h1><div class="hgrid">' + H.grades.map(function (g) {
      var n = (H.ready && H.ready[g]) || hTopics(g).length;
      return '<a class="hgrade" href="#/h/' + g + '"><b>' + g + '</b><span class="k">' + __('класс') + '</span><span class="n">' + (n ? __('Тем:') + ' ' + n : __('Темы пока не добавлены')) + '</span></a>';
    }).join('') + '</div>';
    paint(histShell('#/h', h));
  }
  function hHead(g, title) { return '<div class="hhead"><span class="label">' + __('История') + '</span><a class="gradechip" href="#/h" title="' + __('Классы') + '">' + g + ' ' + __('класс') + CHEV + '</a></div><h1>' + title + '</h1>'; }
  function hEmpty() { return '<div class="card flat" style="border-style:dashed;margin-top:22px">' + __('Для этого класса темы пока не добавлены. Они появятся, когда загрузим учебник.') + '</div>'; }
  function hChips(pr, tid) {
    var b = pr.best[tid], st = ME.role === 'student';
    return (st ? (pr.read.indexOf(tid) >= 0 ? '<span class="chip ok">' + __('прочитано') + '</span>' : '<span class="chip">' + __('не прочитано') + '</span>') : '') +
      (b ? '<span class="chip pc-' + TS.band(pct(b.score, b.total)) + '">' + __('тест') + ' ' + TS.fmtPct(pct(b.score, b.total)) + '</span>' : (TS.hasBank(tid) ? '<span class="chip">' + __('тест не пройден') + '</span>' : '<span class="chip">' + __('теста нет') + '</span>'));
  }
  /* Список тем — как у химии */
  function pageHistTopics(g) {
    var ts = hTopics(g), tot = hTotal(g), h = hHead(g, __('Список тем')), pr = hprog(ME.id);
    if (!ts.length) return paint(histShell('#/h/' + g, h + hEmpty(), g));
    h += '<p class="muted" style="max-width:640px;margin:10px 0 24px">' + __('Темы и тексты берём из учебника') + ' «' + esc(__(H.book[g] || '')) + '». ' + __('Готово тем:') + ' ' + ts.length + ' / ' + tot + '.</p>';
    h += '<div class="tgrid">' + ts.map(function (t) {
      return '<a class="tcard" href="#/h/' + g + '/t/' + t.n + '"><span class="num">' + __('ТЕМА') + ' ' + t.n + '</span><h3>' + esc(__(t.title)) + '</h3><p>' + esc(__(t.subtitle)) + '</p><div class="chips">' + hChips(pr, hTid(g, t.n)) + '</div></a>';
    }).join('') + '</div>';
    if (tot > ts.length) h += '<div class="card flat" style="border-style:dashed;margin-bottom:20px">' + __('Темы') + ' ' + (ts.length + 1) + '–' + tot + ' ' + __('появятся здесь по мере готовности.') + '</div>';
    paint(histShell('#/h/' + g, h, g));
  }
  /* Тесты — как у химии */
  function pageHistTests(g) {
    var ts = hTopics(g), pr = hprog(ME.id), h = hHead(g, __('Тесты'));
    if (!ts.length) return paint(histShell('#/h/' + g + '/tests', h + hEmpty(), g));
    var any = ts.filter(function (t) { return TS.hasBank(hTid(g, t.n)); })[0], info = any ? hBankInfo(hTid(g, any.n)) : null;
    h += '<p class="muted" style="margin:10px 0 24px">' + (info ? __('По одному тесту на каждую тему:') + ' ' + info.n + ' ' + __('вопросов') + ', ' + HMIN + ' ' + __('минут') + '. ' + __('Результат и подробный разбор сохраняются в вашем кабинете.') : __('Тесты по темам появятся позже.')) + '</p>';
    h += '<div class="tgrid">' + ts.map(function (t) {
      var tid = hTid(g, t.n), ready = TS.hasBank(tid), going = !!loadRun(tid), b = pr.best[tid], lock = READ_GATE && ME.role === 'student' && pr.read.indexOf(tid) < 0, bi = hBankInfo(tid);
      if (lock && ready) return '<a class="tcard" href="#/h/' + g + '/t/' + t.n + '" data-act="needRead" data-id="' + tid + '" style="opacity:.8"><span class="num">' + __('ТЕСТ') + ' ' + t.n + '</span><h3>' + esc(__(t.title)) + '</h3><p>' + __('Тест откроется после чтения темы.') + '</p><span class="chip warn">' + __('Закрыто: сначала прочитайте тему') + ' ' + t.n + '</span></a>';
      return '<a class="tcard" href="#/h/' + g + '/t/' + t.n + '/test"><span class="num">' + __('ТЕСТ') + ' ' + t.n + '</span><h3>' + esc(__(t.title)) + '</h3><p>' + (ready ? bi.n + ' ' + __('вопросов') + ' · ' + HMIN + ' ' + __('мин') : __('Банк вопросов готовится')) + '</p><div class="chips">' +
        (going ? '<span class="chip warn">' + __('тест начат') + '</span>' : '') + (b ? '<span class="chip pc-' + TS.band(pct(b.score, b.total)) + '">' + TS.fmtPct(pct(b.score, b.total)) + '</span><span class="chip">' + __('попыток:') + ' ' + pr.att[tid] + '</span>' : (ready ? '<span class="chip">' + __('ещё не проходили') + '</span>' : '')) + '</div></a>';
    }).join('') + '</div>';
    paint(histShell('#/h/' + g + '/tests', h, g));
  }
  var HSECS = [['defs', __('Определения')], ['expl', __('Объяснение')], ['maps', __('Карты')], ['img', __('Изображения')], ['sum', __('Вывод')], ['more', __('Дополнительно')]];
  function hTabs(g, n, cur) { var b = '#/h/' + g + '/t/' + n; return '<div class="tabs"><a class="' + (cur === 'read' ? 'on' : '') + '" href="' + b + '">' + __('Конспект') + '</a><a class="' + (cur === 'test' ? 'on' : '') + '" href="' + b + '/test">' + __('Тест') + '</a></div>'; }
  function hFig(f) { return '<figure class="bf' + (f.map ? ' hmapfig' : '') + '">' + f.s + '<figcaption>' + esc(__(f.cap)) + (f.map ? ' <span class="hzoom">' + __('Нажмите, чтобы увеличить') + '</span>' : '') + '</figcaption></figure>'; }
  function hTopHead(g, t, cur) {
    return '<a class="crumb link" href="#/h/' + g + '">' + __('← Все темы') + '</a><span class="label">' + __('Тема') + ' ' + t.n + ' · ' + g + ' ' + __('класс') + '</span><h1>' + esc(__(t.title)) + '</h1><p class="muted" style="margin-top:8px">' + esc(__(t.subtitle)) + '</p>' + hTabs(g, t.n, cur);
  }
  /* два контрольных вопроса для отметки «прочитано» — из лёгких вопросов теста */
  function hCtlTopic(tid) {
    var b = window.BANKS && BANKS[tid], qs = b ? b.closed.filter(function (q) { return q.level === 1; }) : [];
    return { test: qs.map(function (q) { var base = [q.correct].concat(q.wrong.slice(0, 3)), ord = base.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }); return { q: esc(q.variants[0]), o: ord.map(function (i) { return esc(base[i]); }), a: ord.indexOf(0), e: esc(q.explain || '') }; }) };
  }
  /* Страница темы — та же разметка, что у химии (pageTopic) */
  function pageHistTopic(g, n) {
    var t = hTopic(g, n); if (!t) return go('#/h/' + g);
    var tid = hTid(g, n), own = ME.role === 'student', isRead = wasRead(ME.id, tid);
    var KIND = { note: __('Для информации'), know: __('Знаете ли вы?'), think: __('Обдумайте') };
    var secs = HSECS.filter(function (s) { return !((s[0] === 'maps' && !(t.maps || []).length) || (s[0] === 'img' && !(t.figures || []).length) || (s[0] === 'more' && !(t.extra || []).length)); }), no = 0;
    var h = hTopHead(g, t, 'read') + '<div class="secnav">' + secs.map(function (s) { return '<button data-act="scroll" data-id="s-' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>'
    if (t.steps.some(function (s) { return (s.figs || []).length; })) h += '<div class="row" style="margin:0 0 10px"><button type="button" class="btn ghost sm" id="allfig">' + __(figsOpen() ? 'Скрыть все рисунки' : 'Показать все рисунки') + '</button></div>';
    h += '<section class="sec" id="s-defs"><span class="label">' + (++no) + '</span><h2>' + __('Определения') + '</h2><div class="defs">' + t.defs.map(function (d) { return '<div class="def"><span class="dk">' + __('Разберём') + '</span><b>' + __(d.t) + '</b><p>' + __(d.d) + '</p>' + (d.figs || []).map(hFig).join('') + '</div>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="s-expl"><span class="label">' + (++no) + '</span><h2>' + __('Объяснение') + '</h2><p class="muted small" style="margin:-4px 0 18px">' + __('Текст учебника по абзацам (местами сокращён), к каждому — карта, схема или иллюстрация.') + ' ' + esc(__(t.pages)) + '</p>' + t.steps.map(function (s, i) {
      var kind = s.note ? 'note' : s.know ? 'know' : s.think ? 'think' : '';
      return '<div class="step"><span class="no">' + (i + 1) + '</span><div>' + (kind ? '<span class="chip brand hkind">' + KIND[kind] + '</span>' : '') + '<h3>' + __(s.h) + '</h3><p>' + __(s.p) + '</p>' + (s.note2 ? '<p class="hnote">' + __(s.note2) + '</p>' : '') + '</div><div class="stepfigs">' + (s.figs || []).map(function (f) { return figWrap(hFig(f)); }).join('') + '</div></div>';
    }).join('') + '</section>';
    if ((t.maps || []).length) h += '<section class="sec" id="s-maps"><span class="label">' + (++no) + '</span><h2>' + __('Карты') + '</h2>' + t.maps.map(function (m) { return hFig({ s: m.s, cap: m.cap, map: 1 }); }).join('') + '</section>';
    if ((t.figures || []).length) h += '<section class="sec" id="s-img"><span class="label">' + (++no) + '</span><h2>' + __('Изображения') + '</h2><div class="hphotos">' + t.figures.map(function (f) { return '<figure class="bf">' + f.html + '<figcaption>' + esc(__(f.cap)) + '</figcaption></figure>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="s-sum"><span class="label">' + (++no) + '</span><div class="summary"><h2>' + __('Вывод') + '</h2><ul>' + t.summary.map(function (x) { return '<li>' + __(x) + '</li>'; }).join('') + '</ul></div></section>';
    if ((t.extra || []).length) h += '<section class="sec" id="s-more"><span class="label">' + (++no) + '</span><h2>' + __('Дополнительно') + '</h2>' + t.extra.map(function (x) { var tag = x.ol ? 'ol' : 'ul'; return '<details class="extra"><summary>' + __(x.h) + '</summary><' + tag + ' class="plain">' + x.list.map(function (q) { return '<li>' + __(q) + '</li>'; }).join('') + '</' + tag + '></details>'; }).join('') + '</section>';
    var ctl = READ_GATE && own && !isRead ? hCtlTopic(tid) : null, gate = !!(ctl && ctl.test.length >= 2);
    if (gate) {
      rd = { id: tid, t: ctl, scrolled: false, secs: parseInt(sessionStorageGet('cheminy_rt_' + ME.id + '_' + tid) || '0', 10), ok: {}, qs: pickQs(ctl) };
      h += '<section class="sec" id="s-ctl"><span class="label">' + __('Контроль') + '</span><h2>' + __('Два быстрых вопроса по теме') + '</h2><p class="muted small" style="margin:0 0 10px">' + __('Ответьте верно на оба вопроса, это покажет, что вы прочитали тему.') + '</p>' + rd.qs.map(function (qi, k) {
        var q = ctl.test[qi]; return '<div class="card" style="margin-bottom:10px"><b>' + q.q + '</b><div class="ctlopts" style="margin-top:8px">' + q.o.map(function (o, j) { return '<label class="check" style="margin:4px 0"><input type="radio" name="ctl' + k + '" data-ctl="' + k + '" data-j="' + j + '"> <span>' + o + '</span></label>'; }).join('') + '</div><div class="small" id="ctlmsg' + k + '" style="margin-top:6px"></div></div>';
      }).join('') + '</section>';
    } else rd = null;
    h += (READ_GATE ? '<div class="done-bar"><div>' + (own ? (isRead ? '<span class="chip ok">' + __('Тема отмечена как прочитанная') + '</span>' : '<b>' + __('Дочитали до конца?') + '</b><div class="muted small" id="readchk"></div>') : '<span class="muted">' + __('Просмотр материала (отметки чтения ведутся только у учеников).') + '</span>') +
      '</div><div class="row" style="flex:0 0 auto;flex-wrap:nowrap">' + (own && !isRead ? '<button class="btn" id="readbtn" data-act="markRead" data-id="' + tid + '"' + (gate ? ' disabled' : '') + '>' + __('Отметить прочитанной') + '</button>' : '') +
      '<a class="btn' + (own && !isRead ? ' ghost' : '') + '" href="#/h/' + g + '/t/' + n + (own && !isRead ? '' : '/test') + '"' + (own && !isRead ? ' data-act="needRead" data-id="' + tid + '"' : '') + '>' + __('Пройти тест') + '</a></div></div>' : readBar('#/h/' + g + '/t/' + n + '/test'));
    h += '<p class="foot-note">' + __('Текст темы по учебнику') + ' «' + esc(__(H.book[g] || '')) + '», ' + esc(__(t.pages)) + '. ' + __('Карты и схемы показывают то же, что написано в тексте.') + '</p>';
    paint(histShell('#/h/' + g, h, g));
    figAllWire();
    if (gate) readStart();
    if (own) API.openTopic(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
  }
  /* Карта крупно: открывается по нажатию */
  /* Просмотр карты или рисунка на весь экран: увеличение двумя пальцами (или колёсиком мыши, кнопками + и −),
     перетаскивание одним пальцем, двойное касание — приблизить/вернуть. Сначала картинка целиком помещается в экран. */
  function zoomView(html) {
    var o = document.createElement('div'); o.className = 'hzv';
    o.innerHTML = '<div class="hzv-bar"><span class="hzv-hint">' + __('Увеличивайте двумя пальцами') + '</span><div class="hzv-btns">' +
      '<button type="button" data-z="-" aria-label="' + __('Уменьшить') + '">−</button><button type="button" data-z="+" aria-label="' + __('Увеличить') + '">+</button>' +
      '<button type="button" data-z="0" aria-label="' + __('Как было') + '">⤢</button><button type="button" class="hzv-x" data-z="x">' + __('Закрыть') + '</button></div></div>' +
      '<div class="hzv-stage"><div class="hzv-c">' + html + '</div></div>';
    document.body.appendChild(o); document.documentElement.classList.add('hzv-open');
    var st = o.querySelector('.hzv-stage'), c = o.querySelector('.hzv-c'), s = 1, x = 0, y = 0, W = 0, Hh = 0, cw = 0, ch = 0, MAX = 8;
    function fit() {
      W = st.clientWidth; Hh = st.clientHeight; c.style.width = W + 'px'; ch = c.offsetHeight; cw = W;
      if (ch > Hh && ch > 0) { cw = W * Hh / ch; c.style.width = cw + 'px'; ch = c.offsetHeight; }
      s = 1; x = (W - cw) / 2; y = (Hh - ch) / 2; apply();
    }
    function apply() {
      var w = cw * s, h = ch * s;
      x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
      y = h <= Hh ? (Hh - h) / 2 : Math.min(0, Math.max(Hh - h, y));
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
    }
    function zoomAt(ns, px, py) { ns = Math.max(1, Math.min(MAX, ns)); x = px - (px - x) * ns / s; y = py - (py - y) * ns / s; s = ns; apply(); }
    function anim(ns, px, py) { c.classList.add('hzv-anim'); zoomAt(ns, px, py); setTimeout(function () { c.classList.remove('hzv-anim'); }, 220); }
    var img = c.querySelector('img'); if (img && !img.complete) img.addEventListener('load', fit);
    fit();
    var pts = {}, last = null, tap = { t: 0, x: 0, y: 0 }, moved = 0;
    function rel(e) { var r = st.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function info() { var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]]; return b ? { n: 2, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : a ? { n: 1, x: a.x, y: a.y, d: 0 } : null; }
    st.addEventListener('pointerdown', function (e) { st.setPointerCapture(e.pointerId); pts[e.pointerId] = rel(e); last = info(); moved = 0; });
    st.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = rel(e); var now = info(); if (!now || !last) { last = now; return; }
      if (now.n === 2 && last.n === 2 && last.d > 0) { zoomAt(s * now.d / last.d, now.x, now.y); x += now.x - last.x; y += now.y - last.y; apply(); moved += 10; }
      else if (now.n === 1 && last.n === 1) { x += now.x - last.x; y += now.y - last.y; moved += Math.abs(now.x - last.x) + Math.abs(now.y - last.y); apply(); }
      last = now;
    });
    function up(e) {
      var p = pts[e.pointerId]; delete pts[e.pointerId]; last = info();
      if (!p || Object.keys(pts).length || moved > 12) return;
      var t = Date.now();
      if (t - tap.t < 320 && Math.abs(p.x - tap.x) < 30 && Math.abs(p.y - tap.y) < 30) { anim(s > 1.2 ? 1 : 2.5, p.x, p.y); tap.t = 0; }
      else tap = { t: t, x: p.x, y: p.y };
    }
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', function (e) { e.preventDefault(); var p = rel(e); zoomAt(s * Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
    function close() { o.remove(); document.documentElement.classList.remove('hzv-open'); window.removeEventListener('resize', fit); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === '+' || e.key === '=') anim(s * 1.5, W / 2, Hh / 2); else if (e.key === '-') anim(s / 1.5, W / 2, Hh / 2); }
    window.addEventListener('resize', fit); document.addEventListener('keydown', key);
    o.querySelector('.hzv-bar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return; var z = b.dataset.z;
      if (z === 'x') close(); else if (z === '+') anim(s * 1.6, W / 2, Hh / 2); else if (z === '-') anim(s / 1.6, W / 2, Hh / 2); else anim(1, W / 2, Hh / 2);
    });
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest('.hmapfig .hmap'); if (m) return zoomView(m.outerHTML);
    var p = e.target.closest('#app img.hphoto'); if (p) zoomView('<img class="hzv-img" src="' + p.getAttribute('src') + '" alt="' + esc(p.alt || '') + '">');
  });
  /* темы и тесты класса подгружаются при первом входе в класс */
  var hLoaded = {}, hLoading = {};
  function hLoad(g, cb) {
    var files = (H.files && H.files[g]) || [];
    if (hLoaded[g] || !files.length) { hLoaded[g] = true; return cb(); }
    if (hLoading[g]) return; hLoading[g] = true;
    paint(histShell('#/h/' + g, '<div class="card flat" style="margin-top:20px">' + __('Загружаем темы…') + '</div>', g));
    var left = files.length, done = function () { if (--left === 0) { hLoaded[g] = true; hLoading[g] = false; cb(); } };
    files.forEach(function (f) { var sc = document.createElement('script'); sc.src = 'js/history/' + f + (H.ver ? '?v=' + H.ver : ''); sc.async = false; sc.onload = done; sc.onerror = done; document.head.appendChild(sc); });
  }
  /* ================= Раздел C: неорганическая химия =================
     Страница раздела: таблица Менделеева (можно скрыть), 4 блока тем; нажатие на элемент листает к его темам.
     Тема: карточка элемента, разделы конспекта, все реакции (с тренажёром), вывод, контроль чтения. Тест: 30 карточек по 2 балла + 5 задач по 8 баллов. */
  var SX = {
    C: { k: 'C', base: 200, h: '#/c', g: function () { return window.INORG; }, lbl: function () { return __('Раздел C'); }, back: function () { return __('К разделу C'); }, title: function () { return __('Неорганическая химия'); }, text: function () { return __('Неметаллы, кислоты, металлы, осадки и газы — по учебникам 7–9 классов.'); } },
    B: { k: 'B', base: 300, h: '#/b', g: function () { return window.ORG; }, lbl: function () { return __('Раздел B'); }, back: function () { return __('К разделу B'); }, title: function () { return __('Органическая химия'); }, text: function () { return __('Углеводороды, кислородсодержащие и азотсодержащие соединения, полимеры — по учебнику 10 класса и Рудзитису.'); } }
  };
  var CS = SX.C, IG = { topics: [], blocks: [], content: {} };
  function useS(k) { CS = SX[k] || SX.C; IG = CS.g() || { topics: [], blocks: [], content: {} }; }
  useS('C');
  function inCS(tid) { return isCT(tid) && secOf(tid) === CS.k; }
  function cTopic(n) { return IG.topics.filter(function (t) { return t.n === n; })[0]; }
  function cById(tid) { useS(secOf(tid)); return cTopic(tid - CS.base); }
  function cReady(t) { return !!(t && IG.content[t.id]); }
  function ptOpen() { try { return localStorage.getItem('cheminy_pt_open') !== '0'; } catch (e) { return true; } }
  /* текст вопроса: часть после «||» — карточка с реакцией */
  function qHtml(s) { var p = String(s == null ? '' : s).split('||'); return esc(p[0]) + (p.length > 1 ? '<div class="rxq">' + p.slice(1).map(esc).join('<br>') + '</div>' : ''); }
  function cTopicsOf(sym) { return IG.topics.filter(function (t) { return t.els.indexOf(sym) >= 0; }); }
  function famName(f) { return PT.famNames()[f] || ''; }
  function ptCell(e, opt) {
    var has = cTopicsOf(e.sym).length, rd0 = cTopicsOf(e.sym).some(cReady);
    return '<button type="button" class="pte f-' + e.fam + (has ? ' has' : '') + (rd0 ? ' rdy' : '') + '" style="grid-row:' + (e.row > 7 ? e.row + 2 : e.row + 1) + ';grid-column:' + e.col + '" data-act="ptPick" data-s="' + e.sym + '"' + (opt && opt.stay ? ' data-stay="1"' : '') + ' title="' + esc(e.z + ' · ' + __(e.name)) + '"><i>' + e.z + '</i><b>' + e.sym + '</b><small>' + esc(__(e.name)) + '</small></button>';
  }
  function ptHtml() {
    var h = '<div class="ptscroll"><div class="ptgrid" role="group" aria-label="' + __('Периодическая таблица') + '">';
    for (var g = 1; g <= 18; g++) h += '<span class="ptg" style="grid-row:1;grid-column:' + g + '">' + g + '</span>';
    PT.list.forEach(function (e) { h += ptCell(e); });
    h += '<span class="pte ph" style="grid-row:7;grid-column:3">57–71</span><span class="pte ph" style="grid-row:8;grid-column:3">89–103</span><span class="ptgap" style="grid-row:9;grid-column:1/-1"></span>';
    h += '</div></div>';
    var fn = PT.famNames();
    h += '<div class="ptleg">' + Object.keys(fn).map(function (k) { return '<span class="lgi"><span class="pdot f-' + k + '"></span>' + fn[k] + '</span>'; }).join('') + '<span class="lgi"><span class="pdot rdyd"></span>' + __('тема уже готова') + '</span></div>';
    return h;
  }
  function elInfo(sym) {
    var e = PT.by[sym]; if (!e) return '';
    var ts = cTopicsOf(sym), fb = ts.length ? null : cTopic(PT.isNonmetal(sym) ? 1 : 34);
    return '<div class="elmini"><div class="eltile sm f-' + e.fam + '"><i>' + e.z + '</i><b>' + e.sym + '</b><span>' + esc(__(e.name)) + '</span><em>' + e.mass + '</em></div><div class="elmini-t">' +
      '<b>' + esc(__(e.name)) + '</b> · ' + famName(e.fam) + '<div class="muted small">' + __('Период') + ' ' + e.period + ', ' + __('группа') + ' ' + e.group + ' · ' + PT.cfgText(e.z) + '</div>' +
      '<div class="pchips" style="margin-top:8px">' + (ts.length ? ts.map(function (t) { return '<a class="pchip" href="' + tUrl(t.id) + '"><b>' + __('Тема') + ' ' + t.n + '</b> ' + t.title + (cReady(t) ? '' : ' · ' + __('готовится')) + '</a>'; }).join('') :
        '<span class="muted small">' + __('Отдельной темы по этому элементу нет. Общие свойства: ') + '</span><a class="pchip" href="' + tUrl(fb.id) + '"><b>' + __('Тема') + ' ' + fb.n + '</b> ' + fb.title + '</a>') + '</div></div></div>';
  }
  function cCard(t, pr) {
    var ready = cReady(t), rdn = pr.read.indexOf(t.id) >= 0, b = pr.best[t.id], bank = TS.hasBank(t.id);
    var inner = '<span class="num">' + __('ТЕМА') + ' ' + t.n + '</span><h3>' + t.title + '</h3><p>' + esc(t.src) + '</p><div class="chips">';
    if (!ready) return '<div class="tcard soon ctc" id="ct-' + t.n + '" aria-disabled="true">' + inner + '<span class="chip">' + __('готовится') + '</span></div></div>';
    var op = topicOpen(t.id);
    if (!op) inner += lockChip();
    else inner += (ME.role === 'student' ? (rdn ? '<span class="chip ok">' + __('прочитано') + '</span>' : '<span class="chip">' + __('не прочитано') + '</span>') : '<span class="chip brand">' + __('готово') + '</span>') +
      (b ? pctChip(b.score, b.total) : '') + (bank ? '<span class="chip">' + __('тест: 35 вопросов') + '</span>' : '');
    return '<a class="tcard ctc' + (op ? '' : ' locked') + '" id="ct-' + t.n + '" href="' + tUrl(t.id) + '">' + inner + '</div></a>';
  }
  function cProg(uid) {
    var read = D.reads.filter(function (r) { return r.user_id === uid && inCS(r.topic_id) && r.read_at; }).map(function (r) { return r.topic_id; }), best = {}, att = {};
    D.results.filter(function (r) { return r.user_id === uid && inCS(r.topic_id); }).forEach(function (r) { att[r.topic_id] = (att[r.topic_id] || 0) + 1; if (!best[r.topic_id] || pct(r.score, r.total) > pct(best[r.topic_id].score, best[r.topic_id].total)) best[r.topic_id] = r; });
    return { read: read, best: best, att: att };
  }
  function pageInorg() {
    var pr = cProg(ME.id), open = ptOpen(), ready = IG.topics.filter(cReady).length;
    try { sessionStorage.setItem(secKey(), CS.k); } catch (e) {}
    var h = '<a class="crumb link" href="#/sections">← ' + __('Все разделы') + '</a><span class="label">' + CS.lbl() + ' · ' + __('готово тем: ') + ready + __(' из ') + IG.topics.length + '</span><h1>' + CS.title() + '</h1>' +
      '<p class="muted" style="max-width:680px;margin:8px 0 16px">' + CS.text() + '</p>' +
      (hasSec(CS.k) ? '' : secLocked(CS.k) ? '<div class="notice info lockn">🛠 ' + __('Раздел временно закрыт на обновление. Ваши результаты сохранены — всё вернётся, когда раздел откроют.') + '</div>' : '<div class="notice info lockn">🔒 ' + __('Раздел закрыт — доступ откроет администратор.') + ' ' + (CS.k === 'C' ? __('Темы 1–4 открыты всем.') : __('Темы 1–3 открыты всем.')) + '</div>');
    if (CS.k === 'C') h += '<div class="ptbar"><button type="button" class="btn ghost sm" data-act="ptToggle" aria-expanded="' + open + '">' + (open ? __('Скрыть таблицу Менделеева') : __('Показать таблицу Менделеева')) + '</button>' +
      '<span class="muted small ptbar-h">' + __('Нажмите на элемент — откроются его темы') + '<span class="mobonly"> · ' + __('таблицу можно листать вбок') + '</span></span></div>' +
      '<div class="ptwrap" id="ptwrap"' + (open ? '' : ' hidden') + '>' + ptHtml() + '<div class="ptinfo" id="ptinfo" hidden></div></div>';
    h += '<div class="cblocks" id="cblocks">' + IG.blocks.map(function (b) {
      var n = IG.topics.filter(function (t) { return t.block === b.id; }).length;
      return '<button type="button" class="cbk cbk-' + b.id + '" data-act="scroll" data-id="blk-' + b.id + '"><span class="cbk-n">' + __('Блок') + ' ' + b.n + '</span><b>' + b.title + '</b><small>' + n + ' ' + C.plural(n, [__('тема'), __('темы'), __('тем')]) + '</small></button>';
    }).join('') + '</div>';
    IG.blocks.forEach(function (b) {
      var list = IG.topics.filter(function (t) { return t.block === b.id; });
      h += '<section class="cblk" id="blk-' + b.id + '"><h2 class="plan-ch"><span class="cbk-n">' + __('Блок') + ' ' + b.n + '</span> ' + b.title + '</h2><p class="muted small" style="margin:-6px 0 14px">' + b.text + '</p><div class="tgrid">' + list.map(function (t) { return cCard(t, pr); }).join('') + '</div></section>';
    });
    h += '<p class="foot-note">' + __('Тексты тем — черновики, химию ещё проверяет учитель.') + '</p><button type="button" class="ptup" id="ptup" data-act="ptUp" hidden>↑ ' + __('Таблица') + '</button>';
    paint(shell(CS.h, h));
    var up = document.getElementById('ptup');
    if (up) { var onS = function () { if (!/^#\/c\/?$/.test(location.hash)) return window.removeEventListener('scroll', onS); up.hidden = window.scrollY < 700; }; window.addEventListener('scroll', onS, { passive: true }); }
  }
  function pageInorgTests() {
    var pr = cProg(ME.id);
    var h = '<a class="crumb link" href="' + CS.h + '">← ' + CS.lbl() + '</a><span class="label">' + CS.title() + '</span><h1>' + __('Тесты') + '</h1><p class="muted" style="margin:10px 0 24px">' + __('30 карточек по 2 балла и 5 задач по 8 баллов — всего 100.') + '</p>';
    IG.blocks.forEach(function (b) {
      var list = IG.topics.filter(function (t) { return t.block === b.id && cReady(t); }); if (!list.length) return;
      h += '<h2 class="plan-ch">' + __('Блок') + ' ' + b.n + '. ' + b.title + '</h2><div class="tgrid">' + list.map(function (t) {
        var bb = pr.best[t.id], ready = TS.hasBank(t.id), lock = READ_GATE && ME.role === 'student' && pr.read.indexOf(t.id) < 0, going = !!loadRun(t.id);
        if (!topicOpen(t.id)) return '<a class="tcard locked" href="' + tUrl(t.id) + '"><span class="num">' + __('ТЕСТ') + ' ' + t.n + '</span><h3>' + t.title + '</h3><div class="chips">' + lockChip() + '</div></a>';
        if (lock) return '<a class="tcard" href="' + tUrl(t.id) + '" data-act="needRead" data-id="' + t.id + '" style="opacity:.8"><span class="num">' + __('ТЕСТ') + ' ' + t.n + '</span><h3>' + t.title + '</h3><p>' + __('Тест откроется после чтения темы.') + '</p></a>';
        return '<a class="tcard" href="' + tUrl(t.id, 'test') + '"><span class="num">' + __('ТЕСТ') + ' ' + t.n + '</span><h3>' + t.title + '</h3><p>' + (ready ? __('35 вопросов · ') + testMinutes(t.id) + __(' мин') : __('Банк вопросов готовится')) + '</p><div class="chips">' +
          (going ? '<span class="chip warn">' + __('тест начат') + '</span>' : '') + (bb ? pctChip(bb.score, bb.total) + '<span class="chip">' + __('попыток: ') + pr.att[t.id] + '</span>' : (ready ? '<span class="chip">' + __('ещё не проходили') + '</span>' : '')) + '</div></a>';
      }).join('') + '</div>';
    });
    paint(shell(CS.h + '/tests', h));
  }
  function pageInorgClosed(t) {
    var h = '<a class="crumb link" href="' + CS.h + '">← ' + CS.lbl() + '</a><span class="label">' + __('Тема') + ' ' + t.n + '</span><h1>' + t.title + '</h1>' +
      '<div class="card lockcard" style="margin-top:22px"><h3>🔒 ' + __('Доступ закрыт') + '</h3>' + LOCKNOTE() + '<p class="muted" style="margin:8px 0 14px">' + __('Раздел открывает администратор. Тема видна в списке, но конспект и тест пока закрыты.') + '</p><a class="btn" href="' + CS.h + '">' + CS.back() + '</a></div>';
    paint(shell(CS.h, h));
  }
  /* карточка элемента: клетка таблицы, строение атома, модель слоёв */
  function bohr(z) {
    var sh = PT.shells(z), R = 22 + sh.length * 16, W = R * 2 + 8, c = W / 2, s = '<svg class="bohr" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="' + __('Электронные слои') + '">';
    sh.forEach(function (n, i) {
      var r = 22 + (i + 1) * 16; s += '<circle class="b-o" cx="' + c + '" cy="' + c + '" r="' + r + '"/>';
      for (var k = 0; k < n; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / n; s += '<circle class="b-e" cx="' + (c + r * Math.cos(a)).toFixed(1) + '" cy="' + (c + r * Math.sin(a)).toFixed(1) + '" r="3.6"/>'; }
    });
    return s + '<circle class="b-n" cx="' + c + '" cy="' + c + '" r="18"/><text class="b-t" x="' + c + '" y="' + (c + 4.5) + '" text-anchor="middle">+' + z + '</text></svg>';
  }
  function elCard(sym, facts) {
    var e = PT.by[sym], nn = Math.round(e.massN) - e.z, sh = PT.shells(e.z);
    var rows = [[__('Порядковый номер (Z)'), e.z], [__('Относительная атомная масса'), e.mass], [__('Протоны (p⁺)'), e.z], [__('Нейтроны (n⁰)'), nn + (sym === 'H' ? ' ' + __('(у протия)') : ' ' + __('(у самого частого изотопа)'))], [__('Электроны (ē)'), e.z],
      [__('Период'), e.period + (e.period <= 3 ? ' ' + __('(малый)') : ' ' + __('(большой)'))], [__('Группа'), e.group], [__('Семейство'), e.block + '-' + __('элемент') + ' · ' + famName(e.fam)],
      [__('Электронная конфигурация'), PT.cfgText(e.z)], [__('Электронов по слоям'), sh.join(', ')], [__('Валентные электроны'), sh[sh.length - 1] + ' ' + __('на внешнем слое')]];
    if (e.en != null) rows.push([__('Электроотрицательность'), e.en.toFixed(2).replace('.', ',') + ' ' + __('(по Полингу)')]);
    return '<div class="elcard"><div class="elside"><div class="eltile f-' + e.fam + '"><i>' + e.z + '</i><b>' + e.sym + '</b><span>' + esc(__(e.name)) + '</span><em>' + e.mass + '</em></div>' + bohr(e.z) + '</div>' +
      '<dl class="elfacts">' + rows.concat(facts || []).map(function (r, i) { return '<div' + (i >= rows.length ? ' class="wide"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl></div>';
  }
  /* карточка вещества (H₂O, O₃, HCl…): крупная формула, модель молекулы, свойства */
  function molCard(m) {
    return '<div class="elcard molcard"><div class="elside"><div class="eltile moltile"><b' + (m.f.length > 6 ? ' class="mlong"' : '') + '>' + m.f + '</b><span>' + m.name + '</span><em>' + (/^[\d.,\s]+$/.test(m.mr) ? 'Mr = ' : '') + m.mr + '</em></div>' + (m.svg || '') + '</div>' +
      '<dl class="elfacts">' + m.rows.map(function (r) { return '<div' + (r[2] ? ' class="wide"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl></div>';
  }
  function rxHtml(c) {
    var n = 0;
    var body = c.rx.map(function (g) {
      return '<div class="rxg"><h3>' + g.h + '</h3><ol class="rxl">' + g.items.map(function (x) {
        n++; var m = /^(.*?)\s*(→|⇄)\s*(.*)$/.exec(x[0]), l = m ? m[1] : x[0], ar = m ? m[2] : '', r = m ? m[3] : '';
        return '<li class="rx" data-act="rxShow"><span class="rx-no">' + n + '.</span><span class="rx-eq"><span class="rx-l">' + l + '</span> <span class="rx-a">' + ar + '</span> <span class="rx-r">' + r + '</span></span>' +
          ((x[1] || x[2]) ? '<span class="rx-c">' + [x[1], x[2]].filter(Boolean).join(' · ') + '</span>' : '') + '</li>';
      }).join('') + '</ol></div>';
    }).join('');
    return { n: n, html: body };
  }
  function pageInorgTopic(n) {
    var t = cTopic(n); if (!t) return go(CS.h);
    if (!topicOpen(t.id)) return pageInorgClosed(t);
    var c = IG.content[t.id], tid = t.id, blk = IG.blocks.filter(function (b) { return b.id === t.block; })[0];
    var head = '<a class="crumb link" href="' + CS.h + '">← ' + CS.lbl() + '</a><span class="label">' + __('Тема') + ' ' + t.n + ' · ' + __('Блок') + ' ' + blk.n + '. ' + blk.title + '</span><h1>' + t.title + '</h1>';
    if (!c) { paint(shell(CS.h, head + '<div class="card" style="margin-top:20px"><h3>' + __('Тема готовится') + '</h3><p class="muted" style="margin:8px 0 14px">' + __('Источник: ') + esc(t.src) + '</p><a class="btn" href="' + CS.h + '">' + CS.back() + '</a></div>')); return; }
    var own = ME.role === 'student', isRead = wasRead(ME.id, tid), rx = rxHtml(c), no = 0;
    var nav = [['el', c.elNav || (c.card ? __('Элемент') : __('Элементы'))]].concat(c.secs.map(function (s) { return [s.id, s.h]; })).concat([['rx', __('Реакции') + ' (' + rx.n + ')'], ['sum', __('Вывод')]]);
    var h = head + '<p class="muted" style="margin-top:8px">' + c.subtitle + '</p><div class="chips" style="margin:10px 0 0"><span class="chip">' + __('Источник: ') + esc(t.src) + '</span><span class="chip brand">' + rx.n + ' ' + C.plural(rx.n, [__('реакция'), __('реакции'), __('реакций')]) + '</span></div>' + tabsHtml(tid, 'read') +
      '<div class="secnav">' + nav.map(function (s) { return '<button data-act="scroll" data-id="s-' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>';
    h += '<section class="sec" id="s-el"><span class="label">' + (++no) + '</span><h2>' + (c.elHead || (c.card ? __('Элемент') + ': ' + esc(__(PT.by[c.card].name)) : __('Неметаллы в таблице'))) + '</h2>';
    if (c.card) h += elCard(c.card, c.facts);
    if (c.mols) h += c.mols.map(molCard).join('');
    else if (c.tiles) h += '<div class="tiles">' + c.tiles.map(function (s) { var e = PT.by[s]; return '<button type="button" class="pte f-' + e.fam + '" data-act="ptPick" data-s="' + s + '" data-stay="1"><i>' + e.z + '</i><b>' + s + '</b><small>' + esc(__(e.name)) + '</small></button>'; }).join('') + '</div><p class="muted small" style="margin:10px 0 0">' + c.tilesCap + '</p><div class="ptinfo" id="ptinfo" hidden></div>';
    h += '</section>';
    c.secs.forEach(function (s) { h += '<section class="sec" id="s-' + s.id + '"><span class="label">' + (++no) + '</span><h2>' + s.h + '</h2><div class="cbody">' + s.html + '</div></section>'; });
    h += '<section class="sec" id="s-rx"><span class="label">' + (++no) + '</span><div class="rxhead"><h2>' + __('Реакции') + '</h2><button type="button" class="btn ghost sm" data-act="rxTrain" aria-pressed="false">' + __('Тренажёр: скрыть продукты') + '</button></div>' +
      '<p class="muted small" style="margin:-4px 0 12px">' + __('Все уравнения темы. В режиме тренажёра продукты скрыты — нажмите на строку, чтобы проверить себя.') + '</p><div class="rxwrap" id="rxwrap">' + rx.html + '</div></section>';
    h += '<section class="sec" id="s-sum"><span class="label">' + (++no) + '</span><div class="summary"><h2>' + __('Вывод') + '</h2><ul>' + c.summary.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></section>';
    var gate = READ_GATE && own && !isRead && (c.test || []).length >= 2;
    if (gate) {
      rd = { id: tid, t: { test: c.test }, scrolled: false, secs: parseInt(sessionStorageGet('cheminy_rt_' + ME.id + '_' + tid) || '0', 10), ok: {}, qs: pickQs({ test: c.test }) };
      h += '<section class="sec" id="s-ctl"><span class="label">' + __('Контроль') + '</span><h2>' + __('Два быстрых вопроса по теме') + '</h2><p class="muted small" style="margin:0 0 10px">' + __('Ответьте верно на оба вопроса, это покажет, что вы прочитали тему.') + '</p>' + rd.qs.map(function (qi, k) {
        var q = c.test[qi]; return '<div class="card" style="margin-bottom:10px"><b>' + q.q + '</b><div class="ctlopts" style="margin-top:8px">' + q.o.map(function (o, j) { return '<label class="check" style="margin:4px 0"><input type="radio" name="ctl' + k + '" data-ctl="' + k + '" data-j="' + j + '"> <span>' + o + '</span></label>'; }).join('') + '</div><div class="small" id="ctlmsg' + k + '" style="margin-top:6px"></div></div>';
      }).join('') + '</section>';
    } else rd = null;
    h += (READ_GATE ? '<div class="done-bar"><div>' + (own ? (isRead ? '<span class="chip ok">' + __('Тема отмечена как прочитанная') + '</span>' : '<b>' + __('Дочитали до конца?') + '</b><div class="muted small" id="readchk"></div>') : '<span class="muted">' + __('Просмотр материала (отметки чтения ведутся только у учеников).') + '</span>') +
      '</div><div class="row" style="flex:0 0 auto;flex-wrap:nowrap">' + (own && !isRead ? '<button class="btn" id="readbtn" data-act="markRead" data-id="' + tid + '"' + (gate ? ' disabled' : '') + '>' + __('Отметить прочитанной') + '</button>' : '') +
      '<a class="btn' + (own && !isRead ? ' ghost' : '') + '" href="' + tUrl(tid, own && !isRead ? '' : 'test') + '"' + (own && !isRead ? ' data-act="needRead" data-id="' + tid + '"' : '') + '>' + __('Пройти тест') + '</a></div></div>' : readBar(tUrl(tid, 'test')));
    h += '<p class="foot-note">' + __('Черновик темы по учебнику химии') + ' (' + esc(t.src) + '). ' + __('Химию ещё проверит учитель.') + '</p>';
    paint(shell(CS.h, h));
    if (gate) readStart();
    if (own) API.openTopic(tid).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
  }
  function inorgRules(tid, mins) {
    return '<li>' + __('В тесте <b>35 вопросов</b>: 30 карточек с выбором ответа (реакции, продукты, свойства) и 5 больших задач с открытым ответом.') + '</li>' +
      '<li>' + __('Каждая карточка — <b>2 балла</b> (всего 60). Каждая задача — <b>8 баллов</b> (всего 40). В задаче 4–5 пунктов: за все верные — полный балл, за часть — часть балла.') + '</li>' +
      '<li>' + __('Всего за тест <b>100 баллов</b>. Вопросы берутся из банка темы (100 вопросов), поэтому каждая попытка своя.') + '</li>' +
      '<li>' + __('На весь тест даётся <b>') + mins + __(' минут</b>. Таймер идёт сверху и не останавливается, даже если вы закроете страницу.') + '</li>' +
      '<li>' + __('В ответах на задачи формулы пишите латиницей, индексы обычными цифрами: H2SO4, Fe2O3. Числа — с запятой или точкой.') + '</li>' +
      '<li>' + __('Кнопками «Назад» и «Дальше» можно вернуться к любому вопросу и изменить ответ до завершения.') + '</li>' +
      '<li>' + __('После завершения вы увидите результат и разбор с верными ответами и объяснениями.') + '</li></ul>';
  }
  function routeInorg(parts) {
    if (!canStudy(ME)) return go('#/');
    useS(parts[0] === 'b' ? 'B' : 'C');
    if (!parts[1]) return pageInorg();
    if (parts[1] === 'tests') return pageInorgTests();
    if (parts[1] === 't') {
      var n = parseInt(parts[2], 10), t = cTopic(n); if (!t) return go(CS.h);
      if (parts[3] === 'run') return pageRun(t.id);
      if (parts[3] === 'test') return cReady(t) ? pageTestIntro(t.id) : go(tUrl(t.id));
      return pageInorgTopic(n);
    }
    return go(CS.h);
  }
  /* кнопка «Глубже»: материалы раздела E, привязанные к теме раздела A */
  function deeperCard(tid) {
    if (!window.ACAD) return '';
    var L = ACAD.items().filter(function (a) { var h = '#/topic/' + tid; return (a.topic && a.topic.href === h) || (a.also || []).indexOf(h) >= 0; }); if (!L.length) return '';
    var open = hasSec('E') || isStaff();
    return '<section class="deeper-e"><span class="dk">' + __('Раздел E · Глубже') + '</span><h3>' + __('Хотите понять, почему это так?') + '</h3>' + L.map(function (a) {
      return '<a href="#/e/' + (a.track ? 't/' : 'a/') + a.n + '"><b>' + __(a.title) + '</b><small>' + (open ? a.mins + ' ' + __('мин · разбор') : '🔒 ' + __('откроется вместе с разделом «Педагогическая химия»')) + '</small><span>→</span></a>';
    }).join('') + '</section>';
  }
  /* раздел E — академическая химия (js/acad) */
  function routeAcad(parts) {
    if (!window.ACAD) return go('#/sections');
    if (!(hasSec('E') || isStaff())) return pageSecSoon('E');
    var own = ME.role === 'student', n = parseInt(parts[2], 10), h = null;
    var ctx = {
      me: ME, toast: toast, fail: fail,
      reads: D.reads.filter(function (x) { return x.user_id === ME.id; }), results: D.results.filter(function (x) { return x.user_id === ME.id; }),
      save: function (tid, score, total, wrong) {
        if (!own) return toast(__('Результат сотрудника не сохраняется — так проверяют ученики.'));
        API.saveResult(tid, score, total, wrong).then(function () { return API.markRead(tid); }).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(fail);
      }
    };
    if (!parts[1]) h = ACAD.home(ctx);
    else if (parts[1] === 'b') h = ACAD.block(ctx, parts[2]);
    else if (parts[1] === 'a' || parts[1] === 't') h = ACAD.article(ctx, n);
    else if (parts[1] === 'c') h = ACAD.track(ctx, parts[2]);
    else if (parts[1] === 'myths') h = ACAD.myths(ctx);
    else if (parts[1] === 'terms') h = ACAD.terms(ctx);
    else if (parts[1] === 'lib') h = ACAD.library(ctx);
    else if (parts[1] === 'm' && ACAD.models) h = ACAD.models(ctx);
    else if (parts[1] === 'lab' && ACAD.lab) h = ACAD.lab(ctx);
    else if (parts[1] === 'x' && ACAD.problems) h = ACAD.problems(ctx);
    else if (parts[1] === 'w' && ACAD.week) h = ACAD.week(ctx);
    else if (parts[1] === 'q' && ACAD.qweek) h = ACAD.qweek(ctx, parts[2] == null ? null : parseInt(parts[2], 10));
    else if (parts[1] === 'au' && ACAD.authors) h = ACAD.authors(ctx, parts[2] || '', parts[3] || '');
    if (!h) return go('#/e');
    ACAD.rerender = function () { routeAcad(parts); };
    paint(shell('#/sections', I18N.html ? I18N.html(h) : h));
    ACAD.mount(ctx);
    var anc = (location.hash.split('#')[2] || ''); if (anc) setTimeout(function () { var el = document.getElementById(anc); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
    if (own && (parts[1] === 'a' || parts[1] === 't') && ACAD.byN[n]) API.openTopic(400 + n).then(function () { return API.loadAll(); }).then(function (d) { D = d; }).catch(function () {});
  }
  function routeHist(parts) {
    if (!canHist()) return go('#/');
    try { localStorage.setItem('cheminy_subj', 'hist'); } catch (e) {}
    if (parts[1] === 'profile') return pageProfile();
    if (isStaff() && (parts[1] === 'students' || parts[1] === 'student' || parts[1] === 'stats')) {
      var need = H.grades.filter(function (x) { return !hLoaded[x] && H.files && H.files[x]; })[0];
      if (need) return hLoad(need, route);
      return parts[1] === 'students' ? pageHistStudents() : parts[1] === 'stats' ? pageHistStats() : pageHistStudent(parts[2]);
    }
    if (parts[1] === 'result') { var rr = D.results.filter(function (x) { return x.id === parts[2]; })[0]; if (rr && isHT(rr.topic_id) && !hLoaded[hOf(rr.topic_id).g]) return hLoad(hOf(rr.topic_id).g, route); return pageResult(parts[2]); }
    var g = parseInt(parts[1], 10);
    if (g && H.grades.indexOf(g) >= 0 && !hLoaded[g]) return hLoad(g, route);
    if (!g || H.grades.indexOf(g) < 0) return pageHistGrades();
    if (parts[2] === 'tests') return pageHistTests(g);
    if (parts[2] === 't' || parts[2] === 'p') {
      var n = parseInt(parts[3], 10), tid = hTid(g, n); if (!hTopic(g, n)) return go('#/h/' + g);
      if (parts[4] === 'run') return pageRun(tid);
      return parts[4] === 'test' ? pageTestIntro(tid) : pageHistTopic(g, n);
    }
    return pageHistTopics(g);
  }
  function route() {
    quizGuard(); trackNav(); actNav();
    if (exRun && ME && !/^#\/exam\/[^/]+\/run/.test(location.hash)) { PROCTOR.note('navigate_away', location.hash.slice(0, 60)); location.hash = '#/exam/' + exRun.id + '/run'; return; }
    MUSIC.lock(RUNRE.test(location.hash) || /^#\/exam\/[^/]+\/run/.test(location.hash));
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), a = parts[0] || '';
    document.body.classList.toggle('pg-compact', /^(group|journal|messages)$/.test(a));
    if (recovery) return pageNewPass();
    if (!ME) {
      if (a === 'auth') return pageAuth(parts[1] === 'parent' ? 'parent' : 'student', parts[2] === 'register' ? 'register' : 'login');
      if (a === 'login') return go('#/auth/student');
      if (a === 'register') return go('#/auth/' + (parts[1] === 'parent' ? 'parent' : 'student') + '/register');
      if (a === 'forgot') return pageForgot();
      if (a === 'role') return pageRole();
      if (a === 'roles-check' && API.mode === 'demo') return pageDemo();
      return pageRole();
    }
    if (a === 'roles-check' && API.mode === 'demo') return pageDemo();
    if (ME.device_blocked) return pageDeviceBlocked();
    var r = ME.role;
    if (r === 'student' && !isApproved() && (!a || /^(group|messages|exams|exam|journal|calendar)$/.test(a))) { softRefresh(); return pageAwaitApproval(); }
    document.body.classList.toggle('subj-hist', a === 'h' && canHist());
    themeColor(a === 'h' && canHist());
    if (a === 'h' && I18N.lang === 'en' && canHist()) { I18N.set('ru'); return; }
    if (a === 'h') return routeHist(parts);
    if (!a && canHist()) { var sv = null; try { sv = localStorage.getItem('cheminy_subj'); } catch (e) {} if (sv === 'hist') return go('#/h'); }
    if (r === 'manager' && !/^(admin|view|profile|info|contact)$/.test(a)) return go('#/admin/billing');
    if (a === 'sections' && r !== 'parent') return pageSections();
    if (a === 'sec' && r !== 'parent') return parts[1] === 'C' ? go('#/c') : parts[1] === 'B' ? go('#/b') : parts[1] === 'E' ? go('#/e') : parts[1] === 'D' ? go('#/d') : pageSecSoon(parts[1]);
    if (a === 'e' && r !== 'parent') return routeAcad(parts);
    if (a === 'd' && r !== 'parent') return pageCert(parts);
    if ((a === 'c' || a === 'b') && r !== 'parent') return routeInorg(parts);
    if (!a && r === 'student' && !secChosen()) return pageSections();
    if (r === 'student' && !ME.group_id && /^(group|messages|exams|exam|journal|calendar)$/.test(a)) return go('#/');
    if (a === 'profile') return pageProfile(parts[1] || null);
    if (a === 'child' && r === 'parent') return pageChild(parts[1]);
    if (a === 'result') return pageResult(parts[1]);
    if (a === 'info') return pageInfo();
    if (a === 'contact') return pageProfile('contact');
    if (a === 'calendar') return pageCalendar();
    if (a === 'group') return pageGroup();
    if (a === 'messages') return pageMessages(parts[1] || null);
    if (a === 'exams') return pageExams();
    if (a === 'journal') return pageJournal();
    if (a === 'exam') { if (parts[1] === 'new') return pageExamEdit(null); if (parts[2] === 'edit') return pageExamEdit(parts[1]); if (parts[2] === 'run') return pageExamRun(parts[1]); if (parts[2] === 'wait') return pageExamWait(parts[1]); if (parts[2] === 'attendance') return pageExamAttendance(parts[1]); if (parts[2] === 'live') return pageExamLive(parts[1]); if (parts[2] === 'watch') return pageExamWatch(parts[1], parts[3]); if (parts[2] === 'results') return pageExamResults(parts[1]); if (parts[2] === 'review') return pageExamReview(parts[1], parts[3]); return go('#/exams'); }
    if (a === 'topics' || a === 'topic' || a === 'tests' || a === 'formulas') {
      if (!canStudy(ME)) return go('#/');
      if (a === 'formulas') return pageFormulas();
      if (a === 'topics') return pageTopics();
      if (a === 'tests') return pageTests();
      var tid = parseInt(parts[1], 10);
      if (parts[2] === 'run') return pageRun(tid);
      return parts[2] === 'test' ? pageTestIntro(tid) : pageTopic(tid);
    }
    if (a === 'admin' || a === 'view') {
      if (!isStaff() && !isMgr()) return go('#/');
      if (a === 'view') return parts[1] === 'parent' ? pageViewParent(parts[2]) : pageViewStudent(parts[2]);
      var b = parts[1] || '';
      if (b === 'billing' && canBill()) return pageBilling();
      if (r === 'manager' && b && b !== 'parents') return go('#/admin/billing');
      if (b === 'parents') return pageAdminParents();
      if (b === 'requests') return pageAdminRequests();
      if (b === 'changes' && r === 'admin') return pageAdminChanges();
      if (b === 'music' && r === 'admin') return pageAdminMusic();
      if (b === 'groups' && r === 'admin') return pageAdminGroups();
      if (b === 'teachers' && r === 'admin') return pageAdminTeachers();
      if (b === 'access' && r === 'admin') return pageAdminAccess();
      if (b === 'settings' && r === 'admin') return pageAdminSettings();
      if (b === 'inbox' && r === 'admin') return pageAdminInbox();
      return pageAdminStudents();
    }
    if (r === 'student' || r === 'parent') softRefresh();
    if (r === 'student') return pageStudentHome();
    if (r === 'parent') return pageParentHome();
    return pageAdminStudents();
  }
  function sig(d) { return JSON.stringify([d.me && d.me.group_id, d.me && d.me.approved_at, d.me && d.me.acc, d.links.map(function (l) { return l.id + l.status; })]); }
  function softRefresh() {
    var before = sig(D), wasWait = !!ME && ME.role === 'student' && ME.approved_at === null;
    API.loadAll().then(function (d) { var changed = sig(d) !== before; D = d; ME = d.me; if (changed && ME && (location.hash === '' || location.hash === '#/' || (wasWait && !/^#\/(profile|info|contact)/.test(location.hash)))) route(); }).catch(function () {});
  }
  function quizGuard() { if (!RUNRE.test(location.hash)) { clearInterval(runTimer); } }

  function refresh() { return API.loadAll().then(function (d) { D = d; ME = d.me; route(); }); }
  function fail(e) { toast(API.niceError(e)); }
  function msg(h, kind) { var m = document.getElementById('msg'); if (m) m.innerHTML = h ? '<div class="notice ' + (kind || 'err') + '">' + h + '</div>' : ''; }

  /* ---------- действия ---------- */
  var acts = {
    splashGo: splashGo,
    back: goBack,
    menu: function () { if (document.body.classList.contains('menu-open')) menuClose(); else menuOpen(); },
    menuClose: menuClose,
    setTheme: function (el) { THEME.set(el.dataset.v); profOpen.theme = true; route(); },
    setAvatar: function (el) { API.setAvatar(el.dataset.id).then(refresh).then(function () { toast(__('Аватар изменён')); }).catch(fail); },
    go: function (el) { go(el.dataset.h); },
    fcalc: function (el) {
      var box = el.closest('.fcalc'), c = FORM.C[el.dataset.id], v = {}, empty = [], out = box.querySelector('.fc-out');
      [].forEach.call(box.querySelectorAll('input'), function (i) { i.classList.remove('got'); var t = i.value.trim().replace(',', '.').replace(/·10\^?/, 'e').replace(/\s/g, ''); if (t === '') empty.push(i); else v[i.dataset.k] = parseFloat(t); });
      if (empty.length !== 1) { out.textContent = __('Оставьте пустым ровно одно поле.'); return; }
      var bad = Object.keys(v).filter(function (k) { return !isFinite(v[k]); }); if (bad.length) { out.textContent = __('Проверьте числа: можно писать 0,5 или 6.02e23.'); return; }
      var k = empty[0].dataset.k, r = c.s[k] ? c.s[k](v) : NaN;
      if (!isFinite(r)) { out.textContent = __('Эту величину здесь не посчитать.'); return; }
      empty[0].value = fNum(r); empty[0].classList.add('got'); out.innerHTML = '<b>' + empty[0].parentNode.querySelector('span').textContent + ' = ' + fNum(r) + '</b>';
    },
    fclear: function (el) { var box = el.closest('.fcalc'); [].forEach.call(box.querySelectorAll('input'), function (i) { i.value = ''; i.classList.remove('got'); }); box.querySelector('.fc-out').textContent = ''; },
    pickSec: function (el) { var id = el.dataset.s; try { sessionStorage.setItem(secKey(), id); } catch (e) {} go(id === 'A' ? (ME.role === 'student' && ME.group_id && isApproved() ? '#/' : '#/topics') : id === 'C' ? '#/c' : id === 'B' ? '#/b' : id === 'E' ? '#/e' : id === 'D' ? '#/d' : '#/sec/' + id); },
    logoutConfirm: function () { if (confirm(__('Выйти из аккаунта? Чтобы зайти снова, понадобятся почта и пароль.'))) acts.logout(); },
    logout: function () { MUSIC.stop(); actFlush(); if (ACT.sess) API.actEnd(ACT.sess); ACT.sess = null; ACT.uid = null; ACT.last = null; API.signOut().then(function () { ME = null; D = null; run = null; clearInterval(runTimer); try { sessionStorage.removeItem('chem_splash'); } catch (e) {} go('#/role'); route(); }); },
    subjMenu: function () { menuClose(); var o = document.querySelector('.subjov'); if (o) return o.remove(); document.body.insertAdjacentHTML('beforeend', subjMenuHtml()); var f = document.querySelector('.subjitem'); if (f) f.focus(); },
    subjClose: function (el, e) { if (e && e.target.closest('.subjmenu')) return; var o = document.querySelector('.subjov'); if (o) o.remove(); },
    subj: function (el) {
      var o = document.querySelector('.subjov'); if (o) o.remove();
      var hist = el.dataset.s === 'hist';
      try { localStorage.setItem('cheminy_subj', hist ? 'hist' : 'chem'); } catch (e) {}
      go(hist ? '#/h' : '#/');
    },
    demoLogin: function (el) { API.loginAs(el.dataset.id).then(function () { return init(true); }).then(function () { go('#/'); }); },
    demoReset: function () { if (confirm(__('Сбросить все данные на этом устройстве?'))) API.resetDemo().then(function () { ME = null; return init(true); }).then(function () { go('#/demo'); }); },
    ptToggle: function (el) { var w = document.getElementById('ptwrap'), open = w.hidden; w.hidden = !open; try { localStorage.setItem('cheminy_pt_open', open ? '1' : '0'); } catch (e) {} el.textContent = open ? __('Скрыть таблицу Менделеева') : __('Показать таблицу Менделеева'); el.setAttribute('aria-expanded', open); },
    ptUp: function () { var w = document.getElementById('ptwrap'); if (w && w.hidden) acts.ptToggle(document.querySelector('[data-act="ptToggle"]')); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    ptPick: function (el) {
      var sym = el.dataset.s, box = document.getElementById('ptinfo');
      [].forEach.call(document.querySelectorAll('.pte.sel'), function (x) { x.classList.remove('sel'); }); el.classList.add('sel');
      if (box) { box.innerHTML = elInfo(sym); box.hidden = false; }
      if (el.dataset.stay) return;
      var ts = cTopicsOf(sym); [].forEach.call(document.querySelectorAll('.ctc.flash'), function (x) { x.classList.remove('flash'); });
      if (!ts.length) { if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      ts.forEach(function (t) { var c = document.getElementById('ct-' + t.n); if (c) { void c.offsetWidth; c.classList.add('flash'); } });
      var first = document.getElementById('ct-' + ts[0].n); if (first) setTimeout(function () { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 350);
    },
    rxTrain: function (el) { var w = document.getElementById('rxwrap'), on = !w.classList.contains('train'); w.classList.toggle('train', on); [].forEach.call(w.querySelectorAll('.rx.shown'), function (x) { x.classList.remove('shown'); }); el.setAttribute('aria-pressed', on); el.textContent = on ? __('Показать все продукты') : __('Тренажёр: скрыть продукты'); },
    rxShow: function (el) { if (el.closest('.train')) el.classList.toggle('shown'); },
    lkPick: function (el) {
      var q = el.closest('.lk-q'); if (!q || q.classList.contains('done')) return;
      var a = +q.dataset.a, j = +el.dataset.j, os = q.querySelectorAll('.lk-o'), why = q.querySelector('.lk-why'), ok = j === a;
      q.classList.add('done'); q.dataset.ok = ok ? '1' : '0';
      el.classList.add(ok ? 'ok' : 'bad'); if (!ok && os[a]) os[a].classList.add('ok');
      if (why) { why.innerHTML = '<b>' + (ok ? __('Правильно!') : __('Неверно.')) + '</b> ' + (why.dataset.why || ''); why.className = 'lk-why ' + (ok ? 'ok' : 'bad'); why.hidden = false; }
      var box = q.closest('.lk-quiz'), all = box.querySelectorAll('.lk-q'), done = box.querySelectorAll('.lk-q.done'), good = box.querySelectorAll('.lk-q[data-ok="1"]'), sc = box.querySelector('.lk-score');
      if (sc && done.length === all.length) { sc.textContent = __('Результат:') + ' ' + good.length + ' ' + __('из') + ' ' + all.length; sc.hidden = false; }
    },
    lkReset: function (el) {
      var box = el.closest('.lk-quiz');
      [].forEach.call(box.querySelectorAll('.lk-q'), function (q) { q.classList.remove('done'); delete q.dataset.ok; var w = q.querySelector('.lk-why'); w.hidden = true; w.className = 'lk-why'; });
      [].forEach.call(box.querySelectorAll('.lk-o'), function (o) { o.classList.remove('ok', 'bad'); });
      box.querySelector('.lk-score').hidden = true;
    },
    scroll: function (el) { var n = document.getElementById(el.dataset.id); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    needRead: function (el) { var tid = parseInt(el.dataset.id, 10); needReadToast(tNum(tid)); if (location.hash !== tUrl(tid)) go(tUrl(tid)); },
    markRead: function (el) { var st = readState(); if (st && !(st.scroll && st.time && st.ctl)) return toast(__('Сначала долистайте до конца, подождите и ответьте на вопросы.')); API.markRead(parseInt(el.dataset.id, 10)).then(refresh).then(function () { toast(__('Тема отмечена как прочитанная')); }).catch(fail); },
    saveOffline: function () { var c = document.getElementById('toff'); API.setTestOffline(c && c.checked).then(refresh).then(function () { toast(__('Сохранено')); }).catch(fail); },
    runStart: function (el) {
      var ok = document.getElementById('rulesok'), tid = parseInt(el.dataset.id, 10); if (!ok || !ok.checked) return toast(__('Поставьте галочку «Понятно».'));
      musicGate(function () {
        if (!strictTest()) return startRun(tid);
        if (!testOffline()) { PROCTOR.requestFS(); return startRun(tid, false); }
        PROCTOR.gate({ label: __('Тест') + ' ' + tNum(tid) }).then(function () { startRun(tid, true); }, function () {});
      });
    },
    musicOn: function () { musicStart(ME.music_url); },
    musicOff: function () { MUSIC.stop(); },
    musicClear: function (el) { if (!confirm(__('Убрать ссылку на музыку у этого пользователя?'))) return; API.clearMusic(el.dataset.id).then(refresh).catch(fail); },
    musicDel: function () { MUSIC.stop(); API.setMusic('').then(refresh).catch(fail); },
    musicPreset: function (el) { musicStart(MUSIC.PRESETS[+el.dataset.i].url); },
    runResume: function (el) { var tid = parseInt(el.dataset.id, 10); run = loadRun(tid); if (!run) return pageTestIntro(tid); go(tUrl(tid, 'run')); },
    goq: function (el) { var n = parseInt(el.dataset.n, 10); if (!run || n < 1 || n > run.items.length) return; run.cur = n; saveRun(); pageRun(run.tid); },
    pickAns: function (el) {
      var it = run.items[run.cur - 1], i = parseInt(el.dataset.i, 10); if (run.answers[it.n] === i) delete run.answers[it.n]; else run.answers[it.n] = i; saveRun();
      /* без перерисовки страницы: экран не прыгает наверх */
      document.querySelectorAll('.opts .opt').forEach(function (b) { var on = run.answers[it.n] === parseInt(b.dataset.i, 10); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      refreshSq();
    },
    hStatTopic: function (el) { hmon.tid = +el.dataset.id; pageHistStats(); window.scrollTo(0, 0); },
    runFinish: function () {
      if (!run) return;
      var left = run.items.length - answeredCount(), first = run.items.filter(function (x) { return !isAnswered(x); })[0];
      var o = document.createElement('div'); o.className = 'mdlg';
      o.innerHTML = '<div class="card mdlg-in" role="dialog" aria-modal="true"><h3>' + __('Завершить тест?') + '</h3><p>' + (left ? esc(__('Вы не ответили на ') + left + ' ' + C.plural(left, [__('вопрос'), __('вопроса'), __('вопросов')]) + '.') : esc(__('Завершить тест и посмотреть результат?'))) + '</p>' +
        '<div class="row" style="margin-top:14px">' + (first ? '<button class="btn ghost" data-f="go">' + __('К вопросу без ответа') + ' (' + first.n + ')</button>' : '') + '<button class="btn" data-f="end">' + __('Завершить тест') + '</button><button class="btn ghost" data-f="stay">' + __('Вернуться к тесту') + '</button></div></div>';
      document.body.appendChild(o);
      o.addEventListener('click', function (e) {
        var b = e.target.closest('[data-f]'); if (!b && e.target !== o) return; o.remove();
        if (b && b.dataset.f === 'end') finishRun(false);
        else if (b && b.dataset.f === 'go' && run) { run.cur = first.n; saveRun(); pageRun(run.tid); }
      });
    },
    resFilter: function (el) { resFilter = el.dataset.v; var m = /#\/(?:h\/)?result\/(.+)$/.exec(location.hash); if (m) pageResult(m[1]); },
    ovr: function (el) {
      var r = D.results.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!r || !r.detail) return;
      var ov = Object.assign({}, r.detail.overrides || {}); ov[el.dataset.k] = el.dataset.v === '1';
      var g = TS.grade(r.detail.items, r.detail.answers, ov);
      API.setOverride(r.id, ov, g.score).then(refresh).then(function () { toast(__('Оценка пересмотрена')); }).catch(fail);
    },
    calMon: function (el) { var m = cal.m + parseInt(el.dataset.d, 10), y = cal.y + Math.floor(m / 12); calSetMonth(y, (m % 12 + 12) % 12); keepScroll = true; pageCalendar(); keepScroll = false; },
    calPick: function () { cal.pick = !cal.pick; cal.py = cal.y; keepScroll = true; pageCalendar(); keepScroll = false; },
    calPickY: function (el) { cal.py += parseInt(el.dataset.d, 10); keepScroll = true; pageCalendar(); keepScroll = false; },
    calPickM: function (el) { calSetMonth(cal.py, parseInt(el.dataset.m, 10)); keepScroll = true; pageCalendar(); keepScroll = false; },
    calToday: function () { var n = new Date(); calSetMonth(n.getFullYear(), n.getMonth()); keepScroll = true; pageCalendar(); keepScroll = false; },
    calSel: function (el) { cal.sel = el.dataset.d; cal.pick = false; keepScroll = true; pageCalendar(); keepScroll = false; var ds = document.querySelector('.dayside'); if (ds && window.innerWidth <= 1000) ds.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    calGo: function (el) { var p = el.dataset.d.split('-'); calSetMonth(+p[0], +p[1] - 1); cal.sel = el.dataset.d; pageCalendar(); var ds = document.querySelector('.dayside'); if (ds && window.innerWidth <= 1000) ds.scrollIntoView({ block: 'start' }); },
    exPublish: function (el) { if (confirm(__('Опубликовать результаты? После этого ученики и родители их увидят, а менять экзамен будет нельзя. Вы уверены?'))) API.publishExam(el.dataset.id, true).then(refresh).then(function () { toast(__('Опубликовано')); }).catch(fail); },
    exAnnounce: function (el) { if (confirm(__('Опубликовать экзамен? Он сразу появится у учеников группы, а у вас откроется перекличка. Вы уверены?'))) API.announceExam(el.dataset.id).then(refresh).then(function () { go('#/exam/' + el.dataset.id + '/attendance'); toast(__('Экзамен опубликован')); }).catch(fail); },
    attEdit: function () { att.edit = true; att.absent = (exById(att.id).absent || []).slice(); pageExamAttendance(att.id); },
    attSave: function () { API.saveAttendance(att.id, att.absent).then(function () { att.edit = false; return refresh(); }).then(function () { toast(__('Перекличка сохранена')); }).catch(fail); },
    exBegin: function (el) { askBegin(el.dataset.id); },
    exEndAll: function (el) { if (confirm(__('Завершить экзамен для всех? У тех, кто ещё пишет, работа сдастся сама. Вы уверены?'))) API.endExam(el.dataset.id).then(function () { toast(__('Экзамен завершён')); }).catch(fail); },
    exExtend: function (el) { API.extendExam(el.dataset.id, el.dataset.m).then(function () { toast(__('Время добавлено')); }).catch(fail); },
    exKick: function (el) { if (confirm(__('Завершить работу этого ученика? Решённые ответы будут засчитаны. Вы уверены?'))) API.terminateStudent(el.dataset.id, el.dataset.u).then(function () { toast(__('Ученик получит команду завершить работу')); }).catch(fail); },
    exEnter: function (el) { var ok = document.getElementById('exrules'); if (!ok || !ok.checked) return toast(__('Поставьте галочку «Понятно».')); PROCTOR.requestFS(); clearInterval(waitTimer); MUSIC.stop(); go('#/exam/' + el.dataset.id + '/run'); },
    edDrop: function () { var id = ed && ed.id; try { localStorage.removeItem(edKey(id)); } catch (x) {} ed = null; pageExamEdit(id); },
    edTab: function (el) { ed.tab = el.dataset.l; edRedraw(); },
    edAdd: function (el) { ed.items.push(edBlankQ(el.dataset.t)); edRedraw(ed.items.length - 1); },
    edSetT: function (el) { var q = ed.items[+el.dataset.i]; if (!q) return; if (q.t !== el.dataset.t) q.key = ''; q.t = el.dataset.t; if (q.t === 'c' && q.o.length < 2) q.o = [{}, {}, {}, {}]; edRedraw(+el.dataset.i); },
    edType: function (el) { var q = ed.items[+el.dataset.i]; if (q) { q.t = null; edRedraw(+el.dataset.i); } },
    edDel: function (el) { if (confirm(__('Удалить вопрос') + ' ' + (+el.dataset.i + 1) + '?')) { ed.items.splice(+el.dataset.i, 1); edRedraw(); } },
    edMove: function (el) { var i = +el.dataset.i, j = i + (+el.dataset.d), a = ed.items; if (j < 0 || j >= a.length) return; var t = a[i]; a[i] = a[j]; a[j] = t; edRedraw(j); },
    edOptAdd: function (el) { var q = ed.items[+el.dataset.i]; if (q && q.o.length < 26) { q.o.push({}); edRedraw(); var ins = document.querySelectorAll('#edq' + el.dataset.i + ' [data-edo]'); if (ins.length) ins[ins.length - 1].focus(); } },
    edOptDel: function (el) { var q = ed.items[+el.dataset.i], j = +el.dataset.j; if (!q || q.o.length <= 2) return; q.o.splice(j, 1); var k = LET.indexOf(q.key); if (k === j) q.key = ''; else if (k > j) q.key = LET[k - 1]; edRedraw(); },
    edSave: function () { edSubmit(); },
    exGo: function (el) { if (!exRun) return; var e = exById(exRun.id); if (!e) return; exRun.cur = +el.dataset.p; exSave(); exRender(e); window.scrollTo(0, 0); },
    exPick: function (el) { if (!exRun) return; var e = exById(exRun.id); if (!e) return; exRun.c[+el.dataset.s] = el.dataset.v; exSave(); exPingSoon(); exRender(e); },
    exLang: function (el) { if (!exRun) return; var e = exById(exRun.id); if (!e) return; exRun.lang = el.dataset.l; exSave(); document.querySelectorAll('.exlang button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === exRun.lang); }); exRender(e); },
    exAsk: function () { if (exRun) exAsk(exRun.id); },
    monHide: function (el) { monTog(el.dataset.k); if (mon.data && document.getElementById('monbox')) drawMon(mon.data); if (wat.last && document.getElementById('watbox')) drawWatch(wat.last); },
    monAll: function () { mon.all = !mon.all; if (mon.data) drawMon(mon.data); },
    exDel: function (el) { if (confirm(__('Удалить экзамен вместе с результатами? Вы уверены?'))) API.deleteExam(el.dataset.id).then(refresh).catch(fail); },
    chgOpen: function () { var f = document.getElementById('chgform'); if (f) f.hidden = false; },
    chgYes: function (el) { API.decideChange(el.dataset.id, true).then(refresh).then(function () { toast(__('Одобрено')); }).catch(fail); },
    chgNo: function (el) { if (confirm(__('Отклонить запрос? Вы уверены?'))) API.decideChange(el.dataset.id, false).then(refresh).catch(fail); },
    chgFinish: function (el) { API.finishChange(el.dataset.id).then(refresh).then(function () { toast(API.mode === 'demo' ? __('Почта изменена') : __('Мы отправили письмо на новую почту. Перейдите по ссылке в нём.')); }).catch(fail); },
    dmTeacher: function (el) { dmGo('teacher', el.dataset.u); },
    dmStudent: function (el) { dmGo(ME.role === 'admin' ? 'admin' : 'teacher', el.dataset.u); },
    dmAdmin: function () { if (ME.role === 'admin') go('#/messages'); else dmGo('admin', null); },
    grpTab: function (el) { grp.tab = el.dataset.t; grp.sig = null; pageGroup(); },
    writeTeacher: function () { grp.tab = 'chat'; grp.prefill = __('Здравствуйте! '); pageGroup(); },
    chatRules: function () { try { localStorage.setItem(rulesKey(), '1'); } catch (e) {} pageGroup(); },
    msgDel: function (el) { if (confirm(__('Удалить сообщение?'))) API.deleteMessage(el.dataset.id).then(function () { return API.loadChat(grp.gid); }).then(function (c) { grp.chat = c; grp.sig = null; drawGroup(); }).catch(fail); },
    msgReport: function (el) { API.reportMessage(el.dataset.id).then(function () { toast(__('Жалоба отправлена учителю и администратору')); }).catch(fail); },
    msgMute: function (el) { API.setMute(grp.gid, el.dataset.u, el.dataset.on === '1').then(function () { return API.loadChat(grp.gid); }).then(function (c) { grp.chat = c; grp.sig = null; drawGroup(); }).catch(fail); },
    exStart: function (el) { musicGate(function () { go('#/exam/' + el.dataset.id + '/run'); }); },
    exRegrade: function (el) { if (confirm(el.dataset.a ? __('Перепроверить эту работу по ключу? Ручные правки в ней будут сброшены. Вы уверены?') : __('Перепроверить все работы по текущему ключу? Ручные правки будут сброшены. Вы уверены?'))) API.regradeExam(el.dataset.id, el.dataset.a || null).then(refresh).then(function () { toast(__('Работы перепроверены')); }).catch(fail); },
    exItem: function (el) { API.setExamItem(el.dataset.a, +el.dataset.i, el.dataset.v === '1').then(refresh).then(function () { toast(__('Сохранено')); }).catch(fail); },
    exPts: function (el) { var v = document.getElementById('pt' + el.dataset.i); API.setExamPoints(el.dataset.a, +el.dataset.i, v ? v.value : 0).then(refresh).then(function () { toast(__('Баллы сохранены')); }).catch(fail); },
    goalDel: function (el) { if (confirm(__('Удалить цель?'))) API.deleteGoal(el.dataset.id).then(refresh).catch(fail); },
    goalTimer: function (el) { API.setGoalTimer(el.dataset.id || null).then(refresh).then(function () { toast(el.dataset.id ? __('Таймер включён') : __('Таймер выключен')); }).catch(fail); },
    vote: function (el) { API.vote(el.dataset.id, parseInt(el.dataset.v, 10)).then(refresh).catch(fail); },
    fbDone: function (el) { API.updateFeedback(el.dataset.id, { status: 'done' }).then(refresh).catch(fail); },
    fbPublish: function (el) { API.updateFeedback(el.dataset.id, { proposal: true, status: 'done' }).then(refresh).then(function () { toast(__('Идея вынесена на голосование')); }).catch(fail); },
    fbUnpublish: function (el) { API.updateFeedback(el.dataset.id, { proposal: false }).then(refresh).then(function () { toast(__('Идея снята с голосования')); }).catch(fail); },
    saveMinutes: function () { var v = document.getElementById('mins').value; API.setTestMinutes(v).then(refresh).then(function () { toast(__('Время теста сохранено')); }).catch(fail); },
    phoneOpen: function () { ph = { step: 'enter', phone: ME.phone || '', err: '', mode: ME.phone_verified_at ? 'change' : 'add' }; phoneRender(); },
    phoneClose: function () { var re = ph && (ph.step === 'done' || ph.step === 'manual'); phoneClose(); if (re) refresh(); },
    phoneBack: function () { ph.step = 'enter'; ph.err = ''; phoneRender(); },
    phoneStart: function () { phoneVal(); ph.err = ''; API.phoneStart(ph.phone).then(function (r) { ph.phone = r.phone; ph.demoCode = r.demoCode; ph.bot = r.bot; ph.token = r.token; ph.step = 'code'; phoneRender(); }).catch(phoneErr); },
    phoneCheck: function () { var c = document.getElementById('phcode'); API.phoneConfirm(c ? c.value : '').then(function () { ph.step = 'done'; ph.err = ''; phoneRender(); }).catch(phoneErr); },
    phoneManual: function () { phoneVal(); API.phoneManual(ph.phone).then(function () { ph.step = 'manual'; ph.err = ''; phoneRender(); }).catch(phoneErr); },
    phoneApprove: function (el) { API.phoneApprove(el.dataset.id, el.dataset.v === '1').then(refresh).then(function () { toast(__('Готово')); }).catch(fail); },
    dashAll: function (el) {
      dashAll = !dashAll; var g = document.getElementById('dashtopics'); if (!g) return;
      g.classList.toggle('clip', !dashAll); el.setAttribute('aria-expanded', dashAll ? 'true' : 'false');
      el.innerHTML = '<span>' + (dashAll ? __('Свернуть') : __('Все темы') + ' (' + T.length + ')') + '</span><i aria-hidden="true">' + (dashAll ? '▴' : '▾') + '</i>';
      if (!dashAll) g.scrollIntoView({ block: 'start', behavior: 'smooth' });
    },
    billNoTg: function () { bf.tg = !bf.tg; route(); },
    stGroup: function (el) {
      var s = pById(el.dataset.id), sel = document.getElementById('stgrp'); if (!s || !sel) return;
      var g = sel.value || null; if (g === (s.group_id || null)) return toast(__('Группа не изменилась.'));
      if (!g && !confirm(__('Убрать ученика из группы? Он снова увидит только общий раздел.'))) return;
      API.setGroup(s.id, g).then(refresh).then(function () { toast(g ? __('Ученик добавлен в группу') + ': ' + grpName(g) : __('Ученик убран из группы.')); }).catch(fail);
    },
    clipTog: function (el) {
      var k = el.dataset.k, box = document.querySelector('.cliplist[data-k="' + k + '"]'); if (!box) return;
      clipOpen[k] = box.classList.contains('clip'); box.classList.toggle('clip', !clipOpen[k]);
      el.innerHTML = clipLbl(clipOpen[k], +el.dataset.n); el.setAttribute('aria-expanded', String(clipOpen[k]));
      if (!clipOpen[k]) box.scrollIntoView({ block: 'nearest' });
    },
    copyCode: function (el) { var c = el.dataset.code || ''; var done = function () { toast(__('Код скопирован')); }; try { navigator.clipboard.writeText(c).then(done, function () { toast(c); }); } catch (e) { toast(c); } },
    tgSkip: function () { try { localStorage.setItem('cheminy_tgskip_' + ME.id, String(Date.now() + 3 * 864e5)); } catch (e) {} route(); },
    addToGroup: function (el) { var sel = el.closest('.listrow').querySelector('select'); API.setGroup(el.dataset.id, sel.value).then(refresh).then(function () { toast(__('Ученик добавлен в группу')); }).catch(fail); },
    approveSt: function (el) { API.approveStudent(el.dataset.id, true).then(function () { toast(__('Ученик одобрен.')); return refresh(); }).catch(fail); },
    tgLink: function () { API.tgLinkStart().then(function (r) { if (!r || r.demo) return toast(__('Демо-режим: бот не подключён.')); window.open('https://t.me/' + r.bot + '?start=' + r.token, '_blank'); toast(__('Откройте бота и нажмите Start. Потом обновите страницу.')); }).catch(fail); },
    buyOpen: function () { var b = document.getElementById('buybox'); if (b) { b.hidden = !b.hidden; if (!b.hidden) b.scrollIntoView({ block: 'nearest' }); } },
    orderCreate: function (el) {
      var secs = [].slice.call(document.querySelectorAll('input[name="bsec"]:checked')).map(function (x) { return x.value; });
      if (!secs.length) return toast(__('Отметьте хотя бы один раздел.'));
      var box = document.getElementById('buybox'), total = (+box.dataset.per || 0) * secs.length, s = pById(el.dataset.id);
      if (!confirm(__('Оплатить картой?') + '\n' + nm(s) + '\n' + secs.map(SECN).join(', ') + '\n' + __('Итого') + ': ' + sumF(total))) return;
      el.disabled = true;
      API.orderCreate(el.dataset.id, secs).then(function () { toast(__('Заказ создан. Доступ откроется после подтверждения оплаты.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(function (e) { el.disabled = false; fail(e); });
    },
    orderCash: function (el) {
      var secs = [].slice.call(document.querySelectorAll('input[name="bsec"]:checked')).map(function (x) { return x.value; });
      if (!secs.length) return toast(__('Отметьте хотя бы один раздел.'));
      var box = document.getElementById('buybox'), total = (+box.dataset.per || 0) * secs.length, s = pById(el.dataset.id), adm = ME.role === 'admin';
      if (!confirm(__('Принять наличные?') + '\n' + nm(s) + '\n' + secs.map(SECN).join(', ') + '\n' + __('Итого') + ': ' + sumF(total) + '\n\n' + (adm ? __('Разделы откроются сразу.') : __('Администратор подтвердит получение денег — после этого разделы откроются.')))) return;
      el.disabled = true;
      API.orderCreate(el.dataset.id, secs, 'cash').then(function () { toast(adm ? __('Наличные приняты, разделы открыты.') : __('Отправлено администратору на подтверждение.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(function (e) { el.disabled = false; fail(e); });
    },
    cashOk: function (el) { if (!confirm(__('Вы получили эти наличные? Разделы откроются сразу.'))) return; el.disabled = true; API.orderCashDecide(el.dataset.id, true).then(function () { toast(__('Подтверждено, разделы открыты.')); return refresh(); }).catch(function (e) { el.disabled = false; fail(e); }); },
    cashNo: function (el) { if (!confirm(__('Отметить, что вы не получили эти деньги? Разделы не откроются, менеджер получит уведомление.'))) return; el.disabled = true; API.orderCashDecide(el.dataset.id, false).then(function () { toast(__('Отклонено, разделы не открыты.')); return refresh(); }).catch(function (e) { el.disabled = false; fail(e); }); },
    orderCancel: function (el) { if (!confirm(__('Отменить этот заказ?'))) return; API.orderCancel(el.dataset.id).then(refresh).catch(fail); },
    tuNew: function () { var b = document.getElementById('tunew'); if (b) b.hidden = !b.hidden; },
    tuEdit: function (el) { var b = document.getElementById('tuedit-' + el.dataset.id); if (b) { b.hidden = !b.hidden; if (!b.hidden) b.scrollIntoView({ block: 'nearest' }); } },
    tuSave: function (el) {
      var f = el.closest('.billform'), g = function (n) { return (f.querySelector('[name="' + n + '"]') || {}).value; }, amt = parseInt(g('tamt'), 10);
      if (!(amt >= 0)) return toast(__('Укажите сумму (0 — бесплатно).'));
      el.disabled = true;
      API.tuitionUpdate(el.dataset.id, g('tst'), amt, g('tmeth'), g('tnote')).then(function () { toast(__('Сохранено.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(function (e) { el.disabled = false; fail(e); });
    },
    subCancel: function (el) { if (!confirm(__('Отменить эту оплату? Доступ по ней закроется.'))) return; API.subCancel(el.dataset.id).then(function () { try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(fail); },
    tuitionAdd: function (el) {
      var f = el.closest('.billform'), g = function (n) { return (f.querySelector('[name="' + n + '"]') || {}).value; }, amt = parseInt(g('tamt'), 10);
      if (!(amt >= 0)) return toast(__('Укажите сумму (0 — бесплатно).')); if (!g('tst')) return toast(__('Выберите дату начала.'));
      el.disabled = true;
      API.tuitionAdd(el.dataset.id, g('tst'), amt, g('tmeth'), g('tnote')).then(function () { toast(__('Оплата отмечена.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(function (e) { el.disabled = false; fail(e); });
    },
    billGroup: function (el) { bf.g = el.dataset.g; bf.q = ''; pageBilling(); },
    tuitionDel: function (el) {
      var t = (D.tuition || []).concat((D.bill && D.bill.tuition) || []).filter(function (x) { return x.id === el.dataset.id; })[0];
      var what = t ? sumF(t.amount) + ' · ' + dmy(t.starts_on + 'T12:00:00') + ' – ' + lastDay(t.ends_at) : '';
      if (!confirm(__('Удалить оплату') + (what ? ' ' + what : '') + '?\n' + __('Доступ ученика по этой оплате закроется.') + (ME.role === 'admin' ? '' : '\n' + __('Администратор увидит, кто и когда удалил оплату.')))) return;
      API.tuitionDelete(el.dataset.id).then(function () { toast(__('Оплата удалена.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(fail);
    },
    tuitionRestore: function (el) { if (!confirm(__('Восстановить эту оплату? Доступ ученика по ней снова откроется.'))) return; API.tuitionRestore(el.dataset.id).then(function () { toast(__('Оплата восстановлена.')); try { sessionStorage.setItem('cheminy_tobill', '1'); } catch (e) {} return refresh(); }).catch(fail); },
    logF: function (el) { logF.k = el.dataset.k; logF.n = 60; logF.open = true; route(); },
    logMore: function () { logF.n += 100; logF.open = true; route(); },
    noteAdd: function (el) { var t = document.getElementById('ntext'); if (!t || !t.value.trim()) return toast(__('Напишите текст заметки.')); API.noteAdd(el.dataset.id, t.value).then(function () { toast(__('Заметка добавлена.')); return refresh(); }).catch(fail); },
    noteDel: function (el) { if (!confirm(__('Удалить заметку?'))) return; API.noteDelete(el.dataset.id).then(refresh).catch(fail); },
    lockSet: function () {
      var one = (document.querySelector('input[name="lkwho"][value="one"]') || {}).checked;
      var us = one ? [].slice.call(document.querySelectorAll('#lkus [data-uid]')).map(function (x) { return x.dataset.uid; }) : [];
      var all = !one && (document.querySelector('input[name="lkall"]') || {}).checked, gs = one || all ? [] : [].slice.call(document.querySelectorAll('input[name="lkg"]:checked')).map(function (x) { return x.value; });
      var secs = [].slice.call(document.querySelectorAll('input[name="lks"]:checked')).map(function (x) { return x.value; });
      if (!secs.length) return toast(__('Отметьте разделы, которые нужно закрыть.'));
      if (one && !us.length) return toast(__('Добавьте учеников, которым закрыть разделы.')); if (!one && !all && !gs.length) return toast(__('Выберите группы или «Все группы».'));
      var d = (document.getElementById('lkd') || {}).value, n = (document.getElementById('lkn') || {}).value;
      if (d && d < dayStr()) return toast(__('Дата уже прошла — выберите сегодняшнюю или позже.'));
      var who = one ? us.map(function (id) { var p = pById(id); return p ? nm(p) : '?'; }).join(', ') : all ? __('Все группы') : gs.map(grpName).join(', ');
      if (!d) return purgeOpen({ gs: gs, us: us, secs: secs, note: n, who: who, cnt: one ? us.length : studentsOnly().filter(function (p) { return all || gs.indexOf(p.group_id) >= 0; }).length });
      if (!confirm(__('Закрыть разделы') + ' ' + secs.join(', ') + ' — ' + who + (d ? ' — ' + tillTxt(d) : ' — ' + __('пока вы не откроете')) + '?\n' + __('Результаты учеников не удалятся.'))) return;
      API.lockSet(gs, secs, d, n, us).then(function () { toast(__('Разделы закрыты.')); return refresh(); }).catch(function (e) {
        if (us.length && /lock_set|function .* does not exist|Could not find the function/i.test(String((e && e.message) || e))) return toast(__('Сначала запустите в Supabase обновлённый файл supabase/billing.sql.'));
        fail(e); });
    },
    lkAdd: function () {
      var q = document.getElementById('lkq'), box = document.getElementById('lkus'); if (!q || !box) return;
      var v = q.value.trim().toLowerCase(); if (!v) return toast(__('Введите имя или почту ученика.'));
      var em = v.indexOf(' · ') >= 0 ? v.split(' · ').pop() : v;
      var hit = studentsOnly().filter(function (p) { return String(p.email || '').toLowerCase() === em; });
      if (!hit.length) hit = studentsOnly().filter(function (p) { return nm(p).toLowerCase().indexOf(v) >= 0 || String(p.email || '').toLowerCase().indexOf(v) >= 0; });
      if (!hit.length) return toast(__('Ученик не найден.')); if (hit.length > 1) return toast(__('Найдено несколько учеников — выберите из списка подсказок.'));
      var p = hit[0]; if (box.querySelector('[data-uid="' + p.id + '"]')) { q.value = ''; return; }
      box.insertAdjacentHTML('beforeend', '<span class="chip" data-uid="' + p.id + '">' + esc(nm(p)) + (p.group_id ? ' · ' + esc(grpName(p.group_id)) : '') + ' <button type="button" class="chipx" data-act="lkDel" aria-label="' + esc(__('Убрать')) + '">×</button></span>');
      q.value = ''; q.focus();
    },
    lockLiftSome: function (el) {
      var ids = String(el.dataset.ids || '').split(',').filter(Boolean); if (!ids.length) return;
      var ls = (D.bill.locks || []).filter(function (l) { return ids.indexOf(l.id) >= 0; }), whom = ls.map(function (l) { var u = l.user_id ? pById(l.user_id) : null; return u ? nm(u) : l.group_id ? __('вся группа') + ' ' + grpName(l.group_id) : __('все группы'); }).join(', ');
      if (!confirm(__('Открыть раздел сейчас, не дожидаясь даты?') + '\n' + __('Откроется для:') + ' ' + whom)) return;
      ids.reduce(function (pr, id) { return pr.then(function () { return API.lockLift(id); }); }, Promise.resolve()).then(function () { toast(__('Разделы открыты.')); return refresh(); }).catch(fail);
    },
    groupDel: function (el) {
      var g = D.groups.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!g) return;
      if (studentsOnly().some(function (p) { return p.group_id === g.id; })) return toast(__('В группе есть ученики — сначала уберите их из группы.'));
      if (!confirm(__('Удалить пустую группу') + ' ' + g.name + '?')) return;
      el.disabled = true;
      API.deleteGroup(g.id).then(function () { toast(__('Группа удалена.')); return refresh(); }).catch(function (e) { el.disabled = false;
        if (/group_delete/.test(String((e && e.message) || e)) && /function|schema cache/i.test(String((e && e.message) || e))) return toast(__('Сначала запустите в Supabase файл supabase/groups_delete.sql.'));
        fail(e); });
    },
    purgeX: function () { var m = document.getElementById('purgeM'); if (m) m.remove(); document.body.classList.remove('modal-open'); },
    purgeGo: function (el) {
      var w = document.getElementById('purgeW'), ok = document.getElementById('purgeOk'), out = document.getElementById('purgeMsg'), x = purgeOpen.x;
      if (!x || !ok || !ok.checked) return; if (!w.value) { out.textContent = __('Впишите кодовое слово.'); return w.focus(); }
      el.disabled = true; out.textContent = '';
      API.lockPurge(x.gs, x.us, x.secs, w.value, x.note).then(function (n) { acts.purgeX(); toast(__('Доступ закрыт, данные удалены. Учеников:') + ' ' + (n || 0)); return refresh(); })
        .catch(function (e) { el.disabled = false; w.value = ''; out.textContent = API.niceError ? API.niceError(e) : String((e && e.message) || e); w.focus(); });
    },
    lkDel: function (el) { var c = el.closest('[data-uid]'); if (c) c.remove(); },
    lockLift: function (el) { if (!confirm(el.dataset.id ? __('Открыть этот раздел обратно?') : __('Открыть все закрытые разделы?'))) return; API.lockLift(el.dataset.id || null).then(function () { toast(__('Разделы открыты.')); return refresh(); }).catch(fail); },
    billPrice: function () { API.setSectionPrice((document.getElementById('bprice') || {}).value).then(function () { toast(__('Сохранено.')); return refresh(); }).catch(fail); },
    trialSet: function () {
      var gid = (document.getElementById('trg') || {}).value, d = (document.getElementById('trd') || {}).value, secs = [].slice.call(document.querySelectorAll('input[name="trs"]:checked')).map(function (x) { return x.value; });
      if (!gid || !d || !secs.length) return toast(__('Выберите группу, дату и разделы.'));
      API.trialSet(gid, d, secs).then(function () { toast(__('Сохранено.')); return refresh(); }).catch(fail);
    },
    trialDel: function (el) { if (!confirm(__('Убрать пробный доступ у этой группы?'))) return; API.trialSet(el.dataset.g, null).then(refresh).catch(fail); },
    mgrSet: function (el) {
      var on = el.dataset.on === '1', email = on ? (document.getElementById('mgre') || {}).value : el.dataset.email;
      if (!email) return toast(__('Впишите почту.'));
      if (!confirm(on ? __('Сделать менеджером:') + ' ' + email + '?' : __('Снять роль менеджера:') + ' ' + email + '?')) return;
      API.setManager(email, on).then(function () { toast(__('Сохранено.')); return refresh(); }).catch(fail);
    },
    removeFromGroup: function (el) { if (confirm(__('Убрать ученика из группы? Он снова увидит только общий раздел.'))) API.setGroup(el.dataset.id, null).then(refresh).then(function () { if (/#\/view/.test(location.hash)) go('#/admin'); }).catch(fail); },
    decide: function (el) { API.decideLink(el.dataset.id, el.dataset.v).then(refresh).then(function () { toast(el.dataset.v === 'approved' ? __('Доступ подтверждён') : __('Доступ закрыт')); }).catch(fail); },
    actTab: function (el) {
      var k = el.dataset.sec, card = el.closest('.actcard'); localSet('cheminy_act_sec', k);
      card.querySelectorAll('.acttab').forEach(function (b) { b.classList.toggle('on', b.dataset.sec === k); });
      card.querySelectorAll('.actsec').forEach(function (d) { d.hidden = d.dataset.sec !== k; });
    },
    staffPass: function (el) {
      var sid = el.dataset.id, s = pById(sid), al = 'abcdefghjkmnpqrstuvwxyz23456789', sug = '';
      for (var i = 0; i < 8; i++) sug += al.charAt(Math.floor(Math.random() * al.length));
      var pw = prompt(__('Новый пароль для ') + nm(s) + __(' (минимум 8 символов). Можно оставить предложенный:'), sug);
      if (pw == null) return; pw = String(pw).trim();
      if (pw.length < 8) return toast(__('Пароль должен быть не короче 8 символов.'));
      API.staffSetPassword(sid, pw).then(function () {
        var box = document.getElementById('passres');
        if (box) box.innerHTML = '<div class="notice ok" style="margin-top:12px">' + __('Новый пароль для') + ' <b>' + esc(s.email) + '</b>: <code style="font-size:18px;user-select:all">' + esc(pw) + '</code><br><span class="small">' + __('Запишите и передайте ученику — после обновления страницы он больше не покажется.') + '</span></div>';
      }).catch(fail);
    },
    deviceApprove: function (el) { if (confirm(__('Оставить только новое устройство для ') + el.dataset.email + '? ' + __('Остальные устройства сразу перестанут работать.'))) API.deviceApprove(el.dataset.email).then(function () { toast(__('Новое устройство разрешено')); route(); }).catch(fail); },
    deviceAdd: function (el) {
      API.deviceAdd(el.dataset.email, +el.dataset.slot || 2).then(function () { toast(__('Устройство добавлено')); route(); }).catch(devFail);
    },
    deviceDrop: function (el) { if (confirm(__('Убрать устройство') + ' «' + el.dataset.label + '» ' + __('у') + ' ' + el.dataset.email + '?')) API.deviceDrop(el.dataset.email, +el.dataset.slot).then(function () { toast(__('Устройство убрано')); route(); }).catch(devFail); },
    deviceReject: function (el) { API.deviceReject(el.dataset.email).then(function () { toast(__('Запрос отклонён')); route(); }).catch(fail); },
    deviceReset: function (el) { if (confirm(__('Сбросить все устройства у ') + el.dataset.email + '? ' + __('Своим станет следующее устройство, с которого он войдёт.'))) API.deviceReset(el.dataset.email).then(function () { toast(__('Устройство сброшено')); route(); }).catch(fail); },
    accessRevokeSec: function (el) {
      var e = el.dataset.email, sc = el.dataset.sec;
      if (confirm(__('Убрать у ') + e + __(' раздел ') + sc + '?')) API.accessRevoke(e, [sc]).then(function () { toast(__('Раздел убран')); route(); }).catch(fail);
    },
    accessRevokeForm: function (el) {
      var form = el.closest('form'), em = String(form.querySelector('input[name=email]').value || '').trim(), box = document.getElementById('msg');
      var secs = Array.prototype.map.call(form.querySelectorAll('input[name=sec]:checked'), function (x) { return x.value; });
      var say = function (t, cls) { if (box) box.innerHTML = '<div class="notice ' + (cls || 'err') + '">' + esc(t) + '</div>'; };
      var grpMode = form.querySelector('input[name=accwho][value=group]:checked');
      if (grpMode) { if (!secs.length) return say(__('Отметьте разделы, которые нужно убрать.')); return accGroupRun(form, secs, false); }
      if (!/^\S+@\S+\.\S+$/.test(em)) return say(__('Впишите почту.'));
      if (!secs.length) return say(__('Отметьте разделы, которые нужно убрать.'));
      if (!confirm(__('Убрать у ') + em + __(' разделы: ') + secs.join(', ') + '?')) return;
      API.accessRevoke(em, secs).then(function () { toast(__('Доступ убран')); route(); }).catch(function (e) { say(API.niceError(e)); });
    },
    accessRevoke: function (el) { if (confirm(__('Убрать доступ к материалам у ') + el.dataset.email + '?')) API.accessRevoke(el.dataset.email).then(function () { toast(__('Доступ убран')); route(); }).catch(fail); },
    removeTeacher: function (el) { if (confirm(__('Убрать доступ учителя?'))) API.removeTeacher(el.dataset.email).then(refresh).catch(fail); }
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
      (role === 'parent' ? API.checkChildCode(code).then(function (ok) { if (!ok) throw new Error(__('Код ребёнка не найден. Проверьте код в кабинете ученика.')); }) : Promise.resolve()).then(go1).catch(function (e) { msg(esc(API.niceError(e))); });
    },
    forgot: function (f) { API.resetPassword(f.get('email')).then(function () { msg(__('Если такая почта есть, мы отправили на неё письмо со ссылкой.'), 'ok'); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    newpass: function (f) { API.updatePassword(f.get('password')).then(function () { recovery = false; return init(true); }).then(function () { go('#/'); toast(__('Пароль изменён')); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    child: function (f, form) { API.requestChild(f.get('code')).then(refresh).then(function () { toast(__('Запрос отправлен')); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    goal: function (f) {
      var withTimer = !!f.get('timer') && cal.sel >= ymd(new Date());
      API.addGoal({ day: cal.sel, time: f.get('time'), text: f.get('text') }).then(function (id) { return withTimer && id ? API.setGoalTimer(id) : null; }).then(refresh).then(function () { toast(withTimer ? __('Цель добавлена, таймер включён') : __('Цель добавлена')); }).catch(function (e) { var m = document.getElementById('msg4'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    music: function (f) { musicStart(f.get('url')); },
    chgreq: function (f) { API.requestChange({ first: f.get('first'), last: f.get('last'), email: f.get('email') }).then(refresh).then(function () { toast(__('Запрос отправлен администратору')); }).catch(function (e) { var m = document.getElementById('msg9'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    chgpass: function (f, form) { API.changePassword(f.get('old'), f.get('new')).then(function () { form.reset(); var m = document.getElementById('msg10'); if (m) m.innerHTML = __('<div class="notice ok">Пароль изменён.</div>'); }).catch(function (e) { var m = document.getElementById('msg10'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    dmsend: function (f) {
      API.dmSend(dm.cur.id, f.get('text')).then(function () { return API.dmMessages(dm.cur.id); }).then(function (ms) { dm.msgs = ms; dm.threads.forEach(function (t) { if (t.id === dm.cur.id) { t.last_sender = ME.id; } }); return API.dmThreads(); }).then(function (th) { dm.threads = th; dm.cur = th.filter(function (t) { return t.id === dm.cur.id; })[0] || dm.cur; drawMessages(); var i = document.getElementById('dmin'); if (i) i.focus(); })
        .catch(function (e) { var m = document.getElementById('msg8'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; });
    },
    chatsend: function (f) {
      API.sendMessage(grp.gid, f.get('text')).then(function () { return API.loadChat(grp.gid); }).then(function (c) { grp.chat = c; grp.sig = null; grp.prefill = ''; drawGroup(); var i = document.getElementById('chatin'); if (i) i.focus(); })
        .catch(function (e) { var m = document.getElementById('msg7'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; });
    },
    exam: function (f, form) {
      API.saveExam({ id: form.dataset.id || null, group_id: f.get('group_id'), title: f.get('title'), exam_date: f.get('exam_date'), exam_time: f.get('exam_time'), lang: f.get('lang'), minutes: f.get('minutes'), pdf_url: f.get('pdf_url'), closed: parseClosed(f.get('closed')), open: parseOpen(f.get('open')) })
        .then(function () { return refresh(); }).then(function () { go('#/exams'); toast(__('Экзамен сохранён')); }).catch(function (e) { var m = document.getElementById('msg6'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; });
    },
    exsubmit: function (f, form) { exAsk(form.dataset.id); },
    fbmsg: function (f, form) { API.sendFeedback({ kind: 'message', text: f.get('text') }).then(refresh).then(function () { toast(__('Сообщение отправлено администратору')); }).catch(function (e) { var m = document.getElementById('msg1'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    fbidea: function (f) { API.sendFeedback({ kind: 'idea', text: f.get('text'), showName: !!f.get('showname') }).then(refresh).then(function () { toast(__('Спасибо! Идея отправлена')); }).catch(function (e) { var m = document.getElementById('msg2'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    fbprop: function (f) { API.addProposal(f.get('text'), f.get('author')).then(refresh).then(function () { toast(__('Предложение опубликовано')); }).catch(function (e) { var m = document.getElementById('msg3'); if (m) m.innerHTML = '<div class="notice err">' + esc(API.niceError(e)) + '</div>'; }); },
    group: function (f) { API.createGroup(f.get('name')).then(refresh).then(function () { toast(__('Группа создана')); }).catch(function (e) { msg(esc(API.niceError(e))); }); },
    access: function (f, form) {
      var secs = Array.prototype.map.call(form.querySelectorAll('input[name=sec]:checked'), function (x) { return x.value; });
      if (!secs.length) return msg(esc(__('Отметьте хотя бы один раздел.')));
      if (f.get('accwho') === 'group') return accGroupRun(form, secs, true);
      if (!/^\S+@\S+\.\S+$/.test(String(f.get('email') || '').trim())) return msg(esc(__('Впишите почту.')));
      API.accessGrant(f.get('email'), secs).then(function () { toast(__('Доступ открыт')); route(); }).catch(function (e) { msg(esc(API.niceError(e))); });
    },
    teacher: function (f, form) {
      var gids = Array.prototype.map.call(form.querySelectorAll('input[name=g]:checked'), function (x) { return x.value; }), all = !!form.querySelector('input[name=all]:checked');
      if (!all && !gids.length) return msg(__('Выберите группы или «Все группы».'));
      API.addTeacher(f.get('email'), all, gids).then(refresh).then(function () { toast(__('Учитель добавлен')); }).catch(function (e) { msg(esc(API.niceError(e))); });
    }
  };

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ['.subjov', '.mapzoom'].forEach(function (q) { var o = document.querySelector(q); if (o) o.remove(); }); } });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || !acts[el.dataset.act]) return;
    if (el.tagName === 'A' && el.dataset.act !== 'demoLogin') e.preventDefault();
    if (el.dataset.act === 'demoLogin') e.preventDefault();
    acts[el.dataset.act](el, e);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
    var fn = forms[f.dataset.form]; if (fn) fn(new FormData(f), f);
  });
  document.addEventListener('input', function (e) {
    if (ed && e.target.closest && e.target.closest('.exed-card, #exed') && edInput(e.target)) return;
    if (e.target.dataset && e.target.dataset.attc) { var ai = att.absent.indexOf(e.target.dataset.attc); if (e.target.checked && ai >= 0) att.absent.splice(ai, 1); if (!e.target.checked && ai < 0) att.absent.push(e.target.dataset.attc); var cn = document.getElementById('attcnt'), tot = document.querySelectorAll('[data-attc]').length; if (cn) cn.textContent = __('Будет писать: ') + (tot - att.absent.length) + __(' · отсутствуют: ') + att.absent.length; }
    if (e.target.dataset && e.target.dataset.exo != null && exRun) { exRun.o[+e.target.dataset.exo] = e.target.value; try { localStorage.setItem('cheminy_ex_' + ME.id + '_' + exRun.id, JSON.stringify(exRun)); } catch (x) {} exPingSoon(); var nb = document.querySelector('#exnav .cur'); if (nb) nb.classList.toggle('has', !!e.target.value.trim()); return; }
    if (e.target.dataset && e.target.dataset.oq !== undefined && run) {
      var it = run.items[run.cur - 1], arr = run.answers[it.n] || [], k = parseInt(e.target.dataset.oq, 10);
      for (var z = 0; z < it.parts.length; z++) if (arr[z] === undefined) arr[z] = '';
      arr[k] = e.target.value; run.answers[it.n] = arr; saveRun(); refreshSq(); return;
    }
    if (e.target.id === 'fq') { filt.q = e.target.value; var b = document.getElementById('stb'); if (b) b.innerHTML = stBody(); }
    if (e.target.id === 'hfq') { hmon.q = e.target.value; var hb = document.getElementById('hstb'); if (hb) hb.innerHTML = hStBody(); }
  });
  document.addEventListener('change', function (e) {
    if (ed && e.target.closest && e.target.closest('.exed-card, #exed') && edInput(e.target)) return;
    if (e.target.dataset && e.target.dataset.act === 'goalDone') { API.updateGoal(e.target.dataset.id, { done: e.target.checked }).then(refresh).catch(fail); return; }
    if (e.target.dataset && e.target.dataset.ctl != null && rd) {
      var k = +e.target.dataset.ctl, j = +e.target.dataset.j, tt = rd.t || T.filter(function (x) { return x.id === rd.id; })[0], q = tt.test[rd.qs[k]], okk = j === q.a, mm = document.getElementById('ctlmsg' + k);
      rd.ok[k] = okk; if (mm) mm.innerHTML = okk ? __('<span style="color:var(--good)">✓ Верно. ') + (q.e || '') + '</span>' : __('<span style="color:var(--bad,#d14b3a)">Пока неверно, перечитайте тему и попробуйте другой вариант.</span>');
      readUpdate(); return;
    }
    if (e.target.id === 'lkq' && e.target.value.indexOf(' · ') >= 0) { acts.lkAdd(); return; }
    if (e.target.name === 'lkwho') { var one = e.target.value === 'one', lg = document.getElementById('lkGroupF'), ls = document.getElementById('lkStuF'); if (lg) lg.style.display = one ? 'none' : ''; if (ls) ls.style.display = one ? '' : 'none'; return; }
    if (e.target.name === 'accwho') { var on = e.target.value === 'group', gf = document.getElementById('accGroupF'), ef = document.getElementById('accEmailF'); if (gf) gf.style.display = on ? '' : 'none'; if (ef) ef.style.display = on ? 'none' : ''; return; }
    if (e.target.id === 'grpsel') { grp.gid = e.target.value; grp.sig = null; pageGroup(); return; }
    if (e.target.id === 'chatok') { var cg = document.getElementById('chatgo'); if (cg) cg.disabled = !e.target.checked; return; }
    if (e.target.id === 'hideon') { API.setHideOnline(!e.target.checked).then(refresh).catch(fail); return; }
    if (e.target.id === 'jgsel') { jgroup = e.target.value; pageJournal(); return; }
    if (e.target.id === 'hfg' || e.target.id === 'hfs') { if (e.target.id === 'hfg') hmon.g = e.target.value; else hmon.sort = e.target.value; var hb2 = document.getElementById('hstb'); if (hb2) hb2.innerHTML = hStBody(); return; }
    if (e.target.id === 'hsg') { hmon.g = e.target.value; pageHistStats(); return; }
    if (e.target.id === 'hst') { hmon.tid = +e.target.value; pageHistStats(); return; }
    if (e.target.dataset && e.target.dataset.exc != null && exRun) { exRun.c[+e.target.dataset.exc] = e.target.value; try { localStorage.setItem('cheminy_ex_' + ME.id + '_' + exRun.id, JSON.stringify(exRun)); } catch (x) {} exPingSoon(); return; }
    if (e.target.id === 'calchild') { cal.child = e.target.value; pageCalendar(); return; }
    if (e.target.id === 'rulesok') { var sb = document.getElementById('startbtn'); if (sb) sb.disabled = !e.target.checked; }
    if (e.target.id === 'fg') { filt.g = e.target.value; var b = document.getElementById('stb'); if (b) b.innerHTML = stBody(); }
    if (e.target.id === 'fs') { filt.sort = e.target.value; var b2 = document.getElementById('stb'); if (b2) b2.innerHTML = stBody(); }
  });
  ['copy', 'cut', 'contextmenu', 'dragstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.nocopy') && !(e.target.tagName === 'INPUT')) e.preventDefault(); }); });
  cdStart();
  setInterval(dmPoll, 20000);
  /* страница «Экзамены» обновляется сама: ученик сразу видит, что экзамен опубликован или начался */
  setInterval(function () {
    if (!ME || document.hidden || !/^#\/exams$/.test(location.hash)) return;
    API.loadAll().then(function (d) { if (!/^#\/exams$/.test(location.hash)) return; var a = JSON.stringify(d.exams), b = JSON.stringify(D.exams); D = d; ME = d.me; if (a !== b) pageExams(); }).catch(function () {});
  }, 4000);
  /* учитель и администратор получают предупреждения о нарушениях на любой странице, пока идёт экзамен */
  var watchSeen = {};
  setInterval(function () {
    if (!ME || !isStaff() || document.hidden || /^#\/exam\/[^/]+\/live/.test(location.hash)) return;
    D.exams.filter(function (e) { return e.status === 'live'; }).forEach(function (e) {
      API.examLive(e.id).then(function (d) {
        var first = !watchSeen[e.id]; watchSeen[e.id] = watchSeen[e.id] || {};
        d.events.slice().reverse().forEach(function (x) { if (watchSeen[e.id][x.id]) return; watchSeen[e.id][x.id] = 1; if (!first && (x.strike || HIGH[x.kind])) toast('⚠ ' + x.name + ' · ' + esc(e.title) + ': ' + evLabel(x.kind)); });
        if (d.exam.status !== 'live') API.loadAll().then(function (n) { D = n; ME = n.me; }).catch(function () {});
      }).catch(function () {});
    });
  }, 5000);
  /* администратор и учитель сразу узнают, что зарегистрировался новый ученик и что он подтвердил телефон */
  setInterval(function () {
    if (!ME || !isStaff() || document.hidden || /^#\/exam\/[^/]+\/(live|run)/.test(location.hash)) return;
    API.loadAll().then(function (d) {
      var key = 'cheminy_newst_' + d.me.id, prev = null, cur = {}, first;
      try { prev = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {} first = !prev;
      d.profiles.filter(function (p) { return p.role === 'student' && !p.group_id; }).forEach(function (p) {
        cur[p.id] = p.phone_verified_at ? 'ph' : 'reg';
        if (first) return;
        if (!prev[p.id]) toast(__('Новый ученик: ') + nm(p) + (p.phone_verified_at ? __('. Телефон подтверждён.') : __('. Телефон пока не подтверждён.')));
        else if (prev[p.id] === 'reg' && cur[p.id] === 'ph') toast(nm(p) + __(' подтвердил(а) телефон. Можно добавить в группу.'));
      });
      try { localStorage.setItem(key, JSON.stringify(cur)); } catch (e) {}
      var changed = JSON.stringify(cur) !== JSON.stringify(prev || {}); D = d; ME = d.me;
      if (changed && !first && /^#\/admin\/?$/.test(location.hash)) pageAdminStudents();
    }).catch(function () {});
  }, 5000);
  setInterval(function () { if (ME && API.session) API.session().catch(function () {}); }, 60000);
  /* родитель: главная, страница ребёнка и экзамены сами показывают, что экзамен начался или закончился */
  setInterval(function () {
    if (!ME || ME.role !== 'parent' || document.hidden || !/^#\/(exams|child\/[^/]+)?\/?$/.test(location.hash || '#/')) return;
    var sig = function (x) { return x.exams.filter(function (e) { return e.status === 'live'; }).map(function (e) { return e.id; }).join(',') + '|' + (x.examDone || []).length; };
    var before = sig(D);
    API.loadAll().then(function (n) { D = n; ME = n.me; if (sig(n) !== before) route(); }).catch(function () {});
  }, 15000);
  var ready = false;
  window.addEventListener('hashchange', function () { if (ready && !splashOn) route(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) menuClose(); });

  /* смена языка: тексты уже пересобраны (I18N.data), перерисовываем текущую страницу на месте,
     сохраняя прокрутку и то, что человек успел ввести в поля */
  I18N.on(function () {
    T = window.TOPICS; N = T.length; SECS = mkSecs(); MONTHS = mkMonths();
    if (run && run.items) run.items = TS.localize(run.items);
    if (splashOn) { var hn = document.querySelector('.splash .hint'); if (hn) hn.textContent = __('нажмите, чтобы продолжить'); return; }
    if (!ready) return;
    var y = window.scrollY, vals = [], opened = [].map.call($app.querySelectorAll('details'), function (d) { return d.open; });
    $app.querySelectorAll('input,textarea,select').forEach(function (el) {
      var key = el.name || el.id || (el.dataset.oq != null ? 'oq' + el.dataset.oq : ''); if (!key || el.type === 'file') return;
      var f = el.closest('[data-form]'); vals.push({ k: (f ? f.dataset.form : '') + '|' + key, v: el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value, c: el.type === 'checkbox' || el.type === 'radio', r: el.type === 'radio' ? el.value : null });
    });
    keepScroll = true;
    try { route(); } finally { keepScroll = false; }
    /* вернуть введённое и выбранное; если значение отличается от нового «по умолчанию» — заново применить его
       (фильтр формул, поиск, выбор параграфа, переключатели «кому»), чтобы страница не сбрасывалась к началу */
    var redo = [];
    vals.forEach(function (x) {
      $app.querySelectorAll('input,textarea,select').forEach(function (el) {
        var key = el.name || el.id || (el.dataset.oq != null ? 'oq' + el.dataset.oq : ''), f = el.closest('[data-form]');
        if ((f ? f.dataset.form : '') + '|' + key !== x.k || (x.r != null && el.value !== x.r)) return;
        if (x.c) { if (el.checked !== x.v) { el.checked = x.v; if (el.type === 'radio' && x.v) redo.push([el, 'change']); } }
        else if (el.value !== x.v) { el.value = x.v; redo.push([el, el.tagName === 'SELECT' ? 'change' : 'input']); }
      });
    });
    redo.forEach(function (r) { if (r[0].dataset.act) return; try { r[0].dispatchEvent(new Event(r[1], { bubbles: true })); } catch (e) {} });
    /* раскрытые блоки — по порядку; списки, которые дозагружаются позже, идут в конце страницы и не сбивают порядок */
    [].forEach.call($app.querySelectorAll('details'), function (d, i) { if (i < opened.length && d.open !== opened[i]) d.open = opened[i]; });
    var sb = document.getElementById('startbtn'), ok = document.getElementById('rulesok'); if (sb && ok) sb.disabled = !ok.checked;
    window.scrollTo(0, y);
    if (ph) phoneRender();
    dmPoll();
  });

  /* ---------- телефон: прокрутка внутри #app ----------
     Если прокручивается сам документ, мобильный Chrome то прячет, то показывает адресную строку,
     и верх экрана «прыгает». На экранах до 900px прокручиваем контейнер #app — строка браузера стоит на месте.
     Остальной код по-прежнему пользуется window.scrollY / scrollTo / событием scroll — они перенаправлены сюда. */
  (function () {
    var mq = window.matchMedia ? window.matchMedia('(max-width:900px)') : null, el = document.getElementById('app'), on = false;
    var nativeTo = window.scrollTo.bind(window), nativeBy = window.scrollBy.bind(window);
    var desc = Object.getOwnPropertyDescriptor(window, 'scrollY') || Object.getOwnPropertyDescriptor(Window.prototype, 'scrollY');
    var fwd = function () { window.dispatchEvent(new Event('scroll')); };
    function apply() {
      var want = !!(mq && mq.matches && el);
      if (want === on) return;
      var y = on ? el.scrollTop : (window.scrollY || 0);
      on = want;
      document.documentElement.classList.toggle('cscroll', on);
      try {
        if (on) {
          el.addEventListener('scroll', fwd, { passive: true });
          window.scrollTo = function (a, b) { if (a && typeof a === 'object') el.scrollTo(a); else el.scrollTo(a || 0, b || 0); };
          window.scrollBy = function (a, b) { if (a && typeof a === 'object') el.scrollBy(a); else el.scrollBy(a || 0, b || 0); };
          Object.defineProperty(window, 'scrollY', { configurable: true, get: function () { return el.scrollTop; } });
          Object.defineProperty(window, 'pageYOffset', { configurable: true, get: function () { return el.scrollTop; } });
          el.scrollTop = y;
        } else {
          el.removeEventListener('scroll', fwd);
          window.scrollTo = nativeTo; window.scrollBy = nativeBy;
          delete window.scrollY; delete window.pageYOffset;
          if (desc && !('scrollY' in window)) Object.defineProperty(window, 'scrollY', desc);
          nativeTo(0, y);
        }
      } catch (e) {}
    }
    apply();
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply); }
  })();

  /* ---------- запуск ---------- */
  var inited = false;
  function init(again) {
    var p = inited && !again ? Promise.resolve() : API.init();
    return p.then(function () { inited = true; return API.loadAll(); }).then(function (d) { D = d; ME = d.me; });
  }
  API.onRecovery = function () { recovery = true; route(); };
  init().then(function () { ready = true; var ns = false; try { ns = sessionStorage.getItem('cheminy_nosplash') === '1'; sessionStorage.removeItem('cheminy_nosplash'); } catch (e) {} if (recovery || ns) route(); else pageSplash(); }).catch(function (e) {
    $app.innerHTML = __('<div class="loading"><div class="card" style="max-width:480px"><h3>Не удалось запустить сайт</h3><p class="muted">') + esc(API.niceError(e)) + __('</p><button class="btn" onclick="location.reload()">Обновить страницу</button></div></div>');
  });
})();
