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
    var r = { kind: kind, detail: detail || '', strike: !!strike };
    S.queue.push(r); flush();
  }
  function flush() {
    if (!S || S.flushing || !S.queue.length) return; S.flushing = true;
    var r = S.queue[0];
    Promise.resolve().then(function () { return S.o.report(r.kind, r.detail, r.strike); }).then(function () { S.queue.shift(); }, function () { }).then(function () {
      S.flushing = false; if (S && S.queue.length && navigator.onLine !== false) setTimeout(flush, 400);
    });
  }

  /* ---- окна ---- */
  function modal(html, btnText, onOk, solid) {
    closeModal();
    var m = D.createElement('div'); m.className = 'proc-modal' + (solid ? ' solid' : '');
    m.innerHTML = '<div class="proc-card" role="alertdialog" aria-modal="true">' + html + '<div class="row" style="margin-top:16px"><button type="button" class="btn">' + esc(btnText) + '</button></div></div>';
    D.body.appendChild(m); S.modal = m;
    m.querySelector('button').onclick = function () { P.requestFS(); closeModal(); if (onOk) onOk(); };
  }
  function closeModal() { if (S && S.modal) { S.modal.remove(); S.modal = null; } }
  function notice(text) {
    var n = D.createElement('div'); n.className = 'proc-note'; n.textContent = text; D.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 3200);
  }

  /* ---- страйки ---- */
  function strike(reason, detail) {
    S.strikes++; var n = S.strikes, lim = S.o.limit;
    report(reason, (detail ? detail + '; ' : '') + n + '/' + lim, true);
    if (S.o.onStrike) S.o.onStrike(n);
    if (n >= lim) { setTimeout(function () { if (S && !S.ended) { S.ended = true; S.o.onEnd('limit'); } }, 50); }
  }
  /* «отсутствие» продолжается, пока страница скрыта, окно без фокуса или нет полного экрана */
  function awayReason() {
    if (D.hidden) return 'tab_hidden';
    if (!D.hasFocus()) return 'window_blur';
    if (S.fsOn && P.supportsFS() && !inFS()) return 'fullscreen_exit';
    return null;
  }
  function check() {
    if (!S || S.ended) return;
    var r = awayReason();
    if (r && !S.ep) {
      S.ep = { t: Date.now(), last: Date.now(), reasons: [r] };
      strike('left_page', r);
    } else if (r && S.ep) {
      if (S.ep.reasons.indexOf(r) < 0) { S.ep.reasons.push(r); report(r, '', false); }
      if (Date.now() - S.ep.last >= 60000) { S.ep.last = Date.now(); strike('away_long', Math.round((Date.now() - S.ep.t) / 1000) + 's'); }
    } else if (!r && S.ep) {
      var ep = S.ep, sec = Math.round((Date.now() - ep.t) / 1000); S.ep = null;
      report('returned', sec + 's', false);
      if (!S.ended) modal('<h3>' + esc(__('Вы покидали страницу экзамена')) + '</h3><p>' + esc(__('Нарушение ') + S.strikes + __(' из ') + S.o.limit + '. ' + __('Об этом уже знает учитель. При следующем нарушении работа завершится сама, решённые ответы будут засчитаны.')) + '</p>', __('Вернуться к экзамену'), null, true);
    }
    /* нужен полный экран, но он ещё не включён: просим включить, без штрафа */
    if (S.fsOn === false && P.supportsFS() && Date.now() > S.grace && !inFS() && !S.modal && !S.ep) {
      modal('<h3>' + esc(__('Нужен полный экран')) + '</h3><p>' + esc(__('Экзамен проходит в полноэкранном режиме. Нажмите кнопку, чтобы продолжить.')) + '</p>', __('Включить полный экран'), null, true);
    }
    if (inFS() && !S.fsOn) { S.fsOn = true; report('fullscreen_on', '', false); }
    if (S.modal && S.fsOn === false && inFS()) closeModal();
  }

  /* ---- мягкие нарушения: действие блокируется и записывается; каждые 3 подряд дают страйк ---- */
  function soft(kind, detail) {
    S.soft++; report(kind, detail, false); notice(__('Это действие запрещено на экзамене. Учитель видит попытку.'));
    if (S.soft % 3 === 0) strike('repeated_attempts', S.soft + '');
  }

  P.start = function (o) {
    if (S) P.stop();
    S = { o: o, strikes: o.strikes || 0, soft: 0, ep: null, off: [], timers: [], queue: [], fsOn: false, grace: Date.now() + 2500, last: Date.now(), ended: false, modal: null };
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
    listen(window, 'beforeunload', function (e) { if (S && !S.ended) { e.preventDefault(); e.returnValue = ''; } });
    try { history.pushState(null, '', location.href); } catch (e) {}
    listen(window, 'popstate', function () { try { history.pushState(null, '', location.href); } catch (e) {} soft('back_button', ''); });
    listen(window, 'offline', function () { report('offline', '', false); notice(__('Нет интернета. Ответы сохраняются на устройстве, продолжайте.')); });
    listen(window, 'online', function () { report('online', '', false); flush(); });
    ['mousemove', 'keydown', 'click', 'touchstart', 'input'].forEach(function (t) { listen(D, t, function () { S.last = Date.now(); S.idle = false; }, true); });
    listen(window, 'storage', function (e) { if (e.key === lockKey(o) && e.newValue && e.newValue.split('|')[0] !== TAB) soft('second_tab', ''); });

    var lk = function () { try { localStorage.setItem(lockKey(o), TAB + '|' + Date.now()); } catch (e) {} }; lk();
    S.timers.push(setInterval(lk, 2000));
    S.timers.push(setInterval(check, 500));
    S.timers.push(setInterval(function () {
      if (Date.now() - S.last > 180000 && !S.idle) { S.idle = true; report('idle', '3', false); }
      var w = window.outerWidth - window.innerWidth, h = window.outerHeight - window.innerHeight, open = w > 200 || h > 240;
      if (open && !S.dev) { S.dev = true; soft('devtools', Math.round(w) + 'x' + Math.round(h)); } else if (!open) S.dev = false;
    }, 1500));
    S.timers.push(setInterval(function () { if (S.o.ping) S.o.ping({ strikes: S.strikes, fs: inFS() }); }, 5000));
    report('started', P.supportsFS() ? 'fs' : 'no-fs', false);
    if (P.supportsFS()) { if (inFS()) { S.fsOn = true; } else { S.fsOn = false; } }
  };
  P.strikes = function () { return S ? S.strikes : 0; };
  P.note = function (kind, detail) { if (S) report(kind, detail, false); };
  P.stop = function () {
    if (!S) return; S.ended = true;
    S.timers.forEach(clearInterval); S.off.forEach(function (f) { f(); }); closeModal();
    if (S.wm) S.wm.remove(); D.body.classList.remove('exam-mode');
    try { localStorage.removeItem(lockKey(S.o)); } catch (e) {}
    exitFS(); S = null;
  };
})();
