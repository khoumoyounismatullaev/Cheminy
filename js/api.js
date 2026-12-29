/*
  Слой данных. Два режима с одинаковыми методами:
  - ДЕМО (config.js пустой): данные в браузере, для показа родителям и учителю на тестовых аккаунтах;
  - SUPABASE (config.js заполнен): настоящие аккаунты, почта, права доступа на стороне базы.
*/
(function () {
  var cfg = window.CHEMINY_CONFIG || {};
  var live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  var API = window.API = { mode: live ? 'supabase' : 'demo', onRecovery: null };
  var NTOP = 5;

  function niceError(err) {
    var m = String((err && err.message) || err || '');
    if (/Invalid login/i.test(m)) return __('Неверная почта или пароль.');
    if (/not confirmed/i.test(m)) return __('Почта ещё не подтверждена. Откройте письмо и нажмите на ссылку в нём.');
    if (/already registered|already been registered/i.test(m)) return __('Эта почта уже зарегистрирована. Попробуйте войти.');
    if (/at least|weak/i.test(m)) return __('Пароль слишком простой. Нужно минимум 8 символов.');
    if (/rate limit|too many|security purposes/i.test(m)) return __('Слишком много попыток или писем. Подождите несколько минут и попробуйте снова.');
    if (/valid email|invalid format/i.test(m)) return __('Проверьте адрес почты.');
    if (/BILL_NOPAY/.test(m)) return __('Онлайн-оплата картой ещё не подключена.');
    if (/BILL_NOPERIOD/.test(m)) return __('Сначала отметьте оплату обучения: с неё начинается период доступа.');
    if (/CHEM_APPROVE/.test(m)) return __('Аккаунт ещё не одобрен администратором.');
    if (/BILL_STAFF/.test(m)) return __('Это может делать только администратор или менеджер.');
    if (/Ученик не найден|Группа не найдена|Запись не найдена/.test(m)) return __('Запись не найдена. Обновите страницу.');
    if (/CHEM_NOUSER|не найден/i.test(m)) return __('Пользователь с такой почтой не найден. Попросите его сначала зарегистрироваться на сайте.');
    if (/CHEM_ADMIN/.test(m)) return __('Это может делать только администратор.');
    if (/Failed to fetch|NetworkError|network/i.test(m)) return __('Нет связи с сервером. Проверьте интернет.');
    if (/Could not find the function|schema cache/i.test(m)) return __('База сайта ещё не обновлена: администратору нужно один раз запустить в Supabase файл supabase/setup_access.sql.');
    if (/topic_ok|violates check constraint/i.test(m)) return __('База сайта ещё не готова для этого раздела: администратору нужно один раз запустить обновление базы (supabase/setup_access.sql).');
    if (/PASS_DENY/.test(m)) return __('Менять пароль можно только ученикам своих групп.');
    if (/PASS_SHORT/.test(m)) return __('Пароль должен быть не короче 8 символов.');
    if (/CHEM_NOREQ/.test(m)) return __('У этого ученика нет запроса на новое устройство: пусть сначала войдёт с него.');
    if (/CHEM_DEVICE/.test(m)) return __('Этот аккаунт привязан к другому устройству. Сохранить результат с этого устройства нельзя.');
    if (/Доступ к теме/.test(m)) return __('Доступ к этой теме закрыт.');
    return m || __('Что-то пошло не так. Попробуйте ещё раз.');
  }
  API.niceError = niceError;

  /* ---------- привязка аккаунта с доступом к одному устройству ----------
     Конфиденциальность: в браузере хранится только случайный ключ (не связан с телефоном, номером, IP);
     на сервер уходит лишь его SHA-256 и грубая подпись «Android · Chrome». Ни IP, ни модели, ни отпечатка браузера. */
  var DEV_KEY = 'cheminy_dev';
  var DEV_RE = /^[0-9a-f]{32,64}$/;
  function devCookie(t) {
    try {
      if (t) { document.cookie = DEV_KEY + '=' + t + ';max-age=315360000;path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : ''); return t; }
      var m = document.cookie.match(new RegExp('(?:^|; )' + DEV_KEY + '=([0-9a-f]{32,64})')); return m ? m[1] : null;
    } catch (e) { return null; }
  }
  var devPersistAsked = false;
  /* ключ устройства: в localStorage и запасная копия в cookie — если одно стёрто, берём из другого */
  function devToken() {
    var t = null; try { t = localStorage.getItem(DEV_KEY); } catch (e) {}
    if (!t || !DEV_RE.test(t)) t = devCookie();
    if (!t || !DEV_RE.test(t)) {
      var a = new Uint8Array(24);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
      t = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }
    try { if (localStorage.getItem(DEV_KEY) !== t) localStorage.setItem(DEV_KEY, t); } catch (e) {}
    if (devCookie() !== t) devCookie(t);
    if (!devPersistAsked) { devPersistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} }
    return t;
  }
  function devHash() {
    var t = devToken();
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(t);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('cheminy-device:' + t)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }, function () { return t; });
  }
  function devLabel() {
    var u = navigator.userAgent || '';
    var os = /Android/.test(u) ? 'Android' : /iPhone|iPad|iPod/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac OS X|Macintosh/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : '?';
    var br = /Telegram/i.test(u) ? 'Telegram' : /Instagram/.test(u) ? 'Instagram' : /FBAN|FBAV/.test(u) ? 'Facebook' : /MiuiBrowser/.test(u) ? 'Mi Browser' : /; wv\)/.test(u) ? 'WebView' : /YaBrowser/.test(u) ? 'Яндекс' : /Edg\//.test(u) ? 'Edge' : /OPR\/|Opera/.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : '?';
    return os + ' · ' + br;
  }
  API.devLabel = devLabel;
  /* сайт открыт во встроенном браузере приложения (Telegram, Instagram…) — у него своя память, отдельная от Chrome */
  API.inApp = function () { var u = navigator.userAgent || ''; return /Telegram|Instagram|FBAN|FBAV|; wv\)/i.test(u); };
  /* правило одно для демо и базы: админ и учитель — без привязки; ученик привязывается при первом входе;
     закрываем вход с чужого устройства, только если ему открыт доступ к материалам */
  function devDecide(p, bound, hash, label) {
    if (!p || p.role !== 'student') return { st: 'ok' };
    if (!bound) return { st: 'bind' };
    if (bound.device_hash === hash || (bound.device2_hash && bound.device2_hash === hash)) return { st: 'ok' };
    if (!(p.chem_access || []).length) return { st: 'ok' };
    var plat = String(label || '').split(' · ')[0], since = Date.now() - 30 * 864e5;
    var recent = (bound.swaps || []).filter(function (s) { return Date.parse(s) > since; }).length;
    if (plat && plat !== '?' && recent < 3) {
      var m1 = String(bound.label || '').split(' · ')[0] === plat, m2 = !!bound.device2_hash && String(bound.label2 || '').split(' · ')[0] === plat;
      var slot = m1 && m2 ? (Date.parse(bound.last_seen || bound.bound_at) <= Date.parse(bound.last2_seen || bound.bound2_at) ? 1 : 2) : m1 ? 1 : m2 ? 2 : 0;
      if (slot) return { st: 'swap', slot: slot };
    }
    return { st: 'blocked', label: bound.label + (bound.label2 ? ' / ' + bound.label2 : '') };
  }

  /* ====================== ДЕМО ====================== */
  function demoApi() {
    var KEY = 'cheminy_demo_v5', mem = null;
    var ago = function (d, h) { return new Date(Date.now() - d * 864e5 - (h || 0) * 36e5).toISOString(); };
    var uid = function () { return 'd' + Math.random().toString(36).slice(2, 10); };

    function dstr(n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function seed() {
      var g = 'g105';
      var P = function (id, role, f, l, mail, extra) {
        return Object.assign({ id: id, role: role, first_name: f, last_name: l, email: mail, group_id: null, teacher_all: false, parent_code: null, last_seen: null, created_at: ago(20) }, extra || {});
      };
      var db = {
        session: null,
        groups: [{ id: g, name: '105', created_at: ago(20) }],
        profiles: [
          P('adm', 'admin', __('Хумоюн'), __('И.'), 'humoyun@demo.cheminy', { last_seen: ago(0, 1) }),
          P('tch', 'teacher', __('Нодира'), __('Каримова'), 'teacher@demo.cheminy', { last_seen: ago(1) }),
          P('s1', 'student', __('Айдана'), __('Каримова'), 'aidana@demo.cheminy', { group_id: g, parent_code: 'AID7K2', last_seen: ago(1), history_access: true }),
          P('s2', 'student', __('Рустам'), __('Каюмов'), 'rustam@demo.cheminy', { group_id: g, parent_code: 'RUS4M9', last_seen: ago(3) }),
          P('s3', 'student', __('Мария'), __('Ким'), 'maria@demo.cheminy', { group_id: g, parent_code: 'MAR8Q3', last_seen: ago(9) }),
          P('s4', 'student', __('Дилноза'), __('Расулова'), 'dilnoza@demo.cheminy', { parent_code: 'DIL5X6', last_seen: ago(0, 3) }),
          P('s5', 'student', __('Жасур'), __('Турсунов'), 'jasur@demo.cheminy', { parent_code: 'JAS3P8', last_seen: ago(0, 6), phone: '+998901234567', phone_verified_at: ago(0, 5), chem_access: ['A'] }),
          P('s6', 'student', __('Шахзода'), __('Алиева'), 'shahzoda@demo.cheminy', { parent_code: 'SHA2T5', last_seen: ago(0, 1), approved_at: null, created_at: ago(0, 2) }),
          P('mgr', 'manager', __('Малика'), __('Юсупова'), 'manager@demo.cheminy', { last_seen: ago(0, 4) }),
          P('p1', 'parent', __('Гульнара'), __('Каримова'), 'gulnara@demo.cheminy', { last_seen: ago(2) }),
          P('p2', 'parent', __('Бахтиёр'), __('Каримов'), 'bahtiyor@demo.cheminy', { last_seen: ago(0, 2) })
        ],
        teacher_groups: [{ teacher_id: 'tch', group_id: g }],
        invites: [],
        links: [
          { id: 'l1', parent_id: 'p1', student_id: 's1', status: 'approved', created_at: ago(10) },
          { id: 'l2', parent_id: 'p2', student_id: 's1', status: 'pending', created_at: ago(0, 2) }
        ],
        reads: [
          { user_id: 's1', topic_id: 1, opened_at: ago(12), read_at: ago(12) }, { user_id: 's1', topic_id: 2, opened_at: ago(8), read_at: ago(8) },
          { user_id: 's1', topic_id: 3, opened_at: ago(3), read_at: ago(3) },
          { user_id: 's2', topic_id: 1, opened_at: ago(6), read_at: ago(6) }, { user_id: 's2', topic_id: 2, opened_at: ago(3), read_at: null }
        ],
        settings: { test_minutes: 70 },
        feedback: [
          { id: 'f1', user_id: 's2', kind: 'idea', text: __('Добавить таблицу Менделеева с цветами по блокам в каждую тему.'), author: __('Рустам Каюмов'), proposal: true, status: 'new', created_at: ago(2) },
          { id: 'f2', user_id: 's1', kind: 'message', text: __('Здравствуйте! Не получается открыть тему 3 с телефона.'), author: __('Айдана Каримова'), proposal: false, status: 'new', created_at: ago(0, 5) }
        ],
        exams: [
          { id: 'x1', group_id: g, teacher_id: 'tch', title: __('Контрольная: строение атома'), exam_date: dstr(-6), exam_time: '15:00', minutes: 40, pdf_url: '', n_closed: 6, n_open: 2, published: true, created_at: ago(8) },
          { id: 'x2', group_id: g, teacher_id: 'tch', title: __('Экзамен: периодический закон'), exam_date: dstr(3), exam_time: '16:00', minutes: 60, pdf_url: '', n_closed: 5, n_open: 1, published: false, created_at: ago(1) }
        ],
        exam_keys: { x1: { closed: ['A', 'C', 'B', 'D', 'A', 'B'], open: [['3'], ['1s2 2s2 2p6', '1s²2s²2p⁶']] }, x2: { closed: ['B', 'B', 'A', 'C', 'D'], open: [['16']] } },
        exam_attempts: [
          { id: 'xa1', exam_id: 'x1', user_id: 's1', answers: { c: ['A', 'C', 'B', 'A', 'A', 'B'], o: ['3', '1s2 2s2 2p6'] }, score: 7, total: 8, started_at: ago(7, 1), finished_at: ago(7), detail: null },
          { id: 'xa2', exam_id: 'x1', user_id: 's2', answers: { c: ['A', 'B', 'B', 'D', 'C', 'B'], o: ['2', ''] }, score: 4, total: 8, started_at: ago(7, 1), finished_at: ago(7), detail: null },
          { id: 'xa3', exam_id: 'x1', user_id: 's3', answers: { c: ['B', 'A', 'C', 'D', 'C', 'A'], o: ['', ''] }, score: 1, total: 8, started_at: ago(7, 1), finished_at: ago(7), detail: null }
        ],
        dm_threads: [
          { id: 'd1', kind: 'teacher', user_id: 's1', peer_id: 'tch', last_at: ago(0, 2), created_at: ago(0, 3) },
          { id: 'd2', kind: 'admin', user_id: 's1', peer_id: null, last_at: ago(0, 6), created_at: ago(0, 6) }
        ],
        dm_messages: [
          { id: 'dm1', thread_id: 'd1', sender_id: 's1', author: __('Айдана Каримова'), author_role: 'student', text: __('Здравствуйте! Можно ли пересдать тест по теме 2?'), created_at: ago(0, 3) },
          { id: 'dm2', thread_id: 'd1', sender_id: 'tch', author: __('Нодира Каримова'), author_role: 'teacher', text: __('Да, пересдавайте, лучшая попытка сохранится.'), created_at: ago(0, 2) },
          { id: 'dm3', thread_id: 'd2', sender_id: 's1', author: __('Айдана Каримова'), author_role: 'student', text: __('Здравствуйте! Не открывается тема 3 с телефона.'), created_at: ago(0, 6) }
        ],
        messages: [
          { id: 'm1', group_id: g, user_id: 'tch', author: __('Нодира Каримова'), author_role: 'teacher', avatar: null, text: __('Добрый день! В пятницу контрольная по строению атома, повторите темы 1 и 2.'), reported: false, created_at: ago(0, 5) },
          { id: 'm2', group_id: g, user_id: 's2', author: __('Рустам Каюмов'), author_role: 'student', avatar: null, text: __('Здравствуйте, а на сколько минут контрольная?'), reported: false, created_at: ago(0, 4) },
          { id: 'm3', group_id: g, user_id: 'tch', author: __('Нодира Каримова'), author_role: 'teacher', avatar: null, text: __('На 40 минут.'), reported: false, created_at: ago(0, 4) }
        ],
        mutes: [],
        goals: [
          { id: 'g1', user_id: 's1', day: dstr(2), time: '18:00', text: __('Прочитать тему 4 и пройти тест'), done: false, timer: false, created_at: ago(1) },
          { id: 'g2', user_id: 's1', day: dstr(5), time: '', text: __('Повторить квантовые числа'), done: false, timer: false, created_at: ago(1) }
        ],
        votes: [{ idea_id: 'f1', user_id: 's1', v: 1 }, { idea_id: 'f1', user_id: 's3', v: 1 }],
        results: [
          { id: 'r1', user_id: 's1', topic_id: 1, score: 54, total: 80, started_at: ago(12, 1), finished_at: ago(12), duration_sec: 3410, limit_min: 70, detail: null, created_at: ago(12) },
          { id: 'r2', user_id: 's1', topic_id: 1, score: 67, total: 80, started_at: ago(11, 1), finished_at: ago(11), duration_sec: 3860, limit_min: 70, detail: null, created_at: ago(11) },
          { id: 'r3', user_id: 's1', topic_id: 2, score: 49, total: 80, started_at: ago(8, 1), finished_at: ago(8), duration_sec: 4020, limit_min: 70, detail: null, created_at: ago(8) },
          { id: 'r4', user_id: 's2', topic_id: 1, score: 21, total: 80, started_at: ago(6, 1), finished_at: ago(6), duration_sec: 2500, limit_min: 70, detail: null, created_at: ago(6) }
        ]
      };
      return db;
    }
    /* Демо-данные общие для всего браузера, а вошедший пользователь свой в каждой вкладке: так в одном браузере можно открыть две вкладки (учитель и ученик) и увидеть всё вживую. */
    var lastRaw = null;
    function load() {
      var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {}
      if (mem && (raw === lastRaw || raw == null)) return mem;
      if (raw) { try { mem = JSON.parse(raw); lastRaw = raw; } catch (e) {} }
      if (!mem) mem = seed();
      if (!mem.settings) mem.settings = { test_minutes: 70 };
      if (!mem.feedback) { mem.feedback = []; mem.votes = []; }
      if (!mem.goals) mem.goals = [];
      if (!mem.changes) mem.changes = [];
      if (!mem.dm_threads) { mem.dm_threads = []; mem.dm_messages = []; }
      if (!mem.messages) { mem.messages = []; mem.mutes = []; }
      if (!mem.exams) { mem.exams = []; mem.exam_keys = {}; mem.exam_attempts = []; }
      if (!mem.exam_events) mem.exam_events = [];
      if (!mem.exam_live) mem.exam_live = {};
      if (!mem.acad_posts) mem.acad_posts = [{ id: 'ap1', author_id: 'tch', author: 'Нодира Каримова', blk: 'inorg', title: 'Почему медный купорос синий, а безводный сульфат меди белый', dek: 'Разбираем на уроке: вода как лиганд, расщепление d-орбиталей и опыт с нагреванием кристаллов.', body: '## Опыт\nНагрейте в пробирке несколько кристаллов CuSO₄·5H₂O. Синие кристаллы белеют, на стенках появляются капли воды. Добавьте каплю воды к белому порошку — снова синий цвет и **нагревание**.\n\n## Объяснение\nВ медном купоросе ион Cu²⁺ окружён молекулами воды. Они расщепляют d-орбитали, и ион поглощает оранжево-красный свет — мы видим синий. Без воды окружение — сульфат-ионы, расщепление меньше, поглощение уходит в инфракрасную область.\n\n- Тот же опыт — тест на воду в IGCSE.\n- Подробнее — статья о кристаллическом поле.', sources: 'Housecroft, Sharpe — Inorganic Chemistry.', status: 'approved', review_note: '', reviewed_by: 'adm', published_at: ago(3), created_at: ago(5), updated_at: ago(3) }];
      if (!mem.acad_comments) mem.acad_comments = [];
      if (!mem.subs || !mem.deliveries || (mem.tuition && mem.tuition[0] && !mem.tuition[0].ends_at)) billSeed(mem);
      mem.exams.forEach(exNorm);
      return mem;
    }
    /* оплаты и активность (демо): подписки на разделы, оплата обучения, пробный доступ групп */
    function billSeed(db) {
      var add = function (p) { if (!db.profiles.some(function (x) { return x.id === p.id; })) db.profiles.push(p); };
      add({ id: 's6', role: 'student', first_name: __('Шахзода'), last_name: __('Алиева'), email: 'shahzoda@demo.cheminy', group_id: null, teacher_all: false, parent_code: 'SHA2T5', last_seen: ago(0, 1), approved_at: null, created_at: ago(0, 2) });
      add({ id: 'mgr', role: 'manager', first_name: __('Малика'), last_name: __('Юсупова'), email: 'manager@demo.cheminy', group_id: null, teacher_all: false, parent_code: null, last_seen: ago(0, 4), created_at: ago(20) });
      var d = function (n) { return new Date(Date.now() + n * 864e5).toISOString(); };
      var tu = function (id, sid, ago_, amount) { var st = dayOf(-ago_); return { id: id, user_id: sid, paid_on: st, starts_on: st, ends_at: periodEnd(st), amount: amount, method: 'cash', note: '', created_by: 'mgr', created_at: d(-ago_) }; };
      db.tuition = [tu('tu1', 's1', 27, 600000), tu('tu2', 's2', 32, 600000), tu('tu3', 's3', 5, 600000)];
      db.subs = [
        { id: 'sb1', user_id: 's1', sec: 'A', starts_at: d(-27), ends_at: db.tuition[0].ends_at, amount: 60000, source: 'manager', tuition_id: 'tu1', method: 'cash', note: '', created_by: 'mgr', created_at: d(-27), canceled_at: null },
        { id: 'sb2', user_id: 's2', sec: 'A', starts_at: d(-32), ends_at: db.tuition[1].ends_at, amount: 60000, source: 'manager', tuition_id: 'tu2', method: 'cash', note: '', created_by: 'mgr', created_at: d(-32), canceled_at: null },
        { id: 'sb3', user_id: 's3', sec: 'C', starts_at: d(-5), ends_at: db.tuition[2].ends_at, amount: 60000, source: 'manager', tuition_id: 'tu3', method: 'card', note: '', created_by: 'mgr', created_at: d(-5), canceled_at: null }
      ];
      db.trials = []; db.price = 60000; db.sessions = []; db.pages = []; db.bill_log = [];
      /* у кого в демо подключён Telegram (подтвердили номер через бота) */
      db.profiles.forEach(function (p, i) { if (['s1', 's3', 'mgr', 'p1'].indexOf(p.id) >= 0) p.tg_chat_id = 9000 + i; });
      /* пример хронологии ученика s1: вчера два входа */
      var at = function (dayAgo, h, m) { var x = new Date(); x.setDate(x.getDate() - dayAgo); x.setHours(h, m, 0, 0); return x.toISOString(); };
      db.sessions = [{ id: 'as1', user_id: 's1', started_at: at(1, 15, 2), last_at: at(1, 15, 41), ended_at: at(1, 15, 41), active_sec: 2100, device: 'iPhone · Safari' }, { id: 'as2', user_id: 's1', started_at: at(1, 20, 10), last_at: at(1, 20, 33), ended_at: null, active_sec: 1200, device: 'Windows · Chrome' }];
      db.events = [['as1', 1, 15, 2, '#/'], ['as1', 1, 15, 3, '#/topic/5'], ['as1', 1, 15, 24, '#/topic/5/test'], ['as1', 1, 15, 33, '#/topic/6'], ['as2', 1, 20, 10, '#/'], ['as2', 1, 20, 11, '#/formulas'], ['as2', 1, 20, 19, '#/topic/2/test']].map(function (e) { return { user_id: 's1', session_id: e[0], at: at(e[1], e[2], e[3]), page: e[4] }; });
      db.pages = [{ user_id: 's1', day: at(1, 12, 0).slice(0, 10), page: '#/topic/5', sec: 'A', topic_id: 5, seconds: 1260, last_at: at(1, 15, 24) }, { user_id: 's1', day: at(1, 12, 0).slice(0, 10), page: '#/topic/5/test', sec: 'A', topic_id: 5, seconds: 540, last_at: at(1, 15, 33) }, { user_id: 's1', day: at(1, 12, 0).slice(0, 10), page: '#/formulas', sec: '', topic_id: null, seconds: 480, last_at: at(1, 20, 19) }];
      var dl = function (id, uid_, about, txt, sent, ack, err) { return { id: id, user_id: uid_, about: about, chat: err ? null : 1, text: txt, created_at: d(sent), sent_at: d(sent), error: err || null, acked_at: ack ? d(sent + 0.01) : null }; };
      db.deliveries = [
        dl(1, 's1', 's1', '📅 Осталось 5 дн. Оплата: 600 000 сум.', -2, true),
        dl(2, 'p1', 's1', '👨‍👩‍👧 Айдана Каримова: 📅 Осталось 5 дн.', -2, false, 'no_telegram'),
        dl(3, 'mgr', 's1', '📅 Осталось 5 дн. Айдана Каримова.', -2, true),
        dl(4, 's2', 's2', '🔒 Период оплаты закончился, доступ закрыт.', -1, false)
      ];
      db.notes = [{ id: 'nt1', user_id: 's2', author_id: 'mgr', text: __('Мама просила звонить после 18:00.'), created_at: d(-4) }];
    }
    /* период оплаты: 30 дней с даты начала, по времени Ташкента */
    function dayOf(n) { var t = new Date(Date.now() + 5 * 3600e3 + n * 864e5); return t.toISOString().slice(0, 10); }
    function startTs(day) { return new Date(day + 'T00:00:00+05:00').getTime(); }
    function periodEnd(day) { return new Date(startTs(day) + 30 * 864e5).toISOString(); }
    function periodOf(db, sid) {
      var now = Date.now(), today = dayOf(0);
      return (db.tuition || []).filter(function (t) { return t.user_id === sid && !t.deleted_at && new Date(t.ends_at).getTime() > now; })
        .sort(function (a, b) { var x = a.starts_on <= today, y = b.starts_on <= today; return x !== y ? (x ? -1 : 1) : (a.starts_on < b.starts_on ? -1 : 1); })[0] || null;
    }
    function accOf(db, p) {
      var subs = {}, lim = Date.now() - 60 * 864e5;
      (db.subs || []).forEach(function (x) {
        if (x.user_id !== p.id || x.canceled_at || new Date(x.ends_at).getTime() < lim) return;
        var c = subs[x.sec] || (subs[x.sec] = { sec: x.sec, starts_at: x.starts_at, until: x.ends_at });
        if (x.ends_at > c.until) c.until = x.ends_at; if (x.starts_at < c.starts_at) c.starts_at = x.starts_at;
      });
      var t = (db.trials || []).filter(function (x) { return x.group_id && x.group_id === p.group_id; })[0];
      var pr = (db.tuition || []).filter(function (x) { return x.user_id === p.id && !x.deleted_at && new Date(x.ends_at).getTime() > Date.now() - 30 * 864e5; })
        .sort(function (a, b) { var n = Date.now(), x = a.starts_on <= dayOf(0) && new Date(a.ends_at).getTime() > n, y = b.starts_on <= dayOf(0) && new Date(b.ends_at).getTime() > n; return x !== y ? (x ? -1 : 1) : (a.ends_at < b.ends_at ? 1 : -1); })[0];
      var lk = p.role !== 'student' ? [] : (db.locks || []).filter(function (l) { return !l.lifted_at && (!l.until || l.until >= dayOf(0)) && (l.user_id ? l.user_id === p.id : (!l.group_id || l.group_id === p.group_id)); }).map(function (l) { return { secs: l.secs, until: l.until }; });
      return { locks: lk, period: pr ? { paid_on: pr.paid_on, starts_on: pr.starts_on, ends_at: pr.ends_at, amount: pr.amount, method: pr.method } : null, approved: p.approved_at !== null || p.role !== 'student', subs: Object.keys(subs).sort().map(function (k) { return subs[k]; }), trial: t ? { until: t.until, secs: t.secs } : null, tg: !!p.tg_chat_id };
    }
    function billStaff(m) { return !!m && (m.role === 'admin' || m.role === 'manager'); }
    function billLog(db, m, uid_, action, detail) { db.bill_log.push({ at: new Date().toISOString(), actor: m.id, user_id: uid_, action: action, detail: detail || null }); }
    function exNorm(e) {
      if (!e.status) e.status = e.published ? 'ended' : 'draft';
      if (!e.lang) e.lang = 'ru';
      if (!e.absent) e.absent = [];
      if (e.extra_min == null) e.extra_min = 0;
      return e;
    }
    function exEnds(e) { return e.started_at ? new Date(e.started_at).getTime() + ((e.minutes || 0) + (e.extra_min || 0)) * 60000 : 0; }
    /* экзамен заканчивается сам, когда вышло время (небольшой запас на отправку ответов) */
    function exTick(db) { var ch = false; db.exams.forEach(function (e) { if (e.status === 'live' && Date.now() > exEnds(e) + 60000) { e.status = 'ended'; ch = true; } }); if (ch) save(); }
    function save() { try { lastRaw = JSON.stringify(mem); localStorage.setItem(KEY, lastRaw); } catch (e) {} }
    function sidOf(db) { var s = null; try { s = sessionStorage.getItem('cheminy_sid'); } catch (e) {} return s != null ? (s || null) : db.session; }
    function setSess(db, id) { db.session = id; try { sessionStorage.setItem('cheminy_sid', id || ''); } catch (e) {} }
    function me(db) { var sid = sidOf(db); return db.profiles.filter(function (p) { return p.id === sid; })[0] || null; }
    function ok(v) { return Promise.resolve(v); }
    function fail(m) { return Promise.reject(new Error(m)); }
    function genCode(db) {
      var ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c;
      do { c = ''; for (var i = 0; i < 6; i++) c += ch[Math.floor(Math.random() * ch.length)]; }
      while (db.profiles.some(function (p) { return p.parent_code === c; }));
      return c;
    }
    function teacherGroups(db, t) {
      return t.teacher_all ? db.groups.map(function (g) { return g.id; }) : db.teacher_groups.filter(function (x) { return x.teacher_id === t.id; }).map(function (x) { return x.group_id; });
    }

    var A = {};
    A.init = function () { return ok(); };
    A.session = function () {
      var db = load(), m = me(db);
      if (m) { m.last_seen = new Date().toISOString(); save(); }
      return ok(m ? JSON.parse(JSON.stringify(m)) : null);
    };
    function hashPw(mail, pw) {
      var data = new TextEncoder().encode('cheminy-local:' + pw);
      return crypto.subtle.digest('SHA-256', data).then(function (buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    }
    A.signIn = function (email, pw) {
      var mail = String(email).trim().toLowerCase();
      return hashPw(mail, String(pw || '')).then(function (h) {
        var db = load(), m = db.profiles.filter(function (p) { return p.email === mail; })[0];
        if (!m || !db.creds || db.creds[m.id] !== h) throw new Error(__('Неверная почта или пароль.'));
        setSess(db, m.id); save();
      });
    };
    A.loginAs = function (id) { var db = load(); setSess(db, id); save(); return ok(); };
    A.signUp = function (o) {
      var mail0 = String(o.email).trim().toLowerCase();
      if (String(o.password || '').length < 8) return fail(__('Пароль: минимум 8 символов.'));
      return hashPw(mail0, String(o.password)).then(function (h) { return A.signUp0(o, h); });
    };
    A.signUp0 = function (o, h) {
      var db = load(), mail = String(o.email).trim().toLowerCase();
      if (db.profiles.some(function (p) { return p.email === mail; })) return fail(__('Эта почта уже зарегистрирована. Попробуйте войти.'));
      var role = o.role === 'parent' ? 'parent' : 'student', sid = null;
      if (role === 'parent' && o.childCode) {
        var st = db.profiles.filter(function (p) { return p.role === 'student' && p.parent_code === String(o.childCode).trim().toUpperCase(); })[0];
        if (!st) return fail(__('Код ребёнка не найден. Проверьте код в кабинете ученика.'));
        sid = st.id;
      }
      var id = uid(), p = { id: id, role: role, first_name: o.first, last_name: o.last, email: mail, group_id: null, teacher_all: false, parent_code: role === 'student' ? genCode(db) : null, last_seen: new Date().toISOString(), created_at: new Date().toISOString() };
      var inv = db.invites.filter(function (i) { return i.email === mail; })[0];
      if (inv) { p.role = 'teacher'; p.parent_code = null; p.teacher_all = inv.all_groups; inv.group_ids.forEach(function (g) { db.teacher_groups.push({ teacher_id: id, group_id: g }); }); db.invites = db.invites.filter(function (i) { return i !== inv; }); }
      if (p.role === 'student') p.approved_at = null;
      db.profiles.push(p);
      if (sid) db.links.push({ id: uid(), parent_id: id, student_id: sid, status: 'pending', created_at: new Date().toISOString() });
      if (!db.creds) db.creds = {}; db.creds[id] = h;
      setSess(db, id); save();
      return ok({ needConfirm: false });
    };
    A.checkChildCode = function (code) {
      var db = load(); return ok(db.profiles.some(function (p) { return p.role === 'student' && p.parent_code === String(code).trim().toUpperCase(); }));
    };
    A.signOut = function () { var db = load(); setSess(db, null); save(); return ok(); };
    A.resetPassword = function () { return fail(__('Письма пока не отправляются: почта сайта ещё не подключена.')); };
    A.updatePassword = function () { return ok(); };

    A.loadAll = function () {
      var db = load(), m = me(db), out = { me: m, profiles: [], groups: [], links: [], reads: [], results: [], teacherGroups: [], invites: [], settings: { test_minutes: db.settings.test_minutes, test_offline: db.settings.test_offline !== false }, feedback: [], votes: [], goals: [], exams: [], examAttempts: [], examDone: [], journal: [], changes: [] };
      if (!m) return ok(out);
      if (!db.devices) db.devices = {};
      var dv = devDecide(m, db.devices[m.id], devToken(), devLabel());
      if (dv.st === 'swap') {
        var sw = db.devices[m.id], now = new Date().toISOString();
        if (dv.slot === 1) { sw.device_hash = devToken(); sw.label = devLabel(); sw.bound_at = sw.last_seen = now; }
        else { sw.device2_hash = devToken(); sw.label2 = devLabel(); sw.bound2_at = sw.last2_seen = now; }
        sw.pending_hash = sw.pending_label = sw.pending_at = null; sw.swaps = [now].concat(sw.swaps || []).slice(0, 10); save(); dv = { st: 'ok' };
      }
      if (dv.st === 'bind') { db.devices[m.id] = { device_hash: devToken(), label: devLabel(), bound_at: new Date().toISOString(), last_seen: new Date().toISOString() }; save(); }
      else if (dv.st === 'ok' && db.devices[m.id] && db.devices[m.id].device_hash === devToken()) db.devices[m.id].last_seen = new Date().toISOString();
      else if (dv.st === 'ok' && db.devices[m.id] && db.devices[m.id].device2_hash === devToken()) db.devices[m.id].last2_seen = new Date().toISOString();
      if (dv.st === 'blocked') { var bd = db.devices[m.id]; if (bd.pending_hash !== devToken()) { bd.pending_hash = devToken(); bd.pending_label = devLabel(); bd.pending_at = new Date().toISOString(); save(); } out.me = JSON.parse(JSON.stringify(m)); out.me.device_blocked = true; out.me.device_label = dv.label; return ok(out); }
      out.changes = m.role === 'admin' ? db.changes : db.changes.filter(function (c) { return c.user_id === m.id; });
      out.feedback = m.role === 'admin' ? db.feedback : db.feedback.filter(function (f) { return f.user_id === m.id || f.proposal; });
      out.votes = db.votes;
      var studentIds = [], parentIds = [];
      if (m.role === 'admin') {
        out.profiles = db.profiles; out.groups = db.groups; out.links = db.links; out.reads = db.reads; out.results = db.results; out.teacherGroups = db.teacher_groups; out.invites = db.invites;
      } else if (m.role === 'teacher') {
        var gids = teacherGroups(db, m);
        out.groups = db.groups.filter(function (g) { return gids.indexOf(g.id) >= 0; });
        studentIds = db.profiles.filter(function (p) { return p.role === 'student' && p.group_id && gids.indexOf(p.group_id) >= 0; }).map(function (p) { return p.id; });
        out.links = db.links.filter(function (l) { return studentIds.indexOf(l.student_id) >= 0; });
        parentIds = out.links.map(function (l) { return l.parent_id; });
        out.profiles = db.profiles.filter(function (p) { return p.id === m.id || studentIds.indexOf(p.id) >= 0 || parentIds.indexOf(p.id) >= 0 || (p.role === 'student' && !p.group_id); });
        out.teacherGroups = db.teacher_groups.filter(function (x) { return x.teacher_id === m.id; });
      } else if (m.role === 'manager') {
        out.profiles = db.profiles.filter(function (p) { return p.id === m.id || p.role === 'student' || p.role === 'parent' || p.role === 'manager'; });
        out.groups = db.groups; out.links = db.links; studentIds = out.profiles.filter(function (p) { return p.role === 'student'; }).map(function (p) { return p.id; });
      } else if (m.role === 'parent') {
        out.links = db.links.filter(function (l) { return l.parent_id === m.id; });
        studentIds = out.links.filter(function (l) { return l.status === 'approved'; }).map(function (l) { return l.student_id; });
        out.profiles = db.profiles.filter(function (p) { return p.id === m.id || studentIds.indexOf(p.id) >= 0; });
        out.groups = db.groups.filter(function (g) { return out.profiles.some(function (p) { return p.group_id === g.id; }); });
      } else {
        studentIds = [m.id]; out.profiles = [m];
        out.groups = db.groups.filter(function (g) { return g.id === m.group_id; });
      }
      out.goals = db.goals.filter(function (g) { return g.user_id === m.id || (m.role === 'parent' && studentIds.indexOf(g.user_id) >= 0); });
      if (m.role !== 'admin') {
        var vis = studentIds.concat([m.id]);
        out.reads = db.reads.filter(function (r) { return vis.indexOf(r.user_id) >= 0; });
        out.results = db.results.filter(function (r) { return vis.indexOf(r.user_id) >= 0; });
      }
      var xg = m.role === 'admin' ? db.groups.map(function (g) { return g.id; }) : m.role === 'teacher' ? teacherGroups(db, m) : m.role === 'student' ? [m.group_id] : db.profiles.filter(function (p) { return studentIds.indexOf(p.id) >= 0; }).map(function (p) { return p.group_id; });
      var staff = m.role === 'admin' || m.role === 'teacher', seeIds = staff ? db.profiles.map(function (p) { return p.id; }) : studentIds.concat([m.id]);
      exTick(db);
      out.exams = db.exams.filter(function (e) { return xg.indexOf(e.group_id) >= 0; }).map(function (e) {
        var c = Object.assign({}, e); if (!staff) c.absent = (e.absent || []).filter(function (x) { return seeIds.indexOf(x) >= 0; });
        if (e.started_at) c.ends_at = new Date(exEnds(e)).toISOString(); c.now = new Date().toISOString(); return c;
      });
      db.exam_attempts.forEach(function (a) { if (!a.detail) { var e = db.exams.filter(function (x) { return x.id === a.exam_id; })[0]; if (e) gradeExam(e, db.exam_keys[e.id], a); } });
      var pubIds = db.exams.filter(function (e) { return e.published; }).map(function (e) { return e.id; });
      out.examDone = db.exam_attempts.filter(function (a) { return seeIds.indexOf(a.user_id) >= 0 && out.exams.some(function (e) { return e.id === a.exam_id; }); }).map(function (a) { return { exam_id: a.exam_id, user_id: a.user_id }; });
      out.examAttempts = db.exam_attempts.filter(function (a) { return seeIds.indexOf(a.user_id) >= 0 && out.exams.some(function (e) { return e.id === a.exam_id; }) && (staff || pubIds.indexOf(a.exam_id) >= 0); });
      out.journal = db.exam_attempts.filter(function (a) { return pubIds.indexOf(a.exam_id) >= 0 && out.exams.some(function (e) { return e.id === a.exam_id; }); }).map(function (a) { var p = db.profiles.filter(function (x) { return x.id === a.user_id; })[0] || {}; return { exam_id: a.exam_id, user_id: a.user_id, pct: a.total ? Math.round(a.score * 1000 / a.total) / 10 : 0, name: ((p.first_name || '') + ' ' + (p.last_name || '')).trim(), avatar: p.avatar || null, group_id: p.group_id }; });
      db.exams.forEach(function (e) {
        if (!e.published || !out.exams.some(function (x) { return x.id === e.id; })) return;
        (e.absent || []).forEach(function (uid) { var p = db.profiles.filter(function (x) { return x.id === uid; })[0]; if (!p) return; out.journal.push({ exam_id: e.id, user_id: uid, pct: 0, absent: true, name: ((p.first_name || '') + ' ' + (p.last_name || '')).trim(), avatar: p.avatar || null, group_id: p.group_id }); });
      });
      out.me = Object.assign({}, out.me, { acc: accOf(db, m) });
      if (m.role === 'student') out.tuition = (db.tuition || []).filter(function (t) { return t.user_id === m.id && !t.deleted_at; }).sort(function (a, b) { return a.starts_on < b.starts_on ? 1 : -1; });
      if (billStaff(m)) out.bill = { subs: db.subs, tuition: db.tuition.filter(function (t) { return !t.deleted_at; }), trials: db.trials, price: db.price, notes: (db.notes || []).filter(function (n) { return !n.deleted_at; }), orders: db.orders || [], locks: (db.locks || []).filter(function (l) { return !l.lifted_at && (!l.until || l.until >= dayOf(0)); }), pay: !!db.pay, deliveries: db.deliveries || [], tg: !!m.tg_chat_id, tgUsers: db.profiles.filter(function (p) { return p.tg_chat_id; }).map(function (p) { return p.id; }),
        log: m.role === 'admin' ? db.bill_log.map(function (l, i) { var a = db.profiles.filter(function (p) { return p.id === l.actor; })[0], u = db.profiles.filter(function (p) { return p.id === l.user_id; })[0]; return Object.assign({ id: i + 1, actor_name: a ? (a.first_name + ' ' + a.last_name).trim() : '', actor_role: a ? a.role : null, user_name: u ? (u.first_name + ' ' + u.last_name).trim() : '' }, l); }).reverse().slice(0, 400) : [],
        tuition_del: m.role === 'admin' ? db.tuition.filter(function (t) { return t.deleted_at; }).map(function (t) { var a = db.profiles.filter(function (p) { return p.id === t.deleted_by; })[0]; return Object.assign({ deleted_by_name: a ? (a.first_name + ' ' + a.last_name).trim() : '' }, t); }) : [] };
      return ok(JSON.parse(JSON.stringify(out)));
    };
    function stOf(db, id) { return db.profiles.filter(function (p) { return p.id === id && p.role === 'student'; })[0]; }
    A.approveStudent = function (sid, on) {
      var db = load(), m = me(db), s_ = stOf(db, sid); if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); if (!s_) return fail(__('Ученик не найден.'));
      s_.approved_at = on === false ? null : (s_.approved_at || new Date().toISOString()); billLog(db, m, sid, on === false ? 'unapprove' : 'approve'); save(); return ok();
    };
    var METHODS = ['cash', 'card', 'transfer', 'uzum', 'other'];
    /* заказ разделов: оплата картой на счёт владельца; доступ открывается после подтверждения оплаты */
    A.lockSet = function (groups, secs, until, note, users) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Закрывать разделы может только администратор.'));
      secs = (secs || []).filter(function (x) { return 'ABCDE'.indexOf(x) >= 0; }); if (!secs.length) return fail(__('Выберите раздел.'));
      if (!db.locks) db.locks = [];
      var add = function (g, u) { db.locks.push({ id: uid(), group_id: g, user_id: u || null, secs: secs, until: until || null, note: String(note || '').slice(0, 200), created_by: m.id, created_at: new Date().toISOString(), lifted_at: null }); };
      if (users && users.length) users.forEach(function (u) { add(null, u); }); else (groups && groups.length ? groups : [null]).forEach(function (g) { add(g); });
      save(); return ok();
    };
    /* закрыть без срока: доступ убирается, данные по разделам удаляются. В демо кодовое слово — DEMO (настоящее хранится только в базе) */
    A.lockPurge = function (groups, users, secs, word, note) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Закрывать разделы может только администратор.'));
      if (word !== 'DEMO') return fail(__('Неверное кодовое слово'));
      secs = (secs || []).filter(function (x) { return 'ABCDE'.indexOf(x) >= 0; }); if (!secs.length) return fail(__('Выберите раздел.'));
      var st = db.profiles.filter(function (p) { return p.role === 'student' && (users && users.length ? users.indexOf(p.id) >= 0 : !(groups && groups.length) || groups.indexOf(p.group_id) >= 0); }), ids = st.map(function (p) { return p.id; });
      var hit = function (t) { return (secs.indexOf('A') >= 0 && t >= 1 && t <= 63) || (secs.indexOf('C') >= 0 && t > 200 && t < 300) || (secs.indexOf('B') >= 0 && t > 300 && t < 400) || (secs.indexOf('E') >= 0 && t > 400 && t < 500); };
      st.forEach(function (p) { p.chem_access = (p.chem_access || []).filter(function (x) { return secs.indexOf(x) < 0; }); });
      db.reads = (db.reads || []).filter(function (r) { return !(ids.indexOf(r.user_id) >= 0 && hit(r.topic_id)); });
      db.results = (db.results || []).filter(function (r) { return !(ids.indexOf(r.user_id) >= 0 && hit(r.topic_id)); });
      (db.subs || []).forEach(function (x) { if (ids.indexOf(x.user_id) >= 0 && secs.indexOf(x.sec) >= 0 && !x.canceled_at) x.canceled_at = new Date().toISOString(); });
      save(); return ok(ids.length);
    };
    A.lockLift = function (id) { var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Открывать разделы может только администратор.')); (db.locks || []).forEach(function (l) { if (!l.lifted_at && (!id || l.id === id)) l.lifted_at = new Date().toISOString(); }); save(); return ok(); };
    A.orderCreate = function (sid, secs, method) {
      var db = load(), m = me(db), s_ = stOf(db, sid), cash = method === 'cash'; if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); if (!s_) return fail(__('Ученик не найден.'));
      if (!cash && !db.pay) return fail(__('Онлайн-оплата картой ещё не подключена.'));
      secs = (secs || []).filter(function (x) { return 'ABCDE'.indexOf(x) >= 0; }); if (!secs.length) return fail(__('Выберите раздел.'));
      var t = periodOf(db, sid); if (!t) return fail(__('Сначала отметьте оплату обучения: с неё начинается период доступа.'));
      var end = new Date(t.ends_at).getTime(), need = secs.filter(function (sec) { return !db.subs.some(function (x) { return x.user_id === sid && x.sec === sec && !x.canceled_at && new Date(x.ends_at).getTime() >= end; }); });
      if (!need.length) return fail(__('Эти разделы уже открыты до конца периода.'));
      var st = Math.max(Date.now(), startTs(t.starts_on)), days = Math.max(1, Math.min(30, Math.ceil((end - st) / 864e5))), per = Math.round(db.price * days / 30);
      if (!db.orders) db.orders = [];
      if (db.orders.some(function (x) { return x.user_id === sid && x.status === 'pending' && x.secs.some(function (k) { return need.indexOf(k) >= 0; }); })) return fail(__('По этим разделам уже есть заказ, который ждёт оплаты или подтверждения.'));
      var o = { id: uid(), user_id: sid, tuition_id: t.id, secs: need, days: days, per: per, total: per * need.length, status: 'pending', provider: cash ? 'cash' : 'manual', pay_method: cash ? 'cash' : 'card', created_by: m.id, created_at: new Date().toISOString() };
      db.orders.push(o); billLog(db, m, sid, 'order_create', { id: o.id, total: o.total, secs: need, method: o.pay_method }); save();
      if (cash && m.role === 'admin') return A.orderConfirm(o.id).then(function () { return Object.assign(o, { status: 'paid' }); });
      return ok(o);
    };
    A.orderCashDecide = function (id, yes) {
      var db = load(), m = me(db), o = (db.orders || []).filter(function (x) { return x.id === id; })[0];
      if (!m || m.role !== 'admin') return fail(__('Подтвердить наличные может только администратор.'));
      if (!o || o.pay_method !== 'cash') return fail(__('Заказ не найден или уже обработан.'));
      if (yes) return A.orderConfirm(id);
      if (o.status !== 'pending') return fail(__('Заказ не найден или уже обработан.'));
      o.status = 'rejected'; o.decided_by = m.id; o.decided_at = new Date().toISOString(); billLog(db, m, o.user_id, 'order_reject', { id: id, total: o.total, secs: o.secs }); save(); return ok();
    };
    A.orderConfirm = function (id) {
      var db = load(), m = me(db), o = (db.orders || []).filter(function (x) { return x.id === id; })[0];
      if (!m || m.role !== 'admin') return fail(__('Оплату подтверждает только администратор.')); if (!o || !(o.status === 'pending' || (o.status === 'rejected' && o.pay_method === 'cash'))) return fail(__('Заказ не найден или уже обработан.'));
      var t = db.tuition.filter(function (x) { return x.id === o.tuition_id && !x.deleted_at; })[0]; if (!t || new Date(t.ends_at).getTime() <= Date.now()) return fail(__('Период оплаты этого заказа уже закончился.'));
      o.secs.forEach(function (sec) {
        if (db.subs.some(function (x) { return x.user_id === o.user_id && x.sec === sec && !x.canceled_at && x.ends_at >= t.ends_at; })) return;
        db.subs.push({ id: uid(), user_id: o.user_id, sec: sec, starts_at: new Date(Math.max(Date.now(), startTs(t.starts_on))).toISOString(), ends_at: t.ends_at, amount: o.per, source: 'admin', tuition_id: t.id, method: o.pay_method === 'cash' ? 'cash' : 'card', note: '', created_by: m.id, created_at: new Date().toISOString(), canceled_at: null });
      });
      o.status = 'paid'; o.paid_at = new Date().toISOString(); o.confirmed_by = m.id; if (o.pay_method === 'cash') { o.decided_by = m.id; o.decided_at = o.paid_at; } billLog(db, m, o.user_id, 'order_pay', { id: id, total: o.total, secs: o.secs, provider: o.provider }); save(); return ok();
    };
    A.orderCancel = function (id) {
      var db = load(), m = me(db), o = (db.orders || []).filter(function (x) { return x.id === id; })[0];
      if (!billStaff(m) || !o || o.status !== 'pending' || (o.created_by !== m.id && m.role !== 'admin')) return fail(__('Отменить можно только свой неоплаченный заказ.'));
      o.status = 'canceled'; save(); return ok();
    };
    A.subCancel = function (id) { var db = load(), m = me(db), x = db.subs.filter(function (y) { return y.id === id; })[0]; if (!m || m.role !== 'admin') return fail(__('Отменить оплату может только администратор.')); if (x) x.canceled_at = new Date().toISOString(); save(); return ok(); };
    A.tuitionAdd = function (sid, start, amount, method, note) {
      var db = load(), m = me(db); if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); if (!stOf(db, sid)) return fail(__('Ученик не найден.'));
      amount = parseInt(amount, 10); if (!(amount >= 0)) return fail(__('Укажите сумму.')); start = /^\d{4}-\d{2}-\d{2}$/.test(start || '') ? start : dayOf(0);
      db.tuition.push({ id: uid(), user_id: sid, paid_on: dayOf(0), starts_on: start, ends_at: periodEnd(start), amount: amount, method: METHODS.indexOf(method) >= 0 ? method : 'other', note: String(note || '').slice(0, 300), created_by: m.id, created_at: new Date().toISOString() });
      billLog(db, m, sid, 'tuition_add', { amount: amount, start: start || dayOf(0) }); save(); return ok();
    };
    A.tuitionUpdate = function (id, start, amount, method, note) {
      var db = load(), m = me(db), t = db.tuition.filter(function (x) { return x.id === id && !x.deleted_at; })[0]; if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); if (!t) return fail(__('Запись не найдена. Обновите страницу.'));
      amount = parseInt(amount, 10); if (!(amount >= 0)) return fail(__('Укажите сумму.'));
      var old = JSON.parse(JSON.stringify(t));
      if (/^\d{4}-\d{2}-\d{2}$/.test(start || '')) { t.starts_on = start; t.ends_at = periodEnd(start); }
      t.amount = amount; if (METHODS.indexOf(method) >= 0) t.method = method; t.note = String(note || '').slice(0, 300); t.updated_by = m.id; t.updated_at = new Date().toISOString();
      db.subs.forEach(function (x) { if (x.tuition_id === id && !x.canceled_at) x.ends_at = t.ends_at; });
      billLog(db, m, t.user_id, 'tuition_update', { id: id, old: old, amount: amount, start: start }); save(); return ok();
    };
    A.tuitionDelete = function (id) {
      var db = load(), m = me(db), x = db.tuition.filter(function (y) { return y.id === id && !y.deleted_at; })[0];
      if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); if (!x) return fail(__('Запись не найдена. Обновите страницу.'));
      var old = JSON.parse(JSON.stringify(x)); x.deleted_at = new Date().toISOString(); x.deleted_by = m.id;
      db.subs.forEach(function (z) { if (z.tuition_id === id && !z.canceled_at) z.canceled_at = x.deleted_at; });
      billLog(db, m, x.user_id, 'tuition_delete', { id: id, old: old }); save(); return ok();
    };
    A.tuitionRestore = function (id) {
      var db = load(), m = me(db), x = db.tuition.filter(function (y) { return y.id === id && y.deleted_at; })[0];
      if (!m || m.role !== 'admin') return fail(__('Восстановить оплату может только администратор.')); if (!x) return fail(__('Запись не найдена. Обновите страницу.'));
      db.subs.forEach(function (z) { if (z.tuition_id === id && z.canceled_at === x.deleted_at) z.canceled_at = null; });
      x.deleted_at = null; x.deleted_by = null; billLog(db, m, x.user_id, 'tuition_restore', { id: id }); save(); return ok();
    };
    A.trialSet = function (gid, until, secs) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Пробный доступ задаёт только администратор.'));
      db.trials = db.trials.filter(function (t) { return t.group_id !== gid; }); if (until) db.trials.push({ group_id: gid, until: until, secs: secs || ['A', 'B', 'C', 'E'] }); save(); return ok();
    };
    A.setSectionPrice = function (v) { var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Цену меняет только администратор.')); v = parseInt(v, 10); if (!(v >= 0)) return fail(__('Неверная цена.')); db.price = v; save(); return ok(); };
    A.setManager = function (email, on) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Только администратор.'));
      var p = db.profiles.filter(function (x) { return x.email === String(email || '').trim().toLowerCase() && ['student', 'manager', 'parent'].indexOf(x.role) >= 0; })[0];
      if (!p) return fail(__('Пользователь с такой почтой не найден (или это учитель/администратор).'));
      p.role = on === false ? 'student' : 'manager'; p.group_id = null; save(); return ok();
    };
    A.tgLinkStart = function () { return ok({ token: 'Ldemo', bot: 'cheminy_bot', demo: true }); };
    A.noteAdd = function (sid, text) { var db = load(), m = me(db); if (!billStaff(m)) return fail(__('Только администратор или менеджер.')); text = String(text || '').trim(); if (!text) return fail(__('Напишите текст заметки.')); if (!db.notes) db.notes = []; db.notes.push({ id: uid(), user_id: sid, author_id: m.id, text: text.slice(0, 2000), created_at: new Date().toISOString() }); save(); return ok(); };
    A.noteDelete = function (id) { var db = load(), m = me(db), n = (db.notes || []).filter(function (x) { return x.id === id; })[0]; if (!n || !billStaff(m) || (n.author_id !== m.id && m.role !== 'admin')) return fail(__('Удалить можно только свою заметку.')); n.deleted_at = new Date().toISOString(); save(); return ok(); };
    A.actSession = function (dev) { var db = load(), m = me(db); if (!m) return ok(null); dev = String(dev || '').slice(0, 60);
      var open = db.sessions.filter(function (x) { return x.user_id === m.id && !x.ended_at && x.device === dev && Date.now() - new Date(x.last_at).getTime() < 600000; })[0];
      if (open) { open.last_at = new Date().toISOString(); save(); return ok(open.id); }
      db.sessions.forEach(function (x) { if (x.user_id === m.id && !x.ended_at) x.ended_at = x.last_at; });
      var id = uid(); db.sessions.push({ id: id, user_id: m.id, started_at: new Date().toISOString(), last_at: new Date().toISOString(), ended_at: null, active_sec: 0, device: String(dev || '').slice(0, 60) }); if (db.sessions.length > 400) db.sessions.splice(0, db.sessions.length - 400); save(); return ok(id); };
    A.actPush = function (sess, items) {
      var db = load(), m = me(db); if (!m) return ok(); var day = new Date().toISOString().slice(0, 10), tot = 0;
      (items || []).forEach(function (it) {
        var sec_ = Math.min(Math.max(+it.s || 0, 0), 120); if (!sec_ || !it.page || tot + sec_ > 600) return; tot += sec_;
        var r = db.pages.filter(function (x) { return x.user_id === m.id && x.day === day && x.page === it.page; })[0];
        if (!r) { r = { user_id: m.id, day: day, page: String(it.page).slice(0, 80), sec: it.sec || null, topic_id: it.tid || null, seconds: 0 }; db.pages.push(r); }
        r.seconds += sec_; r.last_at = new Date().toISOString();
      });
      var ss = db.sessions.filter(function (x) { return x.id === sess && x.user_id === m.id; })[0]; if (ss) { ss.last_at = new Date().toISOString(); ss.active_sec += tot; }
      save(); return ok();
    };
    A.setLang = function () { return ok(); };
    A.actEvent = function (sess, page) {
      var db = load(), m = me(db); if (!m || !page) return ok(); if (!db.events) db.events = [];
      var l = db.events.filter(function (x) { return x.user_id === m.id; }).slice(-1)[0], now = Date.now();
      if (l && l.page === page && now - new Date(l.at).getTime() < 600000) return ok();
      if (l && now - new Date(l.at).getTime() < 2000) { l.page = String(page).slice(0, 80); l.at = new Date().toISOString(); save(); return ok(); }
      db.events.push({ user_id: m.id, session_id: sess, at: new Date().toISOString(), page: String(page).slice(0, 80) }); if (db.events.length > 3000) db.events.splice(0, db.events.length - 3000);
      var ss = db.sessions.filter(function (x) { return x.id === sess && x.user_id === m.id; })[0]; if (ss && !ss.ended_at) ss.last_at = new Date().toISOString();
      save(); return ok();
    };
    A.actEnd = function (sess) { var db = load(), m = me(db), ss = m && db.sessions.filter(function (x) { return x.id === sess && x.user_id === m.id; })[0]; if (ss && !ss.ended_at) { ss.ended_at = ss.last_at = new Date().toISOString(); save(); } return ok(); };
    A.actGet = function (sid) {
      var db = load(), m = me(db); if (!m || ['admin', 'teacher', 'manager'].indexOf(m.role) < 0) return fail(__('Нет доступа.'));
      var lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), lim14 = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10), pg = {}, days = {};
      db.pages.filter(function (x) { return x.user_id === sid && x.day > lim; }).forEach(function (x) {
        var c = pg[x.page] || (pg[x.page] = { page: x.page, sec: x.sec, topic_id: x.topic_id, seconds: 0, last_at: x.last_at }); c.seconds += x.seconds; if (x.last_at > c.last_at) c.last_at = x.last_at;
        if (x.day > lim14) days[x.day] = (days[x.day] || 0) + x.seconds;
      });
      return ok(JSON.parse(JSON.stringify({
        sessions: db.sessions.filter(function (x) { return x.user_id === sid; }).sort(function (a, b) { return a.started_at < b.started_at ? 1 : -1; }).slice(0, 30),
        events: (db.events || []).filter(function (x) { return x.user_id === sid && Date.now() - new Date(x.at).getTime() < 14 * 864e5; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 400),
        pages: Object.keys(pg).map(function (k) { return pg[k]; }).sort(function (a, b) { return b.seconds - a.seconds; }).slice(0, 60),
        days: Object.keys(days).sort().map(function (k) { return { day: k, seconds: days[k] }; })
      })));
    };

    /* баллы и номер вопроса по месту среди закрытых (c) или открытых (o); у старых экзаменов всё по 1 баллу */
    function exMeta(e) { var r = { c: [], o: [] }; if (e.qmeta && e.qmeta.length) e.qmeta.forEach(function (m, i) { (m.t === 'c' ? r.c : r.o).push({ p: +m.p > 0 ? +m.p : 1, q: i + 1 }); }); else { for (var i = 0; i < e.n_closed; i++) r.c.push({ p: 1, q: i + 1 }); for (var j = 0; j < e.n_open; j++) r.o.push({ p: 1, q: e.n_closed + j + 1 }); } return r; }
    function gradeExam(e, key, a) {
      var det = [], sc = 0, tot = 0, T = window.TESTS, M = exMeta(e), i; key = key || { closed: [], open: [] };
      for (i = 0; i < e.n_closed; i++) { var mc = M.c[i] || { p: 1, q: i + 1 }, g = String((a.answers.c || [])[i] || '').toUpperCase(), c = key.closed[i] || '', okc = !!g && g === String(c).toUpperCase(); tot += mc.p; if (okc) sc += mc.p; det.push({ k: 'c', n: i + 1, q: mc.q, given: g, correct: c, ok: okc, p: mc.p, got: okc ? mc.p : 0 }); }
      for (i = 0; i < e.n_open; i++) { var mo = M.o[i] || { p: 1, q: e.n_closed + i + 1 }, go = (a.answers.o || [])[i] || '', acc = key.open[i] || [], oko = !!String(go).trim() && T.matches(go, acc); tot += mo.p; if (oko) sc += mo.p; det.push({ k: 'o', n: i + 1, q: mo.q, given: go, correct: acc[0] || '', ok: oko, p: mo.p, got: oko ? mo.p : 0 }); }
      a.detail = det; a.score = sc; a.total = tot; return a;
    }
    function exSum(d) { return d.reduce(function (s, x) { return s + (x.got != null ? +x.got : (x.ok ? 1 : 0)); }, 0); }
    A.saveExam = function (o) {
      var db = load(), m = me(db), title = String(o.title || '').trim();
      if (!m || (m.role !== 'teacher' && m.role !== 'admin')) return fail(__('Нет доступа.'));
      if (!title) return fail(__('Введите название.')); if (!o.group_id) return fail(__('Выберите группу.'));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.exam_date || '')) return fail(__('Укажите дату.'));
      var e = o.id && db.exams.filter(function (x) { return x.id === o.id; })[0];
      if (e && (e.published || e.status === 'live')) return fail(__('Экзамен сейчас менять нельзя.'));
      if (!e) { e = { id: uid(), teacher_id: m.id, published: false, status: 'draft', absent: [], extra_min: 0, created_at: new Date().toISOString() }; db.exams.push(e); }
      var ls = (o.langs || [o.lang]).filter(function (l) { return ['uz', 'ru', 'en'].indexOf(l) >= 0; }); if (!ls.length) ls = ['ru'];
      e.langs = ls; e.lang = ls[0]; e.qmeta = o.qmeta || null; e.shuffle_q = !!o.shuffle_q; e.shuffle_o = !!o.shuffle_o; e.offline = !!o.offline;
      e.group_id = o.group_id; e.title = title.slice(0, 120); e.exam_date = o.exam_date; e.exam_time = o.exam_time || ''; e.minutes = Math.max(5, Math.min(300, parseInt(o.minutes, 10) || 70)); e.pdf_url = '';
      e.n_closed = o.closed.length; e.n_open = o.open.length; db.exam_keys[e.id] = { closed: o.closed, open: o.open };
      db.exam_questions = db.exam_questions || {}; db.exam_questions[e.id] = o.items || [];
      save(); return ok(e.id);
    };
    A.getExamQuestions = function (id) {
      var db = load(), m = me(db), e = db.exams.filter(function (x) { return x.id === id; })[0]; if (!m || !e) return fail(__('Нет доступа.'));
      var staff = m.role === 'admin' || m.role === 'teacher';
      if (!staff && (m.role !== 'student' || m.group_id !== e.group_id || ['live', 'ended'].indexOf(e.status) < 0 || (e.absent || []).indexOf(m.id) >= 0)) return fail(__('Нет доступа.'));
      return ok(JSON.parse(JSON.stringify((db.exam_questions || {})[id] || [])));
    };
    A.getExamKey = function (id) { var db = load(), m = me(db); if (!m || (m.role !== 'teacher' && m.role !== 'admin')) return fail(__('Нет доступа.')); return ok(db.exam_keys[id] || { closed: [], open: [] }); };
    A.deleteExam = function (id) { var db = load(); db.exams = db.exams.filter(function (e) { return e.id !== id; }); db.exam_attempts = db.exam_attempts.filter(function (a) { return a.exam_id !== id; }); delete db.exam_keys[id]; save(); return ok(); };
    A.publishExam = function (id, on) { var db = load(), e = db.exams.filter(function (x) { return x.id === id; })[0]; if (e) e.published = !!on; save(); return ok(); };
    function exOf(db, id) { return db.exams.filter(function (x) { return x.id === id; })[0]; }
    function exStaff(db, m, e) { return m && e && (m.role === 'admin' || (m.role === 'teacher' && teacherGroups(db, m).indexOf(e.group_id) >= 0)); }
    function nmOf(p) { return ((p.first_name || '') + ' ' + (p.last_name || '')).trim(); }
    /* публикация: экзамен появляется у учеников группы, у учителя открывается перекличка (по умолчанию все отмечены) */
    A.announceExam = function (id) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      if (e.status !== 'draft') return fail(__('Экзамен уже опубликован.'));
      e.status = 'scheduled'; e.absent = []; e.att_saved = false; save(); return ok();
    };
    A.saveAttendance = function (id, absent) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      if (e.status !== 'scheduled' && e.status !== 'live') return fail(__('Перекличку можно менять до конца экзамена.'));
      var inGroup = db.profiles.filter(function (p) { return p.role === 'student' && p.group_id === e.group_id; }).map(function (p) { return p.id; });
      e.absent = (absent || []).filter(function (x) { return inGroup.indexOf(x) >= 0; }); e.att_saved = true; save(); return ok();
    };
    A.startExam = function (id) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      if (e.status !== 'scheduled') return fail(__('Экзамен нельзя начать.')); if (!e.att_saved) return fail(__('Сначала сохраните перекличку.'));
      e.status = 'live'; e.started_at = new Date().toISOString(); db.exam_events = db.exam_events.filter(function (x) { return x.exam_id !== id; });
      Object.keys(db.exam_live).forEach(function (k) { if (k.indexOf(id + ':') === 0) delete db.exam_live[k]; }); save(); return ok();
    };
    A.endExam = function (id) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      if (e.status !== 'live') return fail(__('Экзамен не идёт.')); e.status = 'ended'; save(); return ok();
    };
    A.extendExam = function (id, min) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      if (e.status !== 'live') return fail(__('Экзамен не идёт.')); e.extra_min = Math.max(0, Math.min(120, (e.extra_min || 0) + (parseInt(min, 10) || 0))); save(); return ok();
    };
    A.terminateStudent = function (id, uid) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      var k = id + ':' + uid; db.exam_live[k] = Object.assign(db.exam_live[k] || { user_id: uid }, { terminated: true }); save(); return ok();
    };
    /* ученик раз в несколько секунд сообщает «я онлайн», сколько ответил и сколько нарушений; в ответ получает состояние экзамена */
    A.examPing = function (id, o) {
      var db = load(), m = me(db), e = exOf(db, id); if (!m || !e) return fail(__('Нет доступа.')); exTick(db);
      var k = id + ':' + m.id, r = db.exam_live[k] || (db.exam_live[k] = { user_id: m.id });
      if (m.role === 'student' && e.group_id === m.group_id) {
        r.last_seen = new Date().toISOString(); r.answered = (o && o.answered) | 0; r.strikes = Math.max(r.strikes || 0, (o && o.strikes) | 0); if (r.strikes >= 3) r.terminated = true; r.state = (o && o.state) || 'writing'; r.fs = !!(o && o.fs);
        if (o && o.answers && e.status === 'live') { r.answers = cleanAns(e, o.answers); r.answers_at = r.last_seen; }
        save();
      }
      return ok({ status: e.status, ends_at: e.started_at ? new Date(exEnds(e)).toISOString() : null, now: new Date().toISOString(), terminated: !!r.terminated, strikes: r.strikes || 0, absent: (e.absent || []).indexOf(m.id) >= 0 });
    };
    /* текущие ответы ученика в безопасном виде: буквы A–E и текст до 200 символов */
    function cleanAns(e, a) {
      var c = [], o = [], i;
      for (i = 0; i < e.n_closed; i++) { var L = String((a.c || [])[i] || '').toUpperCase(); c.push(/^[A-Z]$/.test(L) ? L : ''); }
      for (i = 0; i < e.n_open; i++) o.push(String((a.o || [])[i] || '').slice(0, 200));
      return { c: c, o: o };
    }
    function attOf(db, id, uid) { return db.exam_attempts.filter(function (a) { return a.exam_id === id && a.user_id === uid; })[0]; }
    /* наблюдение за одним учеником: учитель группы, администратор или подтверждённый родитель; без ключа ответов */
    A.examWatch = function (id, sid) {
      var db = load(), m = me(db), e = exOf(db, id), s = db.profiles.filter(function (p) { return p.id === sid; })[0]; if (e) exTick(db);
      var parent = m && m.role === 'parent' && db.links.some(function (l) { return l.parent_id === m.id && l.student_id === sid && l.status === 'approved'; });
      if (!e || !s || s.role !== 'student' || s.group_id !== e.group_id || e.status === 'draft' || !(exStaff(db, m, e) || parent)) return fail(__('Нет доступа.'));
      var l = db.exam_live[id + ':' + sid] || {}, t = attOf(db, id, sid);
      return ok(JSON.parse(JSON.stringify({
        exam: { id: e.id, title: e.title, status: e.status, n_closed: e.n_closed, n_open: e.n_open, minutes: e.minutes, extra_min: e.extra_min || 0, lang: e.lang, langs: e.langs || null, qmeta: e.qmeta || null, exam_date: e.exam_date, started_at: e.started_at || null, ends_at: e.started_at ? new Date(exEnds(e)).toISOString() : null, now: new Date().toISOString() },
        student: { id: s.id, name: nmOf(s), avatar: s.avatar || null }, absent: (e.absent || []).indexOf(sid) >= 0, done: !!t,
        online: !!l.last_seen && Date.now() - new Date(l.last_seen).getTime() < 15000, seen: l.last_seen || null, answered: l.answered || 0, strikes: l.strikes || 0, terminated: !!l.terminated,
        answers: (t && t.answers) || l.answers || {}, answers_at: l.answers_at || null })));
    };
    A.examEvent = function (id, kind, detail, strike) {
      var db = load(), m = me(db), e = exOf(db, id); if (!m || !e || m.role !== 'student') return ok();
      db.exam_events.push({ id: uid(), exam_id: id, user_id: m.id, kind: String(kind).slice(0, 40), detail: String(detail || '').slice(0, 200), strike: !!strike, at: new Date().toISOString() });
      if (db.exam_events.length > 3000) db.exam_events.splice(0, 500); save(); return ok();
    };
    A.examLive = function (id) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.')); exTick(db);
      var names = {}, rows = db.profiles.filter(function (p) { return p.role === 'student' && p.group_id === e.group_id; }).map(function (p) {
        names[p.id] = nmOf(p); var l = db.exam_live[id + ':' + p.id] || {}, done = db.exam_attempts.some(function (a) { return a.exam_id === id && a.user_id === p.id; });
        var evs = db.exam_events.filter(function (x) { return x.exam_id === id && x.user_id === p.id; });
        return { user_id: p.id, name: nmOf(p), avatar: p.avatar || null, absent: (e.absent || []).indexOf(p.id) >= 0, done: done, online: !!l.last_seen && Date.now() - new Date(l.last_seen).getTime() < 15000, seen: l.last_seen || null, answered: l.answered || 0, strikes: l.strikes || 0, fs: !!l.fs, terminated: !!l.terminated, state: l.state || '', events: evs.length,
          answers: (attOf(db, id, p.id) || {}).answers || l.answers || {}, answers_at: l.answers_at || null };
      });
      var evs = db.exam_events.filter(function (x) { return x.exam_id === id; }).slice(-300).reverse().map(function (x) { return Object.assign({ name: names[x.user_id] || '—' }, x); });
      return ok(JSON.parse(JSON.stringify({ exam: Object.assign({}, e, { ends_at: e.started_at ? new Date(exEnds(e)).toISOString() : null, now: new Date().toISOString() }), key: db.exam_keys[id] || null, rows: rows, events: evs })));
    };
    A.examEvents = function (id) {
      var db = load(), m = me(db), e = exOf(db, id); if (!exStaff(db, m, e)) return fail(__('Нет доступа.'));
      return ok(JSON.parse(JSON.stringify(db.exam_events.filter(function (x) { return x.exam_id === id; }))));
    };
    A.submitExam = function (id, answers, started) {
      var db = load(), m = me(db), e = db.exams.filter(function (x) { return x.id === id; })[0]; exTick(db);
      if (!m || m.role !== 'student' || !e || e.group_id !== m.group_id) return fail(__('Нет доступа.'));
      if (e.status !== 'live') return fail(__('Экзамен уже закрыт.'));
      if ((e.absent || []).indexOf(m.id) >= 0) return fail(__('Вы отмечены как отсутствующий.'));
      if (db.exam_attempts.some(function (a) { return a.exam_id === id && a.user_id === m.id; })) return fail(__('Вы уже сдали этот экзамен.'));
      var a = gradeExam(e, db.exam_keys[id], { id: uid(), exam_id: id, user_id: m.id, answers: answers, started_at: e.started_at || started, finished_at: new Date().toISOString() });
      db.exam_attempts.push(a); save(); return ok(a.id);
    };
    function chatOK(db, m, gid) { return m && gid && (m.role === 'admin' || (m.role === 'teacher' && teacherGroups(db, m).indexOf(gid) >= 0) || (m.role === 'student' && m.group_id === gid)); }
    A.requestChange = function (o) {
      var db = load(), m = me(db), f = String(o.first || '').trim(), l = String(o.last || '').trim(), e = String(o.email || '').trim().toLowerCase();
      if (!m) return fail(__('Войдите в аккаунт.')); if (!f || !l) return fail(__('Введите имя и фамилию.')); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return fail(__('Проверьте адрес почты.'));
      if (f === m.first_name && l === m.last_name && e === m.email) return fail(__('Вы ничего не изменили.'));
      if (db.changes.some(function (c) { return c.user_id === m.id && c.status === 'pending'; })) return fail(__('Предыдущий запрос ещё не рассмотрен.'));
      var last = db.changes.filter(function (c) { return c.user_id === m.id && c.status !== 'rejected'; }).pop();
      if (last && Date.now() - new Date(last.created_at).getTime() < 3 * 864e5) return fail(__('Изменять данные можно раз в 3 дня. Следующая возможность: ') + new Date(new Date(last.created_at).getTime() + 3 * 864e5).toLocaleDateString('ru-RU') + '.');
      if (e !== m.email && db.profiles.some(function (p) { return p.email === e; })) return fail(__('Эта почта уже занята.'));
      db.changes.push({ id: uid(), user_id: m.id, old_first: m.first_name, old_last: m.last_name, old_email: m.email, new_first: f.slice(0, 60), new_last: l.slice(0, 60), new_email: e, status: 'pending', created_at: new Date().toISOString(), decided_at: null }); save(); return ok();
    };
    A.decideChange = function (id, yes) {
      var db = load(), m = me(db), c = db.changes.filter(function (x) { return x.id === id && x.status === 'pending'; })[0]; if (!m || m.role !== 'admin' || !c) return fail(__('Нет доступа.'));
      if (yes) { var u = db.profiles.filter(function (p) { return p.id === c.user_id; })[0]; if (u) { u.first_name = c.new_first; u.last_name = c.new_last; } c.status = c.new_email !== c.old_email ? 'approved' : 'done'; } else c.status = 'rejected';
      c.decided_at = new Date().toISOString(); save(); return ok();
    };
    A.finishChange = function (id) { var db = load(), m = me(db), c = db.changes.filter(function (x) { return x.id === id && x.user_id === m.id && x.status === 'approved'; })[0]; if (!c) return fail(__('Запрос не найден.')); m.email = c.new_email; c.status = 'done'; save(); return ok(); };
    A.changePassword = function (oldp, newp) {
      if (String(newp || '').length < 8) return fail(__('Новый пароль: минимум 8 символов.'));
      var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.'));
      return hashPw(m.email, String(oldp || '')).then(function (h) {
        if (!db.creds || db.creds[m.id] !== h) throw new Error(__('Старый пароль указан неверно.'));
        return hashPw(m.email, String(newp));
      }).then(function (h2) { db.creds[m.id] = h2; save(); });
    };
    function dmName(db, id) { var p = db.profiles.filter(function (x) { return x.id === id; })[0]; return p ? ((p.first_name || '') + ' ' + (p.last_name || '')).trim() : ''; }
    function dmCan(db, m, t) { return m && t && (m.role === 'admin' || t.user_id === m.id || t.peer_id === m.id); }
    A.dmThreads = function () {
      var db = load(), m = me(db); if (!m) return ok([]);
      return ok(db.dm_threads.filter(function (t) { return dmCan(db, m, t); }).map(function (t) {
        var ms = db.dm_messages.filter(function (x) { return x.thread_id === t.id; }), l = ms[ms.length - 1];
        return { id: t.id, kind: t.kind, user_id: t.user_id, peer_id: t.peer_id, user_name: dmName(db, t.user_id), peer_name: t.peer_id ? dmName(db, t.peer_id) : '', last_at: t.last_at, last_text: l ? l.text : '', last_sender: l ? l.sender_id : null };
      }).sort(function (a, b) { return a.last_at < b.last_at ? 1 : -1; }));
    };
    A.dmOpen = function (kind, other) {
      var db = load(), m = me(db), uid_, pid = null; if (!m) return fail(__('Войдите в аккаунт.'));
      if (kind === 'admin') { uid_ = m.role === 'admin' ? other : m.id; if (!uid_) return fail(__('Не указан собеседник.')); }
      else {
        var o = db.profiles.filter(function (x) { return x.id === other; })[0]; if (!o) return fail(__('Собеседник не найден.'));
        if (m.role === 'student' && o.role === 'teacher' && teacherGroups(db, o).indexOf(m.group_id) >= 0) { uid_ = m.id; pid = o.id; }
        else if (m.role === 'teacher' && o.role === 'student' && teacherGroups(db, m).indexOf(o.group_id) >= 0) { uid_ = o.id; pid = m.id; }
        else return fail(__('Нет доступа.'));
      }
      var t = db.dm_threads.filter(function (x) { return x.kind === kind && x.user_id === uid_ && (x.peer_id || null) === pid; })[0];
      if (!t) { t = { id: uid(), kind: kind, user_id: uid_, peer_id: pid, last_at: new Date().toISOString(), created_at: new Date().toISOString() }; db.dm_threads.push(t); save(); }
      return ok(t.id);
    };
    A.dmMessages = function (tid) {
      var db = load(), m = me(db), t = db.dm_threads.filter(function (x) { return x.id === tid; })[0]; if (!dmCan(db, m, t)) return fail(__('Нет доступа.'));
      return ok(JSON.parse(JSON.stringify(db.dm_messages.filter(function (x) { return x.thread_id === tid; }))));
    };
    A.dmSend = function (tid, text) {
      var db = load(), m = me(db), t = db.dm_threads.filter(function (x) { return x.id === tid; })[0], s_ = String(text || '').trim(); if (!dmCan(db, m, t)) return fail(__('Нет доступа.'));
      if (!s_) return fail(__('Напишите сообщение.')); if (s_.length > 1000) return fail(__('Сообщение длиннее 1000 знаков.'));
      if (m.role !== 'admin' && /(https?:|www\.|\w\.(com|ru|uz|org|net)\b)/i.test(s_)) return fail(__('Ссылки отправлять нельзя.'));
      var last = db.dm_messages.filter(function (x) { return x.sender_id === m.id; }).pop(); if (last && Date.now() - new Date(last.created_at).getTime() < 1000) return fail(__('Не так быстро.'));
      db.dm_messages.push({ id: uid(), thread_id: tid, sender_id: m.id, author: dmName(db, m.id), author_role: m.role, text: s_, created_at: new Date().toISOString() }); t.last_at = new Date().toISOString(); save(); return ok();
    };
    A.groupMembers = function (gid) {
      var db = load(), m = me(db); if (!chatOK(db, m, gid)) return fail(__('Нет доступа.'));
      var tg = db.profiles.filter(function (p) { return p.role === 'teacher' && teacherGroups(db, p).indexOf(gid) >= 0; }), st = db.profiles.filter(function (p) { return p.role === 'student' && p.group_id === gid; });
      return ok(tg.concat(st).map(function (p) { return { id: p.id, name: ((p.first_name || '') + ' ' + (p.last_name || '')).trim(), role: p.role, avatar: p.avatar || null, last_seen: p.hide_online ? null : p.last_seen }; }));
    };
    A.loadChat = function (gid) {
      var db = load(), m = me(db); if (!chatOK(db, m, gid)) return fail(__('Нет доступа.'));
      return ok({ messages: JSON.parse(JSON.stringify(db.messages.filter(function (x) { return x.group_id === gid; }).slice(-200))), mutes: db.mutes.filter(function (x) { return x.group_id === gid; }).map(function (x) { return x.user_id; }) });
    };
    A.sendMessage = function (gid, text) {
      var db = load(), m = me(db), t = String(text || '').trim(); if (!chatOK(db, m, gid)) return fail(__('Нет доступа.'));
      if (!t) return fail(__('Напишите сообщение.')); if (t.length > 500) return fail(__('Сообщение длиннее 500 знаков.'));
      if (/(https?:|www\.|\w\.(com|ru|uz|org|net)\b)/i.test(t)) return fail(__('Ссылки в чате отправлять нельзя.'));
      if (db.mutes.some(function (x) { return x.group_id === gid && x.user_id === m.id; })) return fail(__('Вам временно нельзя писать в чат.'));
      var last = db.messages.filter(function (x) { return x.user_id === m.id; }).pop(); if (last && Date.now() - new Date(last.created_at).getTime() < 2000) return fail(__('Не так быстро.'));
      db.messages.push({ id: uid(), group_id: gid, user_id: m.id, author: ((m.first_name || '') + ' ' + (m.last_name || '')).trim(), author_role: m.role, avatar: m.avatar || null, text: t, reported: false, created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.deleteMessage = function (id) { var db = load(), m = me(db), x = db.messages.filter(function (y) { return y.id === id; })[0]; if (!x || !m || !(x.user_id === m.id || ((m.role === 'admin' || m.role === 'teacher') && chatOK(db, m, x.group_id)))) return fail(__('Нет доступа.')); db.messages = db.messages.filter(function (y) { return y.id !== id; }); save(); return ok(); };
    A.reportMessage = function (id) { var db = load(), x = db.messages.filter(function (y) { return y.id === id; })[0]; if (x) x.reported = true; save(); return ok(); };
    A.setMute = function (gid, uid_, on) {
      var db = load(), m = me(db); if (!m || (m.role !== 'admin' && m.role !== 'teacher') || !chatOK(db, m, gid)) return fail(__('Нет доступа.'));
      db.mutes = db.mutes.filter(function (x) { return !(x.group_id === gid && x.user_id === uid_); }); if (on) db.mutes.push({ group_id: gid, user_id: uid_ }); save(); return ok();
    };
    A.setHideOnline = function (on) { var db = load(), m = me(db); if (m) m.hide_online = !!on; save(); return ok(); };
    A.regradeExam = function (id, aid) {
      var db = load(), m = me(db), e = db.exams.filter(function (x) { return x.id === id; })[0];
      if (!m || (m.role !== 'teacher' && m.role !== 'admin') || !e) return fail(__('Нет доступа.'));
      db.exam_attempts.forEach(function (a) { if (a.exam_id === id && (!aid || a.id === aid)) gradeExam(e, db.exam_keys[id], a); });
      save(); return ok();
    };
    A.setExamItem = function (aid, idx, val) {
      var db = load(), a = db.exam_attempts.filter(function (x) { return x.id === aid; })[0], m = me(db); if (!a || !m || (m.role !== 'teacher' && m.role !== 'admin')) return fail(__('Нет доступа.'));
      var d = a.detail[idx], p = d.p != null ? +d.p : 1; d.ok = !!val; d.got = val ? p : 0; a.score = exSum(a.detail); save(); return ok();
    };
    A.setExamPoints = function (aid, idx, got) {
      var db = load(), a = db.exam_attempts.filter(function (x) { return x.id === aid; })[0], m = me(db); if (!a || !m || (m.role !== 'teacher' && m.role !== 'admin')) return fail(__('Нет доступа.'));
      var d = a.detail[idx], p = d.p != null ? +d.p : 1, g = Math.max(0, Math.min(p, parseFloat(String(got).replace(',', '.')) || 0)); d.got = g; d.ok = g > 0; a.score = exSum(a.detail); save(); return ok();
    };

    A.openTopic = function (tid) {
      var db = load(), m = me(db); if (!m) return ok();
      var r = db.reads.filter(function (x) { return x.user_id === m.id && x.topic_id === tid; })[0];
      if (!r) db.reads.push({ user_id: m.id, topic_id: tid, opened_at: new Date().toISOString(), read_at: null });
      save(); return ok();
    };
    A.markRead = function (tid) {
      var db = load(), m = me(db), now = new Date().toISOString();
      var r = db.reads.filter(function (x) { return x.user_id === m.id && x.topic_id === tid; })[0];
      if (r) r.read_at = r.read_at || now; else db.reads.push({ user_id: m.id, topic_id: tid, opened_at: now, read_at: now });
      save(); return ok();
    };
    A.saveResult = function (tid, score, total, wrong) {
      var db = load(), m = me(db);
      db.results.push({ id: uid(), user_id: m.id, topic_id: tid, score: score, total: total, wrong: wrong, created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.saveAttempt = function (rec) {
      var db = load(), m = me(db), id = uid();
      if (m.role === 'student' && !db.reads.some(function (r) { return r.user_id === m.id && r.topic_id === rec.topic_id && r.read_at; })) return fail(__('Сначала прочитайте тему ') + rec.topic_id + '.');
      db.results.push({ id: id, user_id: m.id, topic_id: rec.topic_id, score: rec.score, total: rec.total, started_at: rec.started_at, finished_at: rec.finished_at, duration_sec: rec.duration_sec, limit_min: rec.limit_min, detail: rec.detail, created_at: rec.finished_at });
      save(); return ok(id);
    };
    A.setOverride = function (id, overrides, score) {
      var db = load(), m = me(db), r = db.results.filter(function (x) { return x.id === id; })[0];
      if (!m || (m.role !== 'admin' && m.role !== 'teacher')) return fail(__('Нет доступа.'));
      if (!r || !r.detail) return fail(__('Попытка не найдена.'));
      r.detail.overrides = overrides; r.score = score; save(); return ok();
    };
    A.setTestMinutes = function (min) {
      var db = load(), m = me(db); min = parseInt(min, 10);
      if (!m || m.role !== 'admin') return fail(__('Время теста меняет только администратор.'));
      if (!(min >= 5 && min <= 240)) return fail(__('Укажите время от 5 до 240 минут.'));
      db.settings.test_minutes = min; save(); return ok();
    };
    A.setTestOffline = function (on) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Это меняет только администратор.'));
      db.settings.test_offline = !!on; save(); return ok();
    };
    A.sendFeedback = function (o) {
      var db = load(), m = me(db), text = String(o.text || '').trim();
      if (!m) return fail(__('Войдите в аккаунт.'));
      if (text.length < 3) return fail(__('Напишите хотя бы несколько слов.'));
      db.feedback.push({ id: uid(), user_id: m.id, kind: o.kind === 'idea' ? 'idea' : 'message', text: text.slice(0, 3000), author: o.showName === false ? '' : ((m.first_name || '') + ' ' + (m.last_name || '')).trim(), proposal: false, status: 'new', created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.addProposal = function (text, author) {
      var db = load(), m = me(db); text = String(text || '').trim();
      if (!m || m.role !== 'admin') return fail(__('Только администратор.'));
      if (text.length < 3) return fail(__('Напишите текст предложения.'));
      db.feedback.push({ id: uid(), user_id: m.id, kind: 'idea', text: text.slice(0, 3000), author: String(author || '').trim().slice(0, 80), proposal: true, status: 'done', created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.updateFeedback = function (id, patch) {
      var db = load(), m = me(db), f = db.feedback.filter(function (x) { return x.id === id; })[0];
      if (!m || m.role !== 'admin') return fail(__('Только администратор.'));
      if (f) { if (patch.status) f.status = patch.status; if (patch.proposal !== undefined) f.proposal = !!patch.proposal; }
      save(); return ok();
    };
    /* ---- раздел E: статьи учителей и «Вопрос недели» ---- */
    function acadReader(m) { return !!m && (m.role === 'admin' || m.role === 'teacher' || (m.chem_access || []).indexOf('E') >= 0); }
    function acadName(m) { return ((m.first_name || '') + ' ' + (m.last_name || '')).trim(); }
    function acadCheck(o) {
      var t = String(o.title || '').trim(), b = String(o.body || '').trim();
      if (t.length < 5 || t.length > 200) return __('Заголовок — от 5 до 200 знаков.');
      if (b.length < 50) return __('Текст статьи — хотя бы 50 знаков.');
      if (b.length > 40000 || String(o.dek || '').length > 600 || String(o.sources || '').length > 4000) return __('Слишком длинный текст.');
      if (['phys', 'inorg', 'org', 'anal'].indexOf(o.blk) < 0) return __('Выберите блок.');
      return '';
    }
    A.acadPosts = function () {
      var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.'));
      return ok(JSON.parse(JSON.stringify(db.acad_posts.filter(function (p) { return (p.status === 'approved' && acadReader(m)) || p.author_id === m.id || m.role === 'admin'; }))).sort(function (a, b) { return a.updated_at < b.updated_at ? 1 : -1; }));
    };
    A.acadSavePost = function (o) {
      var db = load(), m = me(db), e = acadCheck(o), now = new Date().toISOString();
      if (!m || (m.role !== 'teacher' && m.role !== 'admin')) return fail(__('Статьи пишут учителя и администратор.'));
      if (e) return fail(e);
      var st = o.status === 'pending' ? 'pending' : 'draft', f = { title: String(o.title).trim(), dek: String(o.dek || '').trim(), body: String(o.body).trim(), sources: String(o.sources || '').trim(), blk: o.blk, status: st, updated_at: now };
      if (o.id) {
        var p = db.acad_posts.filter(function (x) { return x.id === o.id; })[0];
        if (!p || (p.author_id !== m.id && m.role !== 'admin') || (p.status === 'approved' && m.role !== 'admin')) return fail(__('Эту статью нельзя изменить.'));
        Object.assign(p, f); if (m.role === 'admin' && o.status === 'approved') { p.status = 'approved'; p.published_at = now; }
        save(); return ok(p.id);
      }
      var id = uid(); db.acad_posts.push(Object.assign(f, { id: id, author_id: m.id, author: acadName(m), review_note: '', reviewed_by: null, published_at: null, created_at: now }));
      save(); return ok(id);
    };
    A.acadReview = function (id, status, note) {
      var db = load(), m = me(db), p = db.acad_posts.filter(function (x) { return x.id === id; })[0];
      if (!m || m.role !== 'admin') return fail(__('Проверяет статьи администратор.'));
      if (!p || ['approved', 'rejected', 'draft'].indexOf(status) < 0) return fail(__('Статья не найдена.'));
      p.status = status; p.review_note = String(note || '').slice(0, 2000); p.reviewed_by = m.id; p.published_at = status === 'approved' ? new Date().toISOString() : null; p.updated_at = new Date().toISOString();
      save(); return ok();
    };
    A.acadDeletePost = function (id) {
      var db = load(), m = me(db), p = db.acad_posts.filter(function (x) { return x.id === id; })[0];
      if (!p || !m || !((p.author_id === m.id && p.status !== 'approved') || m.role === 'admin')) return fail(__('Эту статью нельзя удалить.'));
      db.acad_posts = db.acad_posts.filter(function (x) { return x !== p; }); save(); return ok();
    };
    A.acadComments = function (week) {
      var db = load(), m = me(db); if (!acadReader(m)) return ok([]);
      var staff = m.role !== 'student';
      return ok(JSON.parse(JSON.stringify(db.acad_comments.filter(function (c) { return c.week === week && (!c.hidden || staff || c.user_id === m.id); }))));
    };
    A.acadAddComment = function (week, body) {
      var db = load(), m = me(db); body = String(body || '').trim();
      if (!acadReader(m)) return fail(__('Обсуждение доступно с разделом E.'));
      if (body.length < 10) return fail(__('Напишите хотя бы одно полное предложение (от 10 знаков).'));
      if (body.length > 2000) return fail(__('Не больше 2000 знаков.'));
      if (db.acad_comments.filter(function (c) { return c.user_id === m.id && c.week === week; }).length >= 5) return fail(__('Не больше 5 ответов в неделю.'));
      db.acad_comments.push({ id: uid(), week: week, user_id: m.id, author: acadName(m), author_role: m.role, body: body, hidden: false, pinned: false, created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.acadModComment = function (id, patch) {
      var db = load(), m = me(db), c = db.acad_comments.filter(function (x) { return x.id === id; })[0];
      if (!m || (m.role !== 'teacher' && m.role !== 'admin') || !c) return fail(__('Только учитель или администратор.'));
      if (patch.hidden !== undefined) c.hidden = !!patch.hidden; if (patch.pinned !== undefined) c.pinned = !!patch.pinned;
      save(); return ok();
    };
    A.acadDelComment = function (id) {
      var db = load(), m = me(db), c = db.acad_comments.filter(function (x) { return x.id === id; })[0];
      if (!c || !m || !(c.user_id === m.id || m.role === 'admin')) return fail(__('Нельзя удалить.'));
      db.acad_comments = db.acad_comments.filter(function (x) { return x !== c; }); save(); return ok();
    };
    A.vote = function (id, v) {
      var db = load(), m = me(db), f = db.feedback.filter(function (x) { return x.id === id && x.proposal; })[0];
      if (!m || !f) return fail(__('Голосование недоступно.'));
      var r = db.votes.filter(function (x) { return x.idea_id === id && x.user_id === m.id; })[0];
      if (r && r.v === v) db.votes = db.votes.filter(function (x) { return x !== r; }); else if (r) r.v = v; else db.votes.push({ idea_id: id, user_id: m.id, v: v });
      save(); return ok();
    };
    A.addGoal = function (o) {
      var db = load(), m = me(db), text = String(o.text || '').trim();
      if (!m || m.role === 'parent') return fail(__('Цели ставит ученик, учитель или администратор.'));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.day || '')) return fail(__('Выберите день.'));
      if (!text) return fail(__('Напишите цель.'));
      var gid = uid();
      db.goals.push({ id: gid, user_id: m.id, day: o.day, time: /^\d{2}:\d{2}$/.test(o.time || '') ? o.time : '', text: text.slice(0, 300), done: false, timer: false, created_at: new Date().toISOString() });
      save(); return ok(gid);
    };
    A.updateGoal = function (id, patch) {
      var db = load(), m = me(db), g = db.goals.filter(function (x) { return x.id === id && x.user_id === m.id; })[0];
      if (!g) return fail(__('Цель не найдена.'));
      if (patch.done !== undefined) g.done = !!patch.done;
      save(); return ok();
    };
    A.deleteGoal = function (id) { var db = load(), m = me(db); db.goals = db.goals.filter(function (x) { return !(x.id === id && x.user_id === m.id); }); save(); return ok(); };
    A.setGoalTimer = function (id) {
      var db = load(), m = me(db);
      db.goals.forEach(function (g) { if (g.user_id === m.id) g.timer = (g.id === id); });
      save(); return ok();
    };
    A.createGroup = function (name) {
      var db = load(); name = String(name).trim();
      if (!name) return fail(__('Введите название группы.'));
      if (db.groups.some(function (g) { return g.name.toLowerCase() === name.toLowerCase(); })) return fail(__('Группа с таким названием уже есть.'));
      db.groups.push({ id: uid(), name: name, created_at: new Date().toISOString() }); save(); return ok();
    };
    A.deleteGroup = function (id) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail(__('Удалять группы может только администратор.'));
      if (db.profiles.some(function (p) { return p.role === 'student' && p.group_id === id; })) return fail(__('В группе есть ученики — сначала уберите их из группы.'));
      db.groups = db.groups.filter(function (g) { return g.id !== id; }); db.teacher_groups = (db.teacher_groups || []).filter(function (x) { return x.group_id !== id; });
      db.locks = (db.locks || []).filter(function (l) { return l.group_id !== id; }); db.trials = (db.trials || []).filter(function (t) { return t.group_id !== id; });
      save(); return ok();
    };
    A.setAvatar = function (id) { var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.')); m.avatar = String(id || '').slice(0, 30); save(); return ok(); };
    A.setMusic = function (url) { var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.')); m.music_url = String(url || '').trim().slice(0, 300) || null; save(); return ok(); };
    A.clearMusic = function (uid) { var db = load(), m = me(db), s = db.profiles.filter(function (p) { return p.id === uid; })[0]; if (!m || m.role !== 'admin') return fail(__('Нет доступа.')); if (s) s.music_url = null; save(); return ok(); };
    A.setGroup = function (sid, gid) {
      var db = load(), m = me(db), s = db.profiles.filter(function (p) { return p.id === sid; })[0];
      if (!m || (m.role !== 'admin' && m.role !== 'teacher' && m.role !== 'manager')) return fail(__('Нет доступа.'));
      if (m.role === 'teacher') { var tg = teacherGroups(db, m); if (!s || (gid && tg.indexOf(gid) < 0) || (s.group_id && tg.indexOf(s.group_id) < 0)) return fail(__('У вас нет прав на эту группу. Права даёт администратор.')); }
      if (s) { s.group_id = gid || null; if (gid && s.approved_at === null) s.approved_at = new Date().toISOString(); } save(); return ok();
    };
    /* телефон: код приходит из Telegram-бота; в демо-режиме бот изображаем и показываем код на экране */
    function normPhone(v) { var d = String(v || '').replace(/[^\d+]/g, ''); if (/^\d{9}$/.test(d)) d = '+998' + d; if (/^998\d{9}$/.test(d)) d = '+' + d; return /^\+998\d{9}$/.test(d) ? d : null; }
    function phoneTaken(db, m, ph) { return db.profiles.some(function (p) { return p.id !== m.id && p.phone === ph && p.phone_verified_at; }); }
    A.phoneStart = function (phone) {
      var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.'));
      var ph = normPhone(phone); if (!ph) return fail(__('Введите номер в формате +998 XX XXX XX XX.'));
      if (phoneTaken(db, m, ph)) return fail(__('Этот номер уже привязан к другому аккаунту.'));
      var code = String(Math.floor(100000 + Math.random() * 900000)); if (!db.phone_ver) db.phone_ver = {};
      db.phone_ver[m.id] = { phone: ph, code: code, exp: Date.now() + 300000, tries: 0 }; save();
      return ok({ phone: ph, bot: 'cheminy_bot', token: uid(), demoCode: code });
    };
    A.phoneConfirm = function (code) {
      var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.'));
      var v = (db.phone_ver || {})[m.id]; if (!v) return fail(__('Сначала запросите код.'));
      if (Date.now() > v.exp) return fail(__('Код устарел. Запросите новый.'));
      if (v.tries >= 5) return fail(__('Слишком много попыток. Запросите новый код.'));
      if (String(code || '').trim() !== v.code) { v.tries++; save(); return fail(__('Неверный код.')); }
      m.phone = v.phone; m.phone_verified_at = new Date().toISOString(); m.phone_manual = null; m.phone_pending = null; delete db.phone_ver[m.id]; save(); return ok();
    };
    A.phoneManual = function (phone) {
      var db = load(), m = me(db); if (!m) return fail(__('Войдите в аккаунт.'));
      var ph = normPhone(phone); if (!ph) return fail(__('Введите номер в формате +998 XX XXX XX XX.'));
      if (phoneTaken(db, m, ph)) return fail(__('Этот номер уже привязан к другому аккаунту.'));
      m.phone_pending = ph; m.phone_manual = new Date().toISOString(); save(); return ok();
    };
    A.phoneApprove = function (sid, yes) {
      var db = load(), m = me(db), s = db.profiles.filter(function (p) { return p.id === sid; })[0];
      if (!m || !s || (m.role !== 'admin' && m.role !== 'manager' && !(m.role === 'teacher' && (m.teacher_all || teacherGroups(db, m).length)))) return fail(__('Нет доступа.'));
      if (yes && s.phone_pending) { s.phone = s.phone_pending; s.phone_verified_at = new Date().toISOString(); s.phone_by = m.id; }
      s.phone_manual = null; s.phone_pending = null; save(); return ok();
    };
    A.decideLink = function (id, status) {
      var db = load(), l = db.links.filter(function (x) { return x.id === id; })[0]; if (l) l.status = status; save(); return ok();
    };
    A.requestChild = function (code) {
      var db = load(), m = me(db);
      var st = db.profiles.filter(function (p) { return p.role === 'student' && p.parent_code === String(code).trim().toUpperCase(); })[0];
      if (!st) return fail(__('Код ребёнка не найден.'));
      if (!db.links.some(function (l) { return l.parent_id === m.id && l.student_id === st.id; })) db.links.push({ id: uid(), parent_id: m.id, student_id: st.id, status: 'pending', created_at: new Date().toISOString() });
      save(); return ok();
    };
    A.addTeacher = function (email, all, gids) {
      var db = load(); email = String(email).trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail(__('Проверьте адрес почты.'));
      var ex = db.profiles.filter(function (p) { return p.email === email; })[0];
      if (ex && ex.role !== 'teacher') return fail(__('Этот человек уже зарегистрирован как ') + (ex.role === 'admin' ? __('администратор') : __('ученик или родитель')) + __('. Для учителя нужна новая почта.'));
      if (ex) {
        ex.teacher_all = !!all; db.teacher_groups = db.teacher_groups.filter(function (x) { return x.teacher_id !== ex.id; });
        if (!all) gids.forEach(function (g) { db.teacher_groups.push({ teacher_id: ex.id, group_id: g }); });
      } else {
        db.invites = db.invites.filter(function (i) { return i.email !== email; });
        db.invites.push({ email: email, all_groups: !!all, group_ids: all ? [] : gids, created_at: new Date().toISOString() });
      }
      save(); return ok();
    };
    /* доступ к материалам (темы 6+ раздела A, разделы B, C, E) */
    function accSecs(secs) { return (secs || []).filter(function (x, i, a) { return 'ABCDE'.indexOf(x) >= 0 && a.indexOf(x) === i; }).sort(); }
    A.accessList = function () {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      return ok(db.profiles.filter(function (p) { return (p.chem_access || []).length; }).sort(function (a, b) { return a.email < b.email ? -1 : 1; })
        .map(function (p) { return { email: p.email, first_name: p.first_name, last_name: p.last_name, role: p.role, chem_access: p.chem_access.slice() }; }));
    };
    A.accessGrant = function (email, secs) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      email = String(email || '').trim().toLowerCase(); secs = accSecs(secs); if (!secs.length) return fail(__('Отметьте хотя бы один раздел.'));
      var p = db.profiles.filter(function (x) { return x.email === email; })[0]; if (!p) return fail('CHEM_NOUSER');
      p.chem_access = accSecs((p.chem_access || []).concat(secs)); save(); return ok();
    };
    A.staffSetPassword = function (sid, pw) {
      var db = load(), m = me(db); if (!m || (m.role !== 'admin' && m.role !== 'teacher')) return fail(__('Только администратор или учитель.'));
      var s = db.profiles.filter(function (x) { return x.id === sid && x.role === 'student'; })[0]; if (!s) return fail(__('Ученик не найден.'));
      if (String(pw || '').length < 8) return fail(__('Пароль должен быть не короче 8 символов.'));
      return ok();
    };
    A.deviceList = function () {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      var dv = db.devices || {};
      return ok(db.profiles.filter(function (p) { return dv[p.id]; }).map(function (p) { var d = dv[p.id]; return { email: p.email, label: d.label, bound_at: d.bound_at, last_seen: d.last_seen, label2: d.device2_hash ? d.label2 : null, bound2_at: d.bound2_at || null, last2_seen: d.last2_seen || null, pending_label: d.pending_hash ? d.pending_label : null, pending_at: d.pending_hash ? d.pending_at : null, swaps30: (d.swaps || []).filter(function (s) { return Date.parse(s) > Date.now() - 30 * 864e5; }).length }; }));
    };
    function devOf(db, email) { var p = db.profiles.filter(function (x) { return x.email === String(email || '').trim().toLowerCase(); })[0]; return p && db.devices && db.devices[p.id]; }
    A.deviceApprove = function (email) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      var d = devOf(db, email); if (!d || !d.pending_hash) return fail('CHEM_NOREQ');
      d.device_hash = d.pending_hash; d.label = d.pending_label; d.bound_at = d.last_seen = new Date().toISOString(); d.pending_hash = d.pending_label = d.pending_at = null;
      d.device2_hash = d.label2 = d.bound2_at = d.last2_seen = null; save(); return ok();
    };
    A.deviceAdd = function (email, slot) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      var d = devOf(db, email); if (!d || !d.pending_hash) return fail('CHEM_NOREQ');
      if (slot === 1) { d.device_hash = d.pending_hash; d.label = d.pending_label; d.bound_at = d.last_seen = new Date().toISOString(); }
      else { d.device2_hash = d.pending_hash; d.label2 = d.pending_label; d.bound2_at = d.last2_seen = new Date().toISOString(); }
      d.pending_hash = d.pending_label = d.pending_at = null; save(); return ok();
    };
    A.deviceDrop = function (email, slot) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      var p = db.profiles.filter(function (x) { return x.email === String(email || '').trim().toLowerCase(); })[0], d = p && db.devices && db.devices[p.id]; if (!d) return fail('CHEM_NOUSER');
      if (slot === 1 && !d.device2_hash) delete db.devices[p.id];
      else if (slot === 1) { d.device_hash = d.device2_hash; d.label = d.label2; d.bound_at = d.bound2_at; d.last_seen = d.last2_seen; d.device2_hash = d.label2 = d.bound2_at = d.last2_seen = null; }
      else d.device2_hash = d.label2 = d.bound2_at = d.last2_seen = null;
      save(); return ok();
    };
    A.deviceReject = function (email) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      var d = devOf(db, email); if (d) { d.pending_hash = d.pending_label = d.pending_at = null; save(); } return ok();
    };
    A.deviceReset = function (email) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      email = String(email || '').trim().toLowerCase();
      var p = db.profiles.filter(function (x) { return x.email === email; })[0]; if (!p) return fail('CHEM_NOUSER');
      if (db.devices) delete db.devices[p.id]; save(); return ok();
    };
    A.accessRevoke = function (email, secs) {
      var db = load(), m = me(db); if (!m || m.role !== 'admin') return fail('CHEM_ADMIN');
      email = String(email || '').trim().toLowerCase(); secs = secs && secs.length ? accSecs(secs) : ['A', 'B', 'C', 'D', 'E'];
      var p = db.profiles.filter(function (x) { return x.email === email; })[0]; if (!p) return fail('CHEM_NOUSER');
      p.chem_access = (p.chem_access || []).filter(function (x) { return secs.indexOf(x) < 0; }); save(); return ok();
    };
    A.removeTeacher = function (email) {
      var db = load(); db.invites = db.invites.filter(function (i) { return i.email !== email; });
      var t = db.profiles.filter(function (p) { return p.email === email && p.role === 'teacher'; })[0];
      if (t) { t.role = 'student'; t.parent_code = genCode(db); db.teacher_groups = db.teacher_groups.filter(function (x) { return x.teacher_id !== t.id; }); }
      save(); return ok();
    };
    A.resetDemo = function () { mem = seed(); save(); return ok(); };
    return A;
  }

  /* ====================== SUPABASE ====================== */
  function liveApi() {
    var sb = null, A = {};
    function loadLib() {
      return new Promise(function (res, rej) {
        if (window.supabase) return res();
        var s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
        s.onload = res; s.onerror = function () { rej(new Error(__('Не удалось загрузить библиотеку Supabase. Проверьте интернет.'))); };
        document.head.appendChild(s);
      });
    }
    function chk(r) { if (r.error) throw r.error; return r.data; }
    function authCallbackUrl() { return location.origin + location.pathname; }

    var devH = '', devSt = null;
    A.init = function () {
      return loadLib().then(function () {
        return devHash();
      }).then(function (h) {
        devH = h;
        sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
        sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY' && API.onRecovery) API.onRecovery(); });
      });
    };
    A.session = function () {
      return sb.auth.getSession().then(function (r) {
        var s = r.data && r.data.session; if (!s) return null;
        /* Язык писем (подтверждение, смена почты, восстановление пароля) берётся из данных пользователя: держим его равным выбранному на сайте. */
        if ((s.user.user_metadata || {}).lang !== I18N.lang) sb.auth.updateUser({ data: { lang: I18N.lang } }).then(function () {}, function () {});
        return sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle().then(function (q) {
          if (q.error || !q.data) return null;
          sb.rpc('touch_seen').then(function () {});
          var p = q.data;
          if (devSt && devSt.uid === p.id) return devApply(p, devSt.res);
          /* проверка устройства один раз за загрузку страницы; если функции в базе ещё нет — не мешаем входу */
          return sb.rpc('device_check', { p_hash: devH, p_label: devLabel() }).then(function (r) {
            var res = r.error ? 'ok' : String(r.data || 'ok'); devSt = { uid: p.id, res: res }; return devApply(p, res);
          }, function () { return p; });
        });
      });
    };
    A.signIn = function (email, pw) { return sb.auth.signInWithPassword({ email: String(email).trim(), password: pw }).then(function (r) { chk(r); }); };
    A.signUp = function (o) {
      return sb.auth.signUp({
        email: String(o.email).trim(), password: o.password,
        options: { emailRedirectTo: authCallbackUrl(), data: { role: o.role, first_name: o.first, last_name: o.last, child_code: o.childCode || '', lang: I18N.lang } }
      }).then(function (r) {
        var d = chk(r);
        if (d.user && d.user.identities && d.user.identities.length === 0) throw new Error(__('Эта почта уже зарегистрирована. Попробуйте войти.'));
        return { needConfirm: !d.session };
      });
    };
    A.checkChildCode = function (code) { return sb.rpc('check_child_code', { p_code: code }).then(function (r) { return !!chk(r); }); };
    A.signOut = function () { return sb.auth.signOut().then(function () {}); };
    A.resetPassword = function (email) { return sb.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: authCallbackUrl() }).then(function (r) { chk(r); }); };
    A.updatePassword = function (pw) { return sb.auth.updateUser({ password: pw }).then(function (r) { chk(r); }); };

    A.loadAll = function () {
      return A.session().then(function (me) {
        var out = { me: me, profiles: [], groups: [], links: [], reads: [], results: [], teacherGroups: [], invites: [], settings: { test_minutes: 70 }, feedback: [], votes: [], goals: [], exams: [], examAttempts: [], examDone: [], journal: [], changes: [] };
        if (!me) return out;
        var q = function (t, o) { var x = sb.from(t).select('*'); return o ? o(x) : x; };
        return Promise.all([
          q('profiles'), q('groups'), q('parent_links'), q('topic_reads'),
          q('test_results', function (x) { return x.order('created_at', { ascending: false }).limit(1000); }),
          q('teacher_groups'), q('teacher_invites'), sb.from('settings').select('*').in('key', ['test_minutes', 'test_offline']),
          sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(500), sb.from('feedback_votes').select('*'),
          sb.from('goals').select('*').order('day', { ascending: true }).limit(2000),
          sb.from('exams').select('*').order('exam_date', { ascending: false }).limit(300), sb.from('exam_attempts').select('*').limit(3000), sb.rpc('exam_status'), sb.rpc('exam_journal'), sb.from('profile_changes').select('*').order('created_at', { ascending: false }).limit(300), sb.from('exam_absent').select('*')
        ]).then(function (r) {
          out.profiles = chk(r[0]); out.groups = chk(r[1]); out.links = chk(r[2]); out.reads = chk(r[3]); out.results = chk(r[4]);
          out.teacherGroups = chk(r[5]); out.invites = chk(r[6]).map(function (i) { return { email: i.email, all_groups: i.all_groups, group_ids: i.group_ids }; });
          out.feedback = (r[8] && r[8].data) || []; out.votes = (r[9] && r[9].data) || []; out.goals = ((r[10] && r[10].data) || []).map(function (g) { return Object.assign({}, g, { time: g.time || '' }); });
          var abs = (r[16] && r[16].data) || [];
          out.exams = ((r[11] && r[11].data) || []).map(function (e) {
            var c = Object.assign({}, e, { exam_time: e.exam_time || '', absent: abs.filter(function (x) { return x.exam_id === e.id; }).map(function (x) { return x.user_id; }) });
            if (c.started_at) c.ends_at = new Date(new Date(c.started_at).getTime() + ((c.minutes || 0) + (c.extra_min || 0)) * 60000).toISOString();
            return c;
          });
          out.examAttempts = (r[12] && r[12].data) || []; out.examDone = (r[13] && r[13].data) || []; out.journal = (r[14] && r[14].data) || []; out.changes = (r[15] && r[15].data) || [];
          ((r[7] && r[7].data) || []).forEach(function (st) { if (st.key === 'test_minutes') out.settings.test_minutes = parseInt(st.value, 10) || 70; if (st.key === 'test_offline') out.settings.test_offline = st.value !== false && st.value !== 'false'; });
          /* оплаты (billing.sql): что открыто мне; администратору и менеджеру — всё для страницы «Оплаты» */
          var staffB = me.role === 'admin' || me.role === 'manager';
          /* язык уведомлений в Telegram: при первом входе берём язык сайта (потом меняется кнопками UZ/RU/EN или в боте) */
          if (me.lang === null && window.I18N) sb.rpc('set_my_lang', { p_lang: I18N.lang }).then(function () {}, function () {});
          return Promise.all([sb.rpc('my_access').then(function (x) { return x.error ? null : x.data; }, function () { return null; }),
            staffB ? sb.rpc('bill_overview').then(function (x) { return x.error ? null : x.data; }, function () { return null; }) : null,
            me.role === 'student' ? sb.from('tuition_payments').select('*').is('deleted_at', null).order('starts_on', { ascending: false }).limit(24).then(function (x) { return x.error ? [] : x.data; }, function () { return []; }) : []]).then(function (b) {
            if (b[0]) out.me = Object.assign({}, out.me, { acc: b[0] });
            out.tuition = b[2] || [];
            var o = b[1];
            if (o) {
              out.bill = { subs: o.subs || [], tuition: o.tuition || [], trials: o.trials || [], notes: o.notes || [], orders: o.orders || [], locks: o.locks || [], pay: !!o.pay, deliveries: o.deliveries || [], price: o.price || 60000, tg: !!o.tg, log: o.log || [], tuition_del: o.tuition_del || [], tgUsers: o.tg_users || null };
              if (me.role === 'manager') { out.profiles = o.profiles || []; out.groups = o.groups || []; out.links = o.links || []; out.reads = o.reads || []; out.results = o.results || []; }
            }
            return out;
          });
        });
      });
    };
    A.openTopic = function (tid) {
      return A.session().then(function (m) {
        if (!m) return;
        return sb.from('topic_reads').upsert({ user_id: m.id, topic_id: tid }, { onConflict: 'user_id,topic_id', ignoreDuplicates: true }).then(function () {});
      });
    };
    A.markRead = function (tid) {
      return A.session().then(function (m) {
        return sb.from('topic_reads').upsert({ user_id: m.id, topic_id: tid, read_at: new Date().toISOString() }, { onConflict: 'user_id,topic_id' }).then(function (r) { chk(r); });
      });
    };
    A.saveResult = function (tid, score, total, wrong) {
      return A.session().then(function (m) {
        return sb.from('test_results').insert({ user_id: m.id, topic_id: tid, score: score, total: total, wrong: wrong }).then(function (r) { chk(r); });
      });
    };
    A.saveAttempt = function (rec) {
      return A.session().then(function (m) {
        return sb.from('test_results').insert({ user_id: m.id, topic_id: rec.topic_id, score: rec.score, total: rec.total, wrong: [], started_at: rec.started_at, finished_at: rec.finished_at, duration_sec: rec.duration_sec, limit_min: rec.limit_min, detail: rec.detail }).select('id').single().then(function (r) { return chk(r).id; });
      });
    };
    A.setOverride = function (id, overrides, score) { return sb.rpc('set_attempt_override', { p_id: id, p_overrides: overrides, p_score: score }).then(function (r) { chk(r); }); };
    A.setTestMinutes = function (min) { return sb.rpc('set_test_minutes', { p_min: parseInt(min, 10) }).then(function (r) { chk(r); }); };
    A.setTestOffline = function (on) { return sb.rpc('set_test_offline', { p_on: !!on }).then(function (r) { chk(r); }).catch(function (e) { if (/set_test_offline/.test(String(e && e.message))) throw new Error(__('На сервере нужно один раз запустить файл supabase/strict.sql (SQL Editor в Supabase).')); throw e; }); };
    A.sendFeedback = function (o) {
      var text = String(o.text || '').trim(); if (text.length < 3) return Promise.reject(new Error(__('Напишите хотя бы несколько слов.')));
      return A.session().then(function (m) {
        return sb.from('feedback').insert({ user_id: m.id, kind: o.kind === 'idea' ? 'idea' : 'message', text: text.slice(0, 3000), author: o.showName === false ? '' : ((m.first_name || '') + ' ' + (m.last_name || '')).trim() }).then(function (r) { chk(r); });
      });
    };
    A.addProposal = function (text, author) {
      return A.session().then(function (m) { return sb.from('feedback').insert({ user_id: m.id, kind: 'idea', text: String(text || '').trim().slice(0, 3000), author: String(author || '').trim().slice(0, 80), proposal: true, status: 'done' }).then(function (r) { chk(r); }); });
    };
    A.updateFeedback = function (id, patch) { return sb.from('feedback').update(patch).eq('id', id).then(function (r) { chk(r); }); };
    /* ---- раздел E: статьи учителей и «Вопрос недели» (права проверяет база: acad_posts, acad_comments) ---- */
    A.acadPosts = function () { return sb.from('acad_posts').select('*').order('updated_at', { ascending: false }).limit(300).then(chk); };
    A.acadSavePost = function (o) {
      var row = { title: String(o.title || '').trim(), dek: String(o.dek || '').trim(), body: String(o.body || '').trim(), sources: String(o.sources || '').trim(), blk: o.blk, status: o.status === 'pending' ? 'pending' : 'draft' };
      if (o.id) return sb.from('acad_posts').update(row).eq('id', o.id).select('id').maybeSingle().then(function (r) { var d = chk(r); if (!d) throw new Error(__('Эту статью нельзя изменить.')); return d.id; });
      return A.session().then(function (m) { return sb.from('acad_posts').insert(Object.assign(row, { author_id: m.id })).select('id').single().then(function (r) { return chk(r).id; }); });
    };
    A.acadReview = function (id, status, note) { return sb.from('acad_posts').update({ status: status, review_note: String(note || '').slice(0, 2000) }).eq('id', id).then(function (r) { chk(r); }); };
    A.acadDeletePost = function (id) { return sb.from('acad_posts').delete().eq('id', id).then(function (r) { chk(r); }); };
    A.acadComments = function (week) { return sb.from('acad_comments').select('*').eq('week', week).order('created_at').limit(500).then(chk); };
    A.acadAddComment = function (week, body) { return A.session().then(function (m) { return sb.from('acad_comments').insert({ week: week, body: String(body || '').trim(), user_id: m.id }).then(function (r) { chk(r); }); }); };
    A.acadModComment = function (id, patch) { return sb.from('acad_comments').update(patch).eq('id', id).then(function (r) { chk(r); }); };
    A.acadDelComment = function (id) { return sb.from('acad_comments').delete().eq('id', id).then(function (r) { chk(r); }); };
    A.vote = function (id, v) {
      return A.session().then(function (m) {
        return sb.from('feedback_votes').select('v').eq('idea_id', id).eq('user_id', m.id).maybeSingle().then(function (r) {
          var cur = r.data;
          if (cur && cur.v === v) return sb.from('feedback_votes').delete().eq('idea_id', id).eq('user_id', m.id).then(function (x) { chk(x); });
          if (cur) return sb.from('feedback_votes').update({ v: v }).eq('idea_id', id).eq('user_id', m.id).then(function (x) { chk(x); });
          return sb.from('feedback_votes').insert({ idea_id: id, user_id: m.id, v: v }).then(function (x) { chk(x); });
        });
      });
    };
    var rpc = function (fn, args) { return sb.rpc(fn, args).then(function (r) { return chk(r); }); };
    A.saveExam = function (o) {
      var title = String(o.title || '').trim(); if (!title) return Promise.reject(new Error(__('Введите название.'))); if (!o.group_id) return Promise.reject(new Error(__('Выберите группу.')));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.exam_date || '')) return Promise.reject(new Error(__('Укажите дату.')));
      var ls = (o.langs || [o.lang]).filter(function (l) { return ['uz', 'ru', 'en'].indexOf(l) >= 0; }); if (!ls.length) ls = ['ru'];
      return A.session().then(function (m) {
        var row = { group_id: o.group_id, title: title.slice(0, 120), exam_date: o.exam_date, exam_time: /^\d{2}:\d{2}$/.test(o.exam_time || '') ? o.exam_time : null, minutes: Math.max(5, Math.min(300, parseInt(o.minutes, 10) || 70)), pdf_url: null, n_closed: o.closed.length, n_open: o.open.length,
          lang: ls[0], langs: ls, qmeta: o.qmeta || null, shuffle_q: !!o.shuffle_q, shuffle_o: !!o.shuffle_o };
        if (o.offline || o.offline_known) row.offline = !!o.offline;
        var p = o.id ? sb.from('exams').update(row).eq('id', o.id).select('id').single() : sb.from('exams').insert(Object.assign({ teacher_id: m.id }, row)).select('id').single();
        return p.then(function (r) {
          var id = chk(r).id;
          return sb.from('exam_keys').upsert({ exam_id: id, closed: o.closed, open: o.open }).then(function (k) { chk(k); return sb.from('exam_questions').upsert({ exam_id: id, items: o.items || [] }); }).then(function (q) { chk(q); return id; });
        });
      }).catch(function (er) { var t = String((er && er.message) || er); if (/offline/.test(t)) throw new Error(__('На сервере нужно один раз запустить файл supabase/strict.sql (SQL Editor в Supabase).')); if (/qmeta|langs|shuffle_|exam_questions/.test(t)) throw new Error(__('На сервере нужно один раз запустить файл supabase/exam_v2.sql (SQL Editor в Supabase).')); throw er; });
    };
    A.getExamQuestions = function (id) { return rpc('exam_questions_get', { p_exam: id }).then(function (r) { return r || []; }); };
    A.getExamKey = function (id) { return sb.from('exam_keys').select('*').eq('exam_id', id).maybeSingle().then(function (r) { var d = chk(r); return d ? { closed: d.closed, open: d.open } : { closed: [], open: [] }; }); };
    A.deleteExam = function (id) { return sb.from('exams').delete().eq('id', id).then(function (r) { chk(r); }); };
    A.publishExam = function (id, on) { return sb.from('exams').update({ published: !!on }).eq('id', id).then(function (r) { chk(r); }); };
    A.announceExam = function (id) { return rpc('announce_exam', { p_exam: id }).then(function () {}); };
    A.saveAttendance = function (id, absent) { return rpc('save_attendance', { p_exam: id, p_absent: absent || [] }).then(function () {}); };
    A.startExam = function (id) { return rpc('start_exam', { p_exam: id }).then(function () {}); };
    A.endExam = function (id) { return rpc('end_exam', { p_exam: id }).then(function () {}); };
    A.extendExam = function (id, min) { return rpc('extend_exam', { p_exam: id, p_min: parseInt(min, 10) || 0 }).then(function () {}); };
    A.terminateStudent = function (id, uid) { return rpc('terminate_student', { p_exam: id, p_user: uid }).then(function () {}); };
    A.examPing = function (id, o) {
      o = o || {}; var a = { p_exam: id, p_answered: o.answered | 0, p_strikes: o.strikes | 0, p_state: o.state || 'writing', p_fs: !!o.fs };
      if (o.answers) a.p_answers = o.answers;
      /* если на сервере ещё старая функция без ответов (не запущен exam_watch.sql) — отправляем как раньше */
      return rpc('exam_ping', a).catch(function (er) { if (!a.p_answers) throw er; delete a.p_answers; return rpc('exam_ping', a); });
    };
    A.examWatch = function (id, sid) { return rpc('exam_watch', { p_exam: id, p_user: sid }); };
    A.examEvent = function (id, kind, detail, strike) { return rpc('exam_event', { p_exam: id, p_kind: String(kind), p_detail: String(detail || ''), p_strike: !!strike }).then(function () {}, function () {}); };
    A.examLive = function (id) { return rpc('exam_live_state', { p_exam: id }); };
    A.examEvents = function (id) { return sb.from('exam_events').select('*').eq('exam_id', id).order('at', { ascending: true }).limit(2000).then(function (r) { return chk(r); }); };
    A.submitExam = function (id, answers, started) { return sb.rpc('submit_exam', { p_exam: id, p_answers: answers, p_started: started }).then(function (r) { return chk(r); }); };
    A.requestChange = function (o) { return sb.rpc('request_profile_change', { p_first: String(o.first || ''), p_last: String(o.last || ''), p_email: String(o.email || '') }).then(function (r) { chk(r); }); };
    A.decideChange = function (id, yes) { return sb.rpc('decide_profile_change', { p_id: id, p_approve: !!yes }).then(function (r) { chk(r); }); };
    A.finishChange = function (id) {
      return sb.from('profile_changes').select('new_email').eq('id', id).single().then(function (r) { var c = chk(r); return sb.auth.updateUser({ email: c.new_email }); })
        .then(function (r) { chk(r); return sb.rpc('finish_profile_change', { p_id: id }); }).then(function (r) { chk(r); });
    };
    A.changePassword = function (oldp, newp) {
      if (String(newp || '').length < 8) return Promise.reject(new Error(__('Новый пароль: минимум 8 символов.')));
      return A.session().then(function (m) { return sb.auth.signInWithPassword({ email: m.email, password: oldp }); }).then(function (r) { if (r.error) throw new Error(__('Старый пароль указан неверно.')); return sb.auth.updateUser({ password: newp }); }).then(function (r) { chk(r); });
    };
    A.dmThreads = function () { return sb.rpc('dm_threads_list').then(function (r) { return chk(r) || []; }); };
    A.dmOpen = function (kind, other) { return sb.rpc('dm_open', { p_kind: kind, p_other: other || null }).then(function (r) { return chk(r); }); };
    A.dmMessages = function (tid) { return sb.from('dm_messages').select('*').eq('thread_id', tid).order('created_at', { ascending: true }).limit(500).then(function (r) { return chk(r) || []; }); };
    A.dmSend = function (tid, text) { return sb.rpc('dm_send', { p_thread: tid, p_text: String(text || '') }).then(function (r) { chk(r); }); };
    A.groupMembers = function (gid) { return sb.rpc('group_members', { p_group: gid }).then(function (r) { return chk(r) || []; }); };
    A.loadChat = function (gid) {
      return Promise.all([sb.from('chat_messages').select('*').eq('group_id', gid).order('created_at', { ascending: false }).limit(200), sb.from('chat_mutes').select('user_id').eq('group_id', gid)])
        .then(function (r) { return { messages: (chk(r[0]) || []).reverse(), mutes: (chk(r[1]) || []).map(function (x) { return x.user_id; }) }; });
    };
    A.sendMessage = function (gid, text) { return sb.rpc('send_message', { p_group: gid, p_text: String(text || '') }).then(function (r) { chk(r); }); };
    A.deleteMessage = function (id) { return sb.from('chat_messages').delete().eq('id', id).then(function (r) { chk(r); }); };
    A.reportMessage = function (id) { return sb.rpc('report_message', { p_id: id }).then(function (r) { chk(r); }); };
    A.setMute = function (gid, uid_, on) { return (on ? sb.from('chat_mutes').upsert({ group_id: gid, user_id: uid_ }) : sb.from('chat_mutes').delete().eq('group_id', gid).eq('user_id', uid_)).then(function (r) { chk(r); }); };
    A.setHideOnline = function (on) { return sb.rpc('set_hide_online', { p_hide: !!on }).then(function (r) { chk(r); }); };
    A.regradeExam = function (id, aid) { return sb.rpc('regrade_exam', { p_exam: id, p_attempt: aid || null }).then(function (r) { chk(r); }); };
    A.setExamItem = function (aid, idx, val) { return sb.rpc('set_exam_item', { p_attempt: aid, p_index: idx, p_ok: !!val }).then(function (r) { chk(r); }); };
    A.setExamPoints = function (aid, idx, got) { return sb.rpc('set_exam_points', { p_attempt: aid, p_index: idx, p_got: parseFloat(String(got).replace(',', '.')) || 0 }).then(function (r) { chk(r); }); };
    A.addGoal = function (o) {
      var text = String(o.text || '').trim(); if (!text) return Promise.reject(new Error(__('Напишите цель.')));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(o.day || '')) return Promise.reject(new Error(__('Выберите день.')));
      return A.session().then(function (m) { return sb.from('goals').insert({ user_id: m.id, day: o.day, time: /^\d{2}:\d{2}$/.test(o.time || '') ? o.time : null, text: text.slice(0, 300) }).select('id').single().then(function (r) { return chk(r).id; }); });
    };
    A.updateGoal = function (id, patch) { return sb.from('goals').update(patch).eq('id', id).then(function (r) { chk(r); }); };
    A.deleteGoal = function (id) { return sb.from('goals').delete().eq('id', id).then(function (r) { chk(r); }); };
    A.setGoalTimer = function (id) {
      return A.session().then(function (m) {
        return sb.from('goals').update({ timer: false }).eq('user_id', m.id).then(function (r) {
          chk(r); if (!id) return;
          return sb.from('goals').update({ timer: true }).eq('id', id).then(function (x) { chk(x); });
        });
      });
    };
    A.deleteGroup = function (id) { return sb.rpc('group_delete', { p_id: id }).then(function (r) { return chk(r); }); };
    A.createGroup = function (name) {
      name = String(name).trim(); if (!name) return Promise.reject(new Error(__('Введите название группы.')));
      return sb.from('groups').insert({ name: name }).then(function (r) {
        if (r.error && r.error.code === '23505') throw new Error(__('Группа с таким названием уже есть.'));
        chk(r);
      });
    };
    A.setAvatar = function (id) { return sb.rpc('set_avatar', { p_avatar: String(id || '').slice(0, 30) }).then(function (r) { chk(r); }); };
    A.setMusic = function (url) { return sb.rpc('set_music', { p_url: String(url || '').trim().slice(0, 300) }).then(function (r) { chk(r); }); };
    A.clearMusic = function (uid) { return sb.rpc('admin_clear_music', { p_user: uid }).then(function (r) { chk(r); }); };
    A.setGroup = function (sid, gid) {
      return A.session().then(function (m) {
        if (m && m.role === 'manager') return sb.rpc('mgr_set_group', { p_user: sid, p_group: gid || null }).then(function (r) { chk(r); });
        return sb.rpc('assign_group', { p_student: sid, p_group: gid || null }).then(function (r) { chk(r); });
      });
    };
    /* ---- оплаты, одобрение, менеджер, активность (supabase/billing.sql) ---- */
    var BILL = function (fn, args) { return sb.rpc(fn, args).then(function (r) { return chk(r); }).catch(function (e) { if (new RegExp(fn).test(String(e && e.message)) && /function|schema cache/i.test(String(e && e.message))) throw new Error(__('На сервере нужно один раз запустить файл supabase/billing.sql (SQL Editor в Supabase).')); throw e; }); };
    A.approveStudent = function (sid, on) { return BILL('approve_student', { p_user: sid, p_on: on !== false }); };
    /* p_users передаётся только при закрытии отдельным ученикам (нужен обновлённый supabase/billing.sql) */
    A.lockSet = function (groups, secs, until, note, users) { var a = { p_groups: groups && groups.length ? groups : null, p_secs: (secs || []).join(''), p_until: until || null, p_note: note || null }; if (users && users.length) a.p_users = users; return BILL('lock_set', a); };
    A.lockLift = function (id) { return BILL('lock_lift', { p_id: id || null }); };
    A.lockPurge = function (groups, users, secs, word, note) { return sb.rpc('lock_purge', { p_groups: groups && groups.length ? groups : null, p_users: users && users.length ? users : null, p_secs: (secs || []).join(''), p_word: String(word || ''), p_note: note || null }).then(function (r) { return chk(r); }).catch(function (e) { if (/lock_purge/.test(String(e && e.message)) && /function|schema cache/i.test(String(e && e.message))) throw new Error(__('Сначала запустите в Supabase файл supabase/lock_purge.sql.')); throw e; }); };
    A.orderCreate = function (sid, secs, method) { return BILL('order_create', { p_user: sid, p_secs: (secs || []).join(''), p_method: method || 'card' }); };
    A.orderCashDecide = function (id, yes) { return BILL('order_cash_decide', { p_id: id, p_ok: !!yes }); };
    A.orderCancel = function (id) { return BILL('order_cancel', { p_id: id }); };
    A.subCancel = function (id) { return BILL('sub_cancel', { p_id: id }); };
    A.tuitionAdd = function (sid, start, amount, method, note) { return BILL('tuition_add', { p_user: sid, p_start: start || null, p_amount: parseInt(amount, 10), p_method: method || 'cash', p_note: note || null }); };
    A.tuitionUpdate = function (id, start, amount, method, note) { return BILL('tuition_update', { p_id: id, p_start: start || null, p_amount: parseInt(amount, 10), p_method: method || 'cash', p_note: note || null }); };
    A.tuitionDelete = function (id) { return BILL('tuition_delete', { p_id: id }); };
    A.tuitionRestore = function (id) { return BILL('tuition_restore', { p_id: id }); };
    A.trialSet = function (gid, until, secs) { return BILL('trial_set', { p_group: gid, p_until: until || null, p_secs: (secs || ['A', 'B', 'C', 'E']).join('') }); };
    A.setSectionPrice = function (v) { return BILL('set_section_price', { p_price: parseInt(v, 10) }); };
    A.setManager = function (email, on) { return BILL('set_manager', { p_email: String(email || '').trim(), p_on: on !== false }); };
    A.tgLinkStart = function () { return BILL('tg_link_start', {}); };
    A.noteAdd = function (sid, text) { return BILL('note_add', { p_user: sid, p_text: String(text || '') }); };
    A.noteDelete = function (id) { return BILL('note_delete', { p_id: id }); };
    A.actSession = function (dev) { return sb.rpc('act_session', { p_device: dev || '' }).then(function (r) { return r.error ? null : r.data; }, function () { return null; }); };
    A.actPush = function (sess, items) { return sb.rpc('act_push', { p_session: sess, p_items: items }).then(function () {}, function () {}); };
    A.setLang = function (l) { return sb.rpc('set_my_lang', { p_lang: l }).then(function () {}, function () {}); };
    A.actEvent = function (sess, page) { return sb.rpc('act_event', { p_session: sess, p_page: page }).then(function () {}, function () {}); };
    A.actEnd = function (sess) { return sb.rpc('act_end', { p_session: sess }).then(function () {}, function () {}); };
    A.actGet = function (sid) { return BILL('act_get', { p_user: sid }); };
    A.phoneStart = function (phone) { return sb.rpc('phone_start', { p_phone: String(phone || '') }).then(function (r) { var d = chk(r); return { phone: d.phone, bot: d.bot, token: d.token }; }); };
    A.phoneConfirm = function (code) { return sb.rpc('phone_confirm', { p_code: String(code || '').trim() }).then(function (r) { chk(r); }); };
    A.phoneManual = function (phone) { return sb.rpc('phone_manual', { p_phone: String(phone || '') }).then(function (r) { chk(r); }); };
    A.phoneApprove = function (sid, yes) { return sb.rpc('phone_approve', { p_user: sid, p_ok: !!yes }).then(function (r) { chk(r); }); };
    A.decideLink = function (id, status) { return sb.from('parent_links').update({ status: status }).eq('id', id).then(function (r) { chk(r); }); };
    A.requestChild = function (code) {
      return sb.rpc('request_child', { p_code: code }).then(function (r) { if (chk(r) !== 'ok') throw new Error(__('Код ребёнка не найден.')); });
    };
    A.addTeacher = function (email, all, gids) { return sb.rpc('add_teacher', { p_email: email, p_all: !!all, p_groups: gids }).then(function (r) { chk(r); }); };
    function devApply(p, res) { if (/^blocked/.test(res)) { p.device_blocked = true; p.device_label = res.replace(/^blocked:?/, ''); } return p; }
    A.deviceList = function () { return sb.rpc('device_list').then(function (r) { return chk(r) || []; }); };
    A.staffSetPassword = function (sid, pw) { return sb.rpc('staff_set_password', { p_user: sid, p_pass: String(pw || '') }).then(function (r) { return chk(r); }); };
    A.deviceApprove = function (email) { return sb.rpc('device_approve', { p_email: String(email || '').trim() }).then(function (r) { return chk(r); }); };
    A.deviceAdd = function (email, slot) { var a = { p_email: String(email || '').trim() }; if (slot === 1) a.p_slot = 1; return sb.rpc('device_add', a).then(function (r) { return chk(r); }); };
    A.deviceDrop = function (email, slot) { return sb.rpc('device_drop', { p_email: String(email || '').trim(), p_slot: slot }).then(function (r) { return chk(r); }); };
    A.deviceReject = function (email) { return sb.rpc('device_reject', { p_email: String(email || '').trim() }).then(function (r) { return chk(r); }); };
    A.deviceReset = function (email) { return sb.rpc('device_reset', { p_email: String(email || '').trim() }).then(function (r) { return chk(r); }); };
    A.accessList = function () { return sb.rpc('chem_access_list').then(function (r) { return chk(r) || []; }); };
    A.accessGrant = function (email, secs) { return sb.rpc('chem_grant', { p_email: String(email || '').trim(), p_secs: (secs || []).join('') }).then(function (r) { return chk(r); }); };
    A.accessRevoke = function (email, secs) { return sb.rpc('chem_revoke', { p_email: String(email || '').trim(), p_secs: secs && secs.length ? secs.join('') : 'ABCDE' }).then(function (r) { return chk(r); }); };
    A.removeTeacher = function (email) { return sb.rpc('remove_teacher', { p_email: email }).then(function (r) { chk(r); }); };
    return A;
  }

  var impl = live ? liveApi() : demoApi();
  Object.keys(impl).forEach(function (k) { API[k] = impl[k]; });
  API.NTOP = NTOP;
})();
