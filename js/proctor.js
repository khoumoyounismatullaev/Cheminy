/* Защита экзамена. Сайт не может физически запретить выйти (Alt+Tab, телефон, второе устройство),
   поэтому он делает три вещи: блокирует то, что можно заблокировать, замечает остальное, а всё замеченное сразу отправляет учителю.
   Серьёзные нарушения (выход со страницы или из полного экрана, долгое отсутствие, повторные попытки) считаются «страйками»:
   первый страйк предупреждение, на втором работа завершается, решённые ответы засчитываются. */
(function () {
  var P = window.PROCTOR = {}, S = null;
  var D = document, root = D.documentElement;

  P.supportsFS = function () { return !!(root.requestFullscreen || root.webkitRequestFullscreen); };
  function inFS() { return !!(D.fullscreenElement || D.webkitFullscreenElement); }
  P.inFS = inFS;
  P.requestFS = function () {
    try { var p = (root.requestFullscreen || root.webkitRequestFullscreen || function () {}).call(root); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  };
  function exitFS() { try { if (inFS()) { var p = (D.exitFullscreen || D.webkitExitFullscreen).call(D); if (p && p.catch) p.catch(function () {}); } } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---- вторая вкладка: пока экзамен открыт в одной вкладке, вторую не пускаем ---- */
  var TAB = Math.random().toString(36).slice(2, 10);
  function lockKey(o) { return 'cheminy_ex_lock_' + o.user + '_' + o.exam; }
  P.otherTab = function (o) {
    try { var v = (localStorage.getItem(lockKey(o)) || '').split('|'); return v[0] && v[0] !== TAB && Date.now() - (+v[1] || 0) < 6000; } catch (e) { return false; }
  };

  function listen(t, type, fn, opt) { t.addEventListener(type, fn, opt); S.off.push(function () { t.removeEventListener(type, fn, opt); }); }

  function report(kind, detail, strike) {
    if (!S) return;
    var r = { kind: kind, detail: detail || '', strike: !!strike };
    S.queue.push(r); flush();
  }
  /* отправка по очереди; после завершения экзамена очередь досылается (последнее нарушение не теряется) */
  function flush(st) {
    st = st || S; if (!st || st.flushing || !st.queue.length) return; st.flushing = true;
    var r = st.queue[0];
    Promise.resolve().then(function () { return st.o.report(r.kind, r.detail, r.strike); }).then(function () { st.queue.shift(); }, function () { }).then(function () {
      st.flushing = false; if (st.queue.length && navigator.onLine !== false) setTimeout(function () { flush(st); }, 400);
    });
  }
  /* ---- окна ---- */
  function modal(html, btnText, onOk, solid, k) {
    closeModal();
    var m = D.createElement('div'); m.className = 'proc-modal' + (solid ? ' solid' : ''); m.dataset.k = k || '';
    m.innerHTML = '<div class="proc-card" role="alertdialog" aria-modal="true">' + html + '<div class="row" style="margin-top:16px"><button type="button" class="btn">' + esc(btnText) + '</button></div></div>';
    D.body.appendChild(m); S.modal = m;
    m.querySelector('button').onclick = function () { P.requestFS(); if (m.dataset.k === 'info' || !P.supportsFS()) closeModal(); if (onOk) onOk(); };
  }
  function closeModal() { if (S && S.modal) { S.modal.remove(); S.modal = null; } }
  function notice(text) {
    var n = D.createElement('div'); n.className = 'proc-note'; n.textContent = text; D.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 3200);
  }

  /* ---- страйки ---- */
  function strike(reason, detail) {
    S.strikes++; S.lastStrike = Date.now(); var n = S.strikes, lim = S.o.limit;
    report(reason, (detail ? detail + '; ' : '') + n + '/' + lim, true);
    if (S.o.onStrike) S.o.onStrike(n, !!S.awayT);
    if (S && n >= lim) endNow();
  }
  /* «Нарушение 1 из 3. На 3-м работа завершится.» / «Нарушение 2 из 3. Следующее завершит работу.» */
  function warnTxt() { var n = S.strikes, l = S.o.limit; return __('Нарушение') + ' ' + n + ' ' + __('из') + ' ' + l + '. ' + (n >= l - 1 ? __('Следующее завершит работу.') : __('На последнем работа завершится, ответы засчитаются.')); }
  function endNow() { if (!S) return; setTimeout(function () { if (S && !S.ended) { S.ended = true; closeModal(); S.o.onEnd('limit'); } }, 50); }
  /* Каждый уход считается отдельно: переключил вкладку или окно, вышел из полного экрана.
     Несколько сигналов от одного действия (например, Alt+Tab даёт и «потерю фокуса», и «выход из полного экрана») в пределах 2 секунд — одно нарушение. */
  function present() { return !D.hidden && D.hasFocus(); }
  function fsMissing() { return S.fsOn && P.supportsFS() && !inFS(); }
  function violation(kind) {
    if (S.ended) return;
    if (S.lastStrike && Date.now() - S.lastStrike < 2000) { report(kind, '', false); return; }
    strike('left_page', kind);
  }
  function check() {
    if (!S || S.ended || S.unloading) return;
    var pres = present(), fsm = fsMissing(), now = Date.now();
    if (!pres && !S.awayT) S.awayT = now;
    if (S.wasPresent && !pres) violation(D.hidden ? 'tab_hidden' : 'window_blur');
    if (S.wasFS && fsm) violation('fullscreen_exit');
    if (!S || S.ended) return;
    S.wasPresent = pres; S.wasFS = S.fsOn && !fsm;
    /* долго нет на странице: ещё одно нарушение каждую минуту */
    if (!pres) { if (now - S.awayT >= 60000 && now - (S.lastStrike || 0) >= 60000) { strike('away_long', Math.round((now - S.awayT) / 1000) + 's'); if (!S || S.ended) return; } }
    else if (S.awayT) { report('returned', Math.round((now - S.awayT) / 1000) + 's', false); if (S.lastStrike && S.lastStrike >= S.awayT - 2000) S.info = true; S.awayT = null; if (S.o.onStrike) S.o.onStrike(S.strikes, false); }
    /* без полного экрана работать нельзя: окно закрывает вопросы, пока ученик не вернёт полный экран */
    if (S.netBad) { /* пока не выключен интернет, показываем только это окно */ }
    else if (fsm) {
      if (!S.modal || S.modal.dataset.k !== 'fs') modal('<h3>' + esc(__('Вернитесь в полный экран')) + '</h3><p>' + esc(__('Вы вышли из полноэкранного режима или переключились на другое окно.') + ' ' + warnTxt()) + '</p>', __('Вернуться в полный экран'), null, true, 'fs');
    } else if (S.fsOn === false && P.supportsFS() && now > S.grace && !inFS()) {
      if (!S.modal) modal('<h3>' + esc(__('Нужен полный экран')) + '</h3><p>' + esc((S.o.kind === 'test' ? __('Тест проходит в полноэкранном режиме. Нажмите кнопку, чтобы продолжить.') : __('Экзамен проходит в полноэкранном режиме. Нажмите кнопку, чтобы продолжить.'))) + '</p>', __('Включить полный экран'), null, true, 'start');
    } else if (S.modal && (S.modal.dataset.k === 'fs' || S.modal.dataset.k === 'start') && inFS()) closeModal();
    if (!D.hidden && S.info && !S.modal && !S.netBad) { S.info = false; modal('<h3>' + esc((S.o.kind === 'test' ? __('Вы покидали страницу теста') : __('Вы покидали страницу экзамена'))) + '</h3><p>' + esc(warnTxt()) + '</p>', __('Понятно, продолжить'), null, false, 'info'); }
    if (inFS() && !S.fsOn) { S.fsOn = true; S.wasFS = true; }
  }

  /* ---- мягкие нарушения: действие блокируется и записывается; каждые 3 подряд дают страйк ---- */
  function soft(kind, detail) {
    S.soft++; report(kind, detail, false); notice((S.o.kind === 'test' ? __('Это действие запрещено во время теста. Учитель увидит попытку.') : __('Это действие запрещено на экзамене. Учитель видит попытку.')));
    if (S.soft % 3 === 0) strike('repeated_attempts', S.soft + '');
  }


  /* ---- режим «без интернета» ----
     Проверка сети: navigator.onLine плюс настоящий запрос к серверу сайта (в авиарежиме он не проходит). */
  function probeUrl() {
    var c = window.CHEMINY_CONFIG || {};
    return c.SUPABASE_URL ? String(c.SUPABASE_URL).replace(/\/$/, '') + '/auth/v1/health' : location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html';
  }
  P.netCheck = function () {
    if (navigator.onLine === false) return Promise.resolve(false);
    return new Promise(function (res) {
      var done = false, ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (!done) { done = true; if (ctl) ctl.abort(); res(false); } }, 3500);
      fetch(probeUrl() + (probeUrl().indexOf('?') < 0 ? '?' : '&') + 'p=' + Date.now(), { mode: 'no-cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function () { if (!done) { done = true; clearTimeout(t); res(true); } }, function () { if (!done) { done = true; clearTimeout(t); res(false); } });
    });
  };
  function netCheck() {
    if (!S || S.ended || !S.o.offline || S.netBusy) return; S.netBusy = true; var st = S;
    P.netCheck().then(function (on) {
      st.netBusy = false; st.netAt = Date.now(); if (S !== st || st.ended || !st.o.offline) return;
      if (on && !st.netBad) {
        st.netBad = true; strike('net_on', ''); if (!S || S.ended) return;
        modal('<h3>' + esc(__('Выключите интернет')) + '</h3><p>' + esc(__('Работа проходит без интернета. Вы включили интернет — это нарушение, учитель его увидит. Включите авиарежим (или выключите Wi‑Fi и мобильные данные), чтобы продолжить.')) + '</p>', __('Я выключил(а) интернет'), function () { netCheck(); }, true, 'net');
      } else if (!on && st.netBad) { st.netBad = false; report('net_off', '', false); if (st.modal && st.modal.dataset.k === 'net') closeModal(); }
    });
  }
  /* перед сдачей: интернет снова можно включать */
  P.allowNet = function () { if (!S) return; S.o.offline = false; S.netBad = false; if (S.modal && S.modal.dataset.k === 'net') closeModal(); };
  P.active = function () { return S ? S.o : null; };
  /* дослать очередь событий (ждём не дольше 15 секунд) */
  P.flushAll = function () {
    var st = S, t0 = Date.now();
    return new Promise(function (res) {
      (function loop() { if (!st || !st.queue.length || Date.now() - t0 > 15000) return res(); flush(st); setTimeout(loop, 500); })();
    });
  };
  function screen(html) { var m = D.createElement('div'); m.className = 'proc-modal solid net-gate'; m.innerHTML = '<div class="proc-card" role="dialog" aria-modal="true">' + html + '</div>'; D.body.appendChild(m); return m; }
  /* экран перед началом: ученик выключает интернет, кнопка «Начать» включается, когда сети нет */
  P.gate = function (o) {
    return new Promise(function (resolve, reject) {
      var m = screen('<span class="label" style="margin:0">' + esc(o.label || '') + '</span><h3>' + esc(__('Выключите интернет')) + '</h3>' +
        '<p>' + esc(__('Эта работа проходит без интернета: так нельзя спросить ответ у ИИ или в поисковике. Вопросы уже загружены на устройство.')) + '</p>' +
        '<ol class="net-steps"><li>' + esc(__('Включите авиарежим (на компьютере — выключите Wi‑Fi или отсоедините кабель).')) + '</li><li>' + esc(__('Дождитесь зелёной отметки ниже.')) + '</li><li>' + esc(__('Нажмите «Начать». Если включить интернет во время работы, это засчитается как нарушение.')) + '</li><li>' + esc(__('В конце сайт попросит снова включить интернет, чтобы отправить ответы.')) + '</li></ol>' +
        '<div class="net-st" data-s="on"><i></i><b>' + esc(__('Интернет включён')) + '</b></div>' +
        '<div class="row" style="margin-top:16px"><button type="button" class="btn" data-g="go" disabled>' + esc(__('Начать')) + '</button><button type="button" class="btn ghost" data-g="no">' + esc(__('Отмена')) + '</button></div>');
      var st = m.querySelector('.net-st'), go = m.querySelector('[data-g="go"]'), alive = true;
      function upd() { if (!alive) return; P.netCheck().then(function (on) { if (!alive) return; st.dataset.s = on ? 'on' : 'off'; st.querySelector('b').textContent = on ? __('Интернет включён — выключите его') : __('Интернета нет — можно начинать'); go.disabled = on; setTimeout(upd, on ? 1500 : 2500); }); }
      upd();
      m.addEventListener('click', function (e) {
        var g = e.target.closest('[data-g]'); if (!g) return;
        if (g.dataset.g === 'no') { alive = false; m.remove(); reject(new Error('cancel')); return; }
        P.netCheck().then(function (on) { if (on) { go.disabled = true; st.dataset.s = 'on'; return; } alive = false; P.requestFS(); m.remove(); resolve(); });
      });
    });
  };
  /* в конце: включить интернет, чтобы отправить ответы */
  P.waitOnline = function (o) {
    return new Promise(function (resolve) {
      var m = screen('<h3>' + esc(o.title || __('Включите интернет')) + '</h3><p>' + esc(o.text || __('Ответы сохранены на этом устройстве. Выключите авиарежим (включите Wi‑Fi или мобильные данные) — работа отправится сама.')) + '</p><div class="net-st" data-s="wait"><i></i><b>' + esc(__('Ждём интернет…')) + '</b></div>'), alive = true;
      (function loop() { if (!alive) return; P.netCheck().then(function (on) { if (on) { alive = false; m.querySelector('b').textContent = __('Интернет есть — отправляем…'); m.querySelector('.net-st').dataset.s = 'ok'; setTimeout(function () { m.remove(); resolve(); }, 400); } else setTimeout(loop, 2000); }); })();
    });
  };

  P.start = function (o) {
    if (S) P.stop();
    S = { o: o, strikes: o.strikes || 0, soft: 0, off: [], timers: [], queue: [], fsOn: false, grace: Date.now() + 1500, last: Date.now(), ended: false, modal: null, wasPresent: true, wasFS: false, awayT: null, lastStrike: 0 };
    D.body.classList.add('exam-mode');
    var wm = D.createElement('div'); wm.className = 'proc-wm';
    var txt = esc(o.name + ' · ' + o.code), svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="170"><text x="20" y="100" transform="rotate(-24 160 85)" font-family="Arial" font-size="15" fill="#000" fill-opacity="0.09">' + txt + '</text></svg>';
    wm.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")'; D.body.appendChild(wm); S.wm = wm;

    listen(D, 'visibilitychange', check); listen(window, 'blur', function () { setTimeout(check, 120); }); listen(window, 'focus', check);
    listen(D, 'fullscreenchange', check); listen(D, 'webkitfullscreenchange', check);
    ['copy', 'cut', 'paste'].forEach(function (t) { listen(D, t, function (e) { e.preventDefault(); soft(t, ''); }, true); });
    listen(D, 'contextmenu', function (e) { e.preventDefault(); soft('contextmenu', ''); }, true);
    ['dragstart', 'drop'].forEach(function (t) { listen(D, t, function (e) { e.preventDefault(); }, true); });
    listen(D, 'selectstart', function (e) { var t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return; e.preventDefault(); }, true);
    listen(window, 'beforeprint', function () { soft('print', ''); });
    listen(D, 'keydown', function (e) {
      var k = String(e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey, sh = e.shiftKey;
      if (e.key === 'F12' || (c && sh && 'ijckm'.indexOf(k) >= 0 && k.length === 1)) { e.preventDefault(); return soft('devtools_key', e.key); }
      if (c && ['c', 'v', 'x', 's', 'p', 'u', 'f', 'g', 'o', 'l', 'h', 'd', 'e', 'k', 'j'].indexOf(k) >= 0) { e.preventDefault(); return soft('shortcut', (e.ctrlKey ? 'Ctrl+' : 'Cmd+') + k.toUpperCase()); }
      if (c && k === 'a' && !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) { e.preventDefault(); return soft('shortcut', 'Ctrl+A'); }
      if (e.key === 'F5' || (c && k === 'r')) { e.preventDefault(); return soft('reload_key', e.key); }
      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); return soft('back_button', 'Alt+' + e.key); }
    }, true);
    listen(D, 'keyup', function (e) { if (e.key === 'PrintScreen') { try { navigator.clipboard.writeText(' '); } catch (x) {} soft('screenshot_key', 'PrintScreen'); } }, true);
    /* закрытие или перезагрузка страницы: здесь не наказываем; при повторном открытии сайт смотрит, сколько ученик отсутствовал */
    listen(window, 'pagehide', function () { if (S && !S.ended) { S.unloading = true; if (S.o.onUnload) S.o.onUnload(); } });
    listen(window, 'beforeunload', function (e) { if (S && !S.ended) { e.preventDefault(); e.returnValue = ''; } });
    try { history.pushState(null, '', location.href); } catch (e) {}
    listen(window, 'popstate', function () { try { history.pushState(null, '', location.href); } catch (e) {} soft('back_button', ''); });
    listen(window, 'offline', function () { if (S.o.offline) { netCheck(); return; } report('offline', '', false); notice(__('Нет интернета. Ответы сохраняются на устройстве, продолжайте.')); });
    listen(window, 'online', function () { if (S.o.offline) netCheck(); else { report('online', '', false); flush(S); } });
    ['mousemove', 'keydown', 'click', 'touchstart', 'input'].forEach(function (t) { listen(D, t, function () { S.last = Date.now(); S.idle = false; }, true); });
    listen(window, 'storage', function (e) { if (e.key === lockKey(o) && e.newValue && e.newValue.split('|')[0] !== TAB) soft('second_tab', ''); });

    var lk = function () { try { localStorage.setItem(lockKey(o), TAB + '|' + Date.now()); } catch (e) {} }; lk();
    S.timers.push(setInterval(lk, 2000));
    S.timers.push(setInterval(check, 500));
    /* режим «без интернета»: сеть проверяется каждые 5 секунд, а при нарушении — каждые 2 */
    S.timers.push(setInterval(function () { if (S && S.o.offline && (S.netBad || Date.now() - (S.netAt || 0) > 5000)) netCheck(); }, 1000));
    S.timers.push(setInterval(function () {
      if (Date.now() - S.last > 180000 && !S.idle) { S.idle = true; report('idle', '3', false); }
      var w = window.outerWidth - window.innerWidth, h = window.outerHeight - window.innerHeight, open = w > 200 || h > 240;
      if (open && !S.dev) { S.dev = true; soft('devtools', Math.round(w) + 'x' + Math.round(h)); } else if (!open) S.dev = false;
    }, 1500));
    S.timers.push(setInterval(function () { if (S.o.ping) S.o.ping({ strikes: S.strikes, fs: inFS() }); }, 5000));
    if (!o.resumed) report('started', (P.supportsFS() ? 'fs' : 'no-fs') + (o.offline ? ', offline' : ''), false);
    if (o.offline) netCheck();
    if (P.supportsFS() && inFS()) { S.fsOn = true; S.wasFS = true; }
    S.wasPresent = present();
    if (S.strikes >= o.limit) endNow();
  };
  P.strikes = function () { return S ? S.strikes : 0; };
  P.away = function () { return !!(S && S.awayT); };
  P.info = function () { if (S) S.info = true; };
  /* нарушение, замеченное снаружи (например, ученик закрыл вкладку и открыл экзамен заново) */
  P.violation = function (kind, detail) { if (S && !S.ended) { strike('left_page', kind + (detail ? ': ' + detail : '')); S.info = true; } };
  /* сервер знает больше нарушений (очистили данные браузера) — берём большее */
  P.setStrikes = function (n) { if (S && !S.ended && n > S.strikes) { S.strikes = n; if (S.o.onStrike) S.o.onStrike(n, !!S.awayT); if (n >= S.o.limit) endNow(); } };
  P.note = function (kind, detail) { if (S) report(kind, detail, false); };
  P.stop = function () {
    if (!S) return; S.ended = true;
    S.timers.forEach(clearInterval); S.off.forEach(function (f) { f(); }); closeModal();
    if (S.wm) S.wm.remove(); D.body.classList.remove('exam-mode');
    try { localStorage.removeItem(lockKey(S.o)); } catch (e) {}
    exitFS(); S = null;
  };
})();
