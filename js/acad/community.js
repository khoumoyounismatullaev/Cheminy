/* Раздел E · «Вопрос недели» (обсуждение с ответами учеников) и «Пространство учителей»
   (статьи учителей: черновик → на проверке → опубликовано администратором). Данные — API.acad*. */
(function () {
  var A = window.ACAD; A.hooks = A.hooks || [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(iso) { if (!iso) return ''; var d = new Date(iso); return d.getDate() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  var BLK = { phys: 'Физическая химия', inorg: 'Неорганическая химия', org: 'Органическая химия', anal: 'Анализ и эксперимент' };
  var ST = { draft: ['черновик', 'st-d'], pending: ['на проверке', 'st-p'], approved: ['опубликовано', 'st-a'], rejected: ['на доработке', 'st-r'] };

  /* простая разметка: ## заголовок, ### подзаголовок, - список, **жирный**, *курсив*, [текст](https://…) */
  A.md = function (src) {
    function inl(t) {
      return esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>')
        .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    }
    return String(src || '').replace(/\r/g, '').split(/\n\s*\n/).map(function (b) {
      b = b.trim(); if (!b) return '';
      if (/^### /.test(b)) return '<h3>' + inl(b.slice(4)) + '</h3>';
      if (/^## /.test(b)) { var ls = b.split('\n'); return '<h2>' + inl(ls[0].slice(3)) + '</h2>' + (ls.length > 1 ? A.md(ls.slice(1).join('\n')) : ''); }
      var lines = b.split('\n');
      if (lines.every(function (l) { return /^- /.test(l); })) return '<ul>' + lines.map(function (l) { return '<li>' + inl(l.slice(2)) + '</li>'; }).join('') + '</ul>';
      return '<p>' + lines.map(inl).join('<br>') + '</p>';
    }).join('');
  };

  /* ================= Вопрос недели ================= */
  var Q = A.questions = [
    { q: 'Почему лёд плавает на воде, хотя почти все вещества в твёрдом виде тонут в собственном расплаве? Что случилось бы с жизнью в озёрах, если бы лёд тонул?', a: 17 },
    { q: 'Можно ли построить вечный двигатель на химической реакции, если её энергию возвращать обратно? Какой закон это запрещает — первый или второй закон термодинамики?', a: 2 },
    { q: 'Железо ржавеет, а золото — нет, хотя оба металлы. Объясните разницу через электродные потенциалы и предложите способ сделать железо «почти золотым» по стойкости.', a: 10 },
    { q: 'Если катализатор одинаково ускоряет прямую и обратную реакцию, зачем он нужен в обратимом процессе синтеза аммиака?', a: 12 },
    { q: 'Энантиомеры имеют одинаковые температуры кипения и плотность. Почему же лекарства стараются выпускать в виде одного энантиомера?', a: 24 },
    { q: 'Алмаз — самое твёрдое природное вещество, но он сгорает в кислороде. Графит из того же углерода проводит ток, а алмаз — нет. Как одно строение объясняет все три факта?', a: 19 },
    { q: 'Должна ли химическая промышленность быть «зелёной», даже если это дороже? Найдите пример, когда зелёный процесс оказался ещё и дешевле.', a: 26 },
    { q: 'При 50 °C pH чистой воды около 6,6. Значит ли это, что горячая вода — кислота?', a: 18 },
    { q: 'Модель атома Бора неверна. Зачем её изучают в школе, и где проходит граница между полезной моделью и ошибкой?', a: 15 },
    { q: 'Жидкий кислород притягивается к магниту, а жидкий азот — нет. Что это говорит о пределах структурных формул с «чёрточками»?', a: 16 }
  ];
  A.qOf = function (w) { var N = Q.length; return Q[((w % N) + N) % N]; };
  A.qweek = function (ctx, wArg) {
    var cur = A.weekNo(), w = wArg == null || isNaN(wArg) ? cur : Math.min(cur, Math.max(0, wArg)), q = A.qOf(w), art = A.byN[q.a];
    var h = '<div class="ax" id="axqw" data-w="' + w + '"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление · ' + (w === cur ? 'эта неделя' : 'архив') + '</span><h1>Вопрос недели</h1>' +
      '<section class="ax-disc"><span class="ax-kick">' + (w === cur ? 'Обсуждаем до воскресенья' : 'Обсуждение закрыто') + '</span><p>' + q.q + '</p>' + (art ? '<a href="#/e/a/' + art.n + '">К обсуждению: «' + art.title + '» →</a>' : '') + '</section>' +
      '<p class="ax-lead">Как устроено: сначала напишите свой ответ — после этого откроются ответы других. Учитель отмечает 📌 лучшие ответы. Пишите аргументированно: факты, формулы, ссылки на опыт.</p>' +
      (w === cur ? '<div class="axq-form"><textarea id="axqT" rows="5" maxlength="2000" placeholder="Ваш ответ — от одного полного предложения"></textarea><div class="axm-ctl"><button class="btn" type="button" id="axqSend">Отправить ответ</button><span class="muted small" id="axqN">0 / 2000</span></div></div>' : '') +
      '<div id="axqList" class="axq-list"><p class="muted">Загрузка…</p></div>';
    var arch = []; for (var k = 1; k <= 4 && cur - k >= 0; k++) arch.push(cur - k);
    if (w !== cur) arch = [cur].concat(arch.filter(function (x) { return x !== w; })).slice(0, 4);
    if (arch.length) h += '<h2 class="ax-h2" style="margin-top:28px">' + (w === cur ? 'Прошлые вопросы' : 'Другие недели') + '</h2><div class="axp-list">' + arch.map(function (x) { return '<a class="axp" href="#/e/q/' + x + '"><span class="axp-k">' + (x === cur ? 'эта неделя' : 'неделя ' + (x + 1)) + '</span><b>' + A.qOf(x).q.slice(0, 110) + (A.qOf(x).q.length > 110 ? '…' : '') + '</b></a>'; }).join('') + '</div>';
    return h + '</div>';
  };
  A.hooks.push(function (ctx) {
    var root = document.getElementById('axqw'); if (!root) return;
    var w = +root.dataset.w, cur = w === A.weekNo(), me = ctx.me || {}, staff = me.role === 'admin' || me.role === 'teacher', LIST = document.getElementById('axqList');
    function draw(list) {
      var mine = list.some(function (c) { return c.user_id === me.id; }), open = staff || mine || !cur;
      list.sort(function (a, b) { return (b.pinned - a.pinned) || (a.created_at < b.created_at ? -1 : 1); });
      var vis = open ? list : list.filter(function (c) { return c.user_id === me.id; });
      var h = '<p class="muted small">' + __('Ответов:') + ' ' + list.length + (open ? '' : __(' · ответы других откроются после вашего')) + '</p>';
      h += vis.map(function (c) {
        var tools = (staff ? '<button type="button" class="ax-chip" data-pin="' + c.id + '">' + (c.pinned ? 'снять 📌' : '📌 лучший') + '</button><button type="button" class="ax-chip" data-hide="' + c.id + '">' + (c.hidden ? 'показать' : 'скрыть') + '</button>' : '') +
          ((c.user_id === me.id || me.role === 'admin') ? '<button type="button" class="ax-chip" data-del="' + c.id + '">удалить</button>' : '');
        return '<div class="axq-c' + (c.pinned ? ' pin' : '') + (c.hidden ? ' hid' : '') + '"><div class="axq-h"><b>' + esc(c.author || 'Участник') + '</b><span>' + (c.author_role === 'teacher' ? 'учитель' : c.author_role === 'admin' ? 'администратор' : 'ученик') + ' · ' + day(c.created_at) + (c.pinned ? ' · 📌 лучший ответ' : '') + (c.hidden ? ' · скрыт' : '') + '</span></div><p>' + esc(c.body).replace(/\n/g, '<br>') + '</p>' + (tools ? '<div class="ax-chips sm">' + tools + '</div>' : '') + '</div>';
      }).join('');
      LIST.innerHTML = h || __('<p class="muted">Пока никто не ответил — будьте первым.</p>');
    }
    function reload() { API.acadComments(w).then(draw).catch(function (e) { LIST.innerHTML = '<p class="muted">' + esc(API.niceError ? API.niceError(e) : e.message) + '</p>'; }); }
    var T = document.getElementById('axqT');
    if (T) {
      T.addEventListener('input', function () { document.getElementById('axqN').textContent = T.value.length + ' / 2000'; });
      document.getElementById('axqSend').addEventListener('click', function () {
        var b = this; b.disabled = true;
        API.acadAddComment(w, T.value).then(function () { T.value = ''; ctx.toast && ctx.toast(__('Ответ опубликован.')); reload(); }).catch(ctx.fail).then(function () { b.disabled = false; });
      });
    }
    root.addEventListener('click', function (e) {
      var p = e.target.closest('[data-pin]'), hd = e.target.closest('[data-hide]'), d = e.target.closest('[data-del]');
      if (p) API.acadComments(w).then(function (l) { var c = l.filter(function (x) { return x.id === p.dataset.pin; })[0]; return API.acadModComment(c.id, { pinned: !c.pinned }); }).then(reload).catch(ctx.fail);
      if (hd) API.acadComments(w).then(function (l) { var c = l.filter(function (x) { return x.id === hd.dataset.hide; })[0]; return API.acadModComment(c.id, { hidden: !c.hidden }); }).then(reload).catch(ctx.fail);
      if (d && confirm('Удалить ответ?')) API.acadDelComment(d.dataset.del).then(reload).catch(ctx.fail);
    });
    reload();
  });

  /* ================= Пространство учителей ================= */
  A.authors = function (ctx, sub, id) {
    var me = ctx.me || {}, staff = me.role === 'admin' || me.role === 'teacher';
    if (sub === 'new' || sub === 'edit') {
      if (!staff) return null;
      return '<div class="ax" id="axed" data-id="' + esc(id || '') + '"><a class="crumb link" href="#/e/au">← Пространство учителей</a><h1>' + (sub === 'new' ? 'Новая статья' : 'Редактирование') + '</h1>' +
        '<p class="ax-lead">Пишите для учеников: понятно, с примерами и источниками. После отправки статью проверит администратор; до публикации её видите только вы и он.</p>' +
        '<div class="axe"><label>Блок<select id="edB">' + Object.keys(BLK).map(function (k) { return '<option value="' + k + '">' + BLK[k] + '</option>'; }).join('') + '</select></label>' +
        '<label>Заголовок<input id="edT" maxlength="200" placeholder="Например: Почему медный купорос синий"></label>' +
        '<label>Кратко (лид, до 600 знаков)<textarea id="edD" rows="2" maxlength="600"></textarea></label>' +
        '<label>Текст<textarea id="edX" rows="16" maxlength="40000" placeholder="## Заголовок раздела&#10;Абзац текста. **Жирный**, *курсив*.&#10;&#10;- пункт списка&#10;- ещё пункт"></textarea></label>' +
        '<p class="muted small">Разметка: <code>## раздел</code>, <code>### подраздел</code>, <code>- список</code>, <code>**жирный**</code>, <code>*курсив*</code>, <code>[текст](https://ссылка)</code>. Пустая строка — новый абзац. Картинки пока не поддерживаются: опишите опыт словами или таблицей.</p>' +
        '<label>Источники<textarea id="edS" rows="3" maxlength="4000" placeholder="Книги, статьи, сайты — по одному в строке"></textarea></label>' +
        '<div class="axm-ctl"><button class="btn ghost" type="button" data-sv="draft">Сохранить черновик</button><button class="btn" type="button" data-sv="pending">Отправить на проверку</button><button class="btn ghost" type="button" id="edPv">Предпросмотр</button></div><div id="edPrev" class="axu-body" hidden></div></div></div>';
    }
    if (sub === 'p') return '<div class="ax" id="axpost" data-id="' + esc(id) + '"><a class="crumb link" href="#/e/au">← Пространство учителей</a><div id="axpostIn"><p class="muted">Загрузка…</p></div></div>';
    return '<div class="ax" id="axau"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление</span><h1>Пространство учителей</h1>' +
      '<p class="ax-lead">Статьи учителей Cheminy и приглашённых преподавателей: опыты с уроков, разборы трудных вопросов, методические находки. Каждая статья проходит проверку администратора перед публикацией.</p>' +
      (staff ? '<div class="axm-ctl"><a class="btn" href="#/e/au/new">✍️ Написать статью</a></div>' : '') +
      '<div class="axu-steps"><div><b>1</b>Учитель пишет черновик</div><div><b>2</b>Отправляет на проверку</div><div><b>3</b>Администратор публикует или возвращает с отзывом</div><div><b>4</b>Статью читают ученики раздела E</div></div>' +
      '<div id="axauList"><p class="muted">Загрузка…</p></div></div>';
  };
  function card(p, me) {
    var st = ST[p.status] || ST.draft;
    return '<a class="axp axu-card" href="#/e/au/p/' + p.id + '"><span class="axp-k">' + BLK[p.blk] + (p.status !== 'approved' ? ' · <i class="axu-st ' + st[1] + '">' + st[0] + '</i>' : '') + '</span><b>' + esc(p.title) + '</b><small>' + esc(p.author) + ' · ' + day(p.published_at || p.updated_at) + '</small>' + (p.dek ? '<span class="axu-dek">' + esc(p.dek) + '</span>' : '') + '</a>';
  }
  A.hooks.push(function (ctx) {
    var me = ctx.me || {}, staff = me.role === 'admin' || me.role === 'teacher';
    var L = document.getElementById('axauList');
    if (L) API.acadPosts().then(function (ps) {
      var pub = ps.filter(function (p) { return p.status === 'approved'; }).sort(function (a, b) { return a.published_at < b.published_at ? 1 : -1; });
      var pend = me.role === 'admin' ? ps.filter(function (p) { return p.status === 'pending'; }) : [];
      var mine = ps.filter(function (p) { return p.author_id === me.id && p.status !== 'approved'; });
      var h = '';
      if (pend.length) h += '<h2 class="ax-h2">На проверке · ' + pend.length + '</h2><div class="axp-list">' + pend.map(function (p) { return card(p, me); }).join('') + '</div>';
      if (mine.length) h += '<h2 class="ax-h2">Мои черновики и отправленные</h2><div class="axp-list">' + mine.map(function (p) { return card(p, me); }).join('') + '</div>';
      h += '<h2 class="ax-h2">Опубликованные · ' + pub.length + '</h2>' + (pub.length ? '<div class="axp-list">' + pub.map(function (p) { return card(p, me); }).join('') + '</div>' : '<p class="muted">Пока нет опубликованных статей.</p>');
      L.innerHTML = h;
    }).catch(function (e) { L.innerHTML = '<p class="muted">' + esc(API.niceError ? API.niceError(e) : e.message) + '</p>'; });

    var P = document.getElementById('axpost');
    var BOX = document.getElementById('axpostIn');
    if (P) API.acadPosts().then(function (ps) {
      var p = ps.filter(function (x) { return x.id === P.dataset.id; })[0], box = BOX;
      if (!p) { box.innerHTML = __('<p class="muted">Статья не найдена или ещё не опубликована.</p>'); return; }
      var own = p.author_id === me.id, adm = me.role === 'admin', st = ST[p.status];
      var h = '<article class="ax-art"><header class="ax-ahead"><div class="ax-chips sm"><span class="ax-chip on">' + BLK[p.blk] + '</span><span class="ax-chip axu-st ' + st[1] + '">' + st[0] + '</span></div><h1>' + esc(p.title) + '</h1>' + (p.dek ? '<p class="ax-dek">' + esc(p.dek) + '</p>' : '') +
        '<div class="ax-by">Автор: ' + esc(p.author) + (p.published_at ? ' · опубликовано ' + day(p.published_at) : ' · изменено ' + day(p.updated_at)) + ' · ✓ проверка администратора' + (p.status === 'approved' ? ' пройдена' : ' ещё не пройдена') + '</div></header>' +
        (p.review_note && (own || adm) ? '<div class="ax-box key"><div class="ax-box-h"><span>📝</span>Отзыв администратора</div><div class="ax-box-b"><p>' + esc(p.review_note).replace(/\n/g, '<br>') + '</p></div></div>' : '') +
        '<div class="axu-body">' + A.md(p.body) + '</div>' +
        (p.sources ? '<section class="ax-sec ax-src"><h2>Источники</h2><ol>' + p.sources.split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>' : '') + '</article>';
      var tools = '';
      if (own && p.status !== 'approved') tools += '<a class="btn ghost" href="#/e/au/edit/' + p.id + '">Редактировать</a>' + (p.status !== 'pending' ? '<button class="btn" type="button" data-act="send">Отправить на проверку</button>' : '');
      if (adm && p.status !== 'approved') tools += '<button class="btn" type="button" data-act="approve">✓ Опубликовать</button><button class="btn ghost" type="button" data-act="reject">Вернуть на доработку</button>';
      if (adm && p.status === 'approved') tools += '<button class="btn ghost" type="button" data-act="unpub">Снять с публикации</button>';
      if ((own && p.status !== 'approved') || adm) tools += '<button class="btn ghost" type="button" data-act="del">Удалить</button>';
      if (tools) h += '<div class="axu-tools">' + (adm ? '<label class="axe">Отзыв автору<textarea id="axNote" rows="3" maxlength="2000">' + esc(p.review_note) + '</textarea></label>' : '') + '<div class="axm-ctl">' + tools + '</div></div>';
      box.innerHTML = h;
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act, note = (document.getElementById('axNote') || {}).value || '';
        var done = function (m) { return function () { ctx.toast && ctx.toast(m); var t = a === 'del' ? '#/e/au' : '#/e/au/p/' + p.id; if (location.hash === t) { if (A.rerender) A.rerender(); } else location.hash = t; }; };
        if (a === 'approve') API.acadReview(p.id, 'approved', note).then(done('Статья опубликована.')).catch(ctx.fail);
        if (a === 'reject') { if (!note.trim()) { ctx.toast && ctx.toast(__('Напишите отзыв: что исправить.')); return; } API.acadReview(p.id, 'rejected', note).then(done(__('Статья возвращена автору.'))).catch(ctx.fail); }
        if (a === 'unpub') API.acadReview(p.id, 'draft', note).then(done('Статья снята с публикации.')).catch(ctx.fail);
        if (a === 'send') API.acadSavePost(Object.assign({}, p, { status: 'pending' })).then(done('Отправлено на проверку.')).catch(ctx.fail);
        if (a === 'del' && confirm('Удалить статью безвозвратно?')) API.acadDeletePost(p.id).then(done('Статья удалена.')).catch(ctx.fail);
      });
    }).catch(ctx.fail);

    var E = document.getElementById('axed');
    if (E) {
      var $ = function (i) { return E.querySelector('#' + i); }, id = E.dataset.id;
      if (id) API.acadPosts().then(function (ps) { var p = ps.filter(function (x) { return x.id === id; })[0]; if (!p || !document.body.contains(E)) return; $('edB').value = p.blk; $('edT').value = p.title; $('edD').value = p.dek; $('edX').value = p.body; $('edS').value = p.sources; });
      $('edPv').addEventListener('click', function () { var pv = $('edPrev'); pv.hidden = !pv.hidden; pv.innerHTML = '<h1>' + esc($('edT').value) + '</h1>' + A.md($('edX').value); });
      E.addEventListener('click', function (e) {
        var b = e.target.closest('[data-sv]'); if (!b) return; b.disabled = true;
        API.acadSavePost({ id: id || null, blk: $('edB').value, title: $('edT').value, dek: $('edD').value, body: $('edX').value, sources: $('edS').value, status: b.dataset.sv })
          .then(function (nid) { ctx.toast && ctx.toast(b.dataset.sv === 'pending' ? __('Отправлено на проверку администратору.') : __('Черновик сохранён.')); location.hash = '#/e/au/p/' + (nid || id); })
          .catch(ctx.fail).then(function () { b.disabled = false; });
      });
    }
  });
})();
