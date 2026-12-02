/* Музыка в профиле: встроенный плеер YouTube, полоса внизу страницы. Живёт вне #app, поэтому не прерывается при смене страниц. */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var M = window.MUSIC = {};
  /* 10 готовых вариантов без лицензионных ограничений: список согласуется с администратором, у каждого трека проверяется лицензия. */
  I18N.data(function () { M.PRESETS = [
    { title: __('Глубокий фокус'), url: 'https://www.youtube.com/watch?v=u0Riy2fTBvU' },
    { title: __('Утренний чай'), url: 'https://www.youtube.com/watch?v=IYd1-cPwQCk' },
    { title: __('Тихая библиотека'), url: 'https://www.youtube.com/watch?v=f8u6riOK3Qk' },
    { title: __('Облака'), url: 'https://www.youtube.com/watch?v=Id4mjy6viLA' },
    { title: __('Тёплый свет'), url: 'https://www.youtube.com/watch?v=3mNYh_27x5k' },
    { title: __('Спокойный ритм'), url: 'https://www.youtube.com/watch?v=7gtIh5dF9Xk' },
    { title: __('Мягкая волна'), url: 'https://www.youtube.com/watch?v=S-dRotOi01Q' }
    /* Чтобы добавить вариант: { title: 'Название', url: 'ссылка YouTube' }. */
  ]; });
  var player = null, apiState = 0, pending = null, cur = null, playing = false, locked = false, title = '', bar = null;
  /* громкость и место панели запоминаются на этом устройстве */
  var vol = 60, muted = false, pos = { side: 'right', y: 0.75, min: false, bx: 1 };
  try { var sv = JSON.parse(localStorage.getItem('cheminy_music_ui') || 'null'); if (sv) { if (sv.vol >= 0 && sv.vol <= 100) vol = sv.vol; muted = !!sv.muted; if (sv.side === 'left' || sv.side === 'right') pos.side = sv.side; if (sv.y >= 0 && sv.y <= 1) pos.y = sv.y; pos.min = !!sv.min; } } catch (e) {}
  function store() { try { localStorage.setItem('cheminy_music_ui', JSON.stringify({ vol: vol, muted: muted, side: pos.side, y: pos.y, min: pos.min })); } catch (e) {} }
  /* на iPhone и iPad браузер не даёт сайту менять громкость: только кнопки устройства */
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  M.parse = function (url) {
    url = String(url || '').trim(); if (!url) return null;
    var u; try { u = new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\.|^m\./, ''), id = null, list = u.searchParams.get('list');
    if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (h === 'youtube.com' || h === 'music.youtube.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else { var m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/); if (m) id = m[1]; }
    } else return null;
    if (id && !/^[\w-]{11}$/.test(id)) id = null;
    if (list && !/^[\w-]{10,60}$/.test(list)) list = null;
    if (!id && !list) return null;
    return { id: id, list: list };
  };
  function loadApi(cb) {
    if (window.YT && YT.Player) return cb();
    pending = cb;
    if (apiState) return; apiState = 1;
    window.onYouTubeIframeAPIReady = function () { apiState = 2; if (pending) pending(); pending = null; };
    var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { apiState = 0; M.error(__('Не удалось загрузить плеер. Проверьте интернет.')); }; document.head.appendChild(s);
  }
  var IC = {
    play: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 5.5v13l9-6.5zM16 5.5h2.5v13H16z" fill="currentColor"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };
  var EQ = '<span class="mb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  /* подписи плеера переводятся заново при смене языка */
  var LBL = { pp: 'Пауза или пуск', next: 'Следующий трек', min: 'Свернуть', open: 'Показать плеер', mute: 'Без звука' };
  function relabel() {
    if (!bar) return;
    Object.keys(LBL).forEach(function (k) { var b = bar.querySelector('[data-m="' + k + '"]'); if (b) { b.setAttribute('aria-label', __(LBL[k])); b.title = __(LBL[k]); } });
    var v = bar.querySelector('.mb-vol'); if (v) v.setAttribute('aria-label', __('Громкость'));
    var g = bar.querySelector('.mb-grip'); if (g) g.title = __('Перетащите, чтобы передвинуть');
    var lb = bar.querySelector('.mb-lbl'); if (lb) lb.textContent = __('Музыка');
    var io = bar.querySelector('.mb-ios'); if (io) io.textContent = __('На iPhone и iPad громкость меняется кнопками устройства.');
    var l = document.getElementById('mblock'); if (l) l.textContent = __('Во время теста музыку переключить нельзя');
  }
  I18N.on(function () { relabel(); sync(); });

  /* Раскрытый плеер стоит внизу экрана; на ноутбуке его можно вести влево и вправо, у краёв и середины он примагничивается.
     Свёрнутая стрелка стоит у правого или левого края; её можно вести вверх и вниз и переносить на другую сторону. */
  var EDGE = 10, MAG = 40;
  function tabLimits() { var h = bar.offsetHeight || 42; return [window.innerWidth <= 900 ? 72 : 12, Math.max(12, window.innerHeight - h - 12)]; }
  /* правая граница бокового меню с разделами (на ноутбуке); середина считается между ней и правым краем экрана */
  function sideRight() { var sd = document.querySelector('.shell .side'); return sd && window.innerWidth > 900 ? sd.getBoundingClientRect().right : 0; }
  function barRange() { return Math.max(0, window.innerWidth - bar.offsetWidth - EDGE * 2); }
  function place() {
    if (!bar) return;
    bar.classList.toggle('min', pos.min);
    bar.classList.toggle('side-l', pos.min && pos.side === 'left'); bar.classList.toggle('side-r', pos.min && pos.side !== 'left');
    if (pos.min) {
      bar.style.left = bar.style.right = '';
      var lim = tabLimits(); bar.style.top = Math.round(lim[0] + (lim[1] - lim[0]) * pos.y) + 'px';
    } else {
      bar.style.right = 'auto'; bar.style.left = Math.round(EDGE + barRange() * pos.bx) + 'px';
      bar.style.top = Math.max(0, window.innerHeight - bar.offsetHeight - EDGE) + 'px';
    }
    /* стрелки: у свёрнутой смотрит внутрь экрана, у кнопки «свернуть» — к краю, где окажется стрелка */
    var tabArr = bar.querySelector('.mb-arr'), hide = bar.querySelector('[data-m="min"]');
    if (tabArr) tabArr.innerHTML = pos.side === 'left' ? IC.right : IC.left;
    if (hide) hide.innerHTML = pos.side === 'left' ? IC.left : IC.right;
  }
  window.addEventListener('resize', place);

  /* перетаскивание: страница при этом не прокручивается и не масштабируется */
  function dragInit() {
    var st = null;
    bar.addEventListener('pointerdown', function (e) {
      var h = e.target.closest('[data-drag]'); if (!h || e.button > 0) return;
      if (!pos.min && barRange() < 8) return;   /* телефон: плеер во всю ширину, двигать некуда */
      var r = bar.getBoundingClientRect();
      st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, tab: pos.min };
      try { h.setPointerCapture(e.pointerId); } catch (x) {}
    });
    bar.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      if (!st.moved && Math.abs(e.clientX - st.x0) + Math.abs(e.clientY - st.y0) < 6) return;
      st.moved = true; e.preventDefault(); bar.classList.add('drag');
      var w = bar.offsetWidth, hh = bar.offsetHeight, x = e.clientX - st.dx;
      if (st.tab) {
        /* стрелка: свободно, отпустим — прилипнет к ближайшему краю */
        bar.style.right = 'auto'; bar.style.left = Math.max(0, Math.min(window.innerWidth - w, x)) + 'px';
        bar.style.top = Math.max(0, Math.min(window.innerHeight - hh, e.clientY - st.dy)) + 'px';
      } else {
        /* плеер: только вдоль нижнего края, с магнитом к левому краю, середине и правому краю */
        var min = EDGE, max = EDGE + barRange(), sr = sideRight(), mid = (sr + window.innerWidth - w) / 2;
        x = Math.max(min, Math.min(max, x));
        [min, sr ? sr + EDGE : min, mid, max].forEach(function (m) { if (Math.abs(x - m) < MAG) x = m; });
        bar.style.left = Math.round(x) + 'px';
      }
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var moved = st.moved, tab = st.tab; st = null; bar.classList.remove('drag');
      if (!moved) return;
      var r = bar.getBoundingClientRect();
      if (tab) {
        var lim = tabLimits();
        pos.side = r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
        pos.y = lim[1] > lim[0] ? Math.max(0, Math.min(1, (r.top - lim[0]) / (lim[1] - lim[0]))) : 1;
      } else {
        var rg = barRange(); pos.bx = rg ? Math.max(0, Math.min(1, (r.left - EDGE) / rg)) : 1;
      }
      bar.dataset.justDragged = '1'; setTimeout(function () { delete bar.dataset.justDragged; }, 50);
      store(); place();
    }
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  }

  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'musicbar'; bar.className = 'musicbar'; bar.hidden = true;
    bar.innerHTML = '<div class="mb-yt"><div id="mbplayer"></div></div>' +
      '<div class="mb-full"><div class="mb-top"><span class="mb-grip" data-drag aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' + EQ +
      '<div class="mb-name" data-drag><small class="mb-lbl"></small><span class="mb-title" id="mbtitle"></span></div><button type="button" class="mb-b mb-hide" data-m="min"></button></div>' +
      '<div class="mb-ctl"><button type="button" class="mb-b mb-pp" data-m="pp"></button><button type="button" class="mb-b" data-m="next">' + IC.next + '</button>' +
      '<button type="button" class="mb-b" data-m="mute"></button><input type="range" class="mb-vol" min="0" max="100" step="1"><span class="mb-pct"></span></div>' +
      '<div class="mb-ios"' + (IOS ? '' : ' hidden') + '></div><div class="mb-lock" id="mblock" hidden></div></div>' +
      '<button type="button" class="mb-tab" data-m="open" data-drag>' + EQ + '<span class="mb-arr"></span></button>';
    document.body.appendChild(bar);
    if (IOS) bar.classList.add('ios');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b || bar.dataset.justDragged) return; var k = b.dataset.m;
      if (k === 'min') { pos.min = true; store(); place(); return; }
      if (k === 'open') { pos.min = false; store(); place(); return; }
      if (locked || !player) return;
      if (k === 'pp') { if (playing) player.pauseVideo(); else { player.playVideo(); checkStart(2500); } }
      if (k === 'next') { try { player.nextVideo(); } catch (x) {} }
      if (k === 'mute') { setVol(muted || vol === 0 ? Math.max(vol, 30) : vol, !(muted || vol === 0)); }
    });
    bar.querySelector('.mb-vol').addEventListener('input', function (e) { if (locked) { e.target.value = vol; return; } setVol(+e.target.value, false); });
    dragInit(); relabel(); place();
    return bar;
  }
  /* громкость 0–100; ползунок закрашивается ровно до выбранного значения */
  function setVol(v, mute) {
    vol = Math.max(0, Math.min(100, Math.round(v))); muted = !!mute; store();
    if (player && player.setVolume) { try { player.setVolume(vol); if (muted || vol === 0) player.mute(); else player.unMute(); } catch (x) {} }
    showVol();
  }
  function showVol() {
    if (!bar) return;
    var eff = muted ? 0 : vol, r = bar.querySelector('.mb-vol'), pc = bar.querySelector('.mb-pct'), mb = bar.querySelector('[data-m="mute"]');
    if (r) { r.value = eff; r.style.setProperty('--v', eff + '%'); }
    if (pc) pc.textContent = eff + '%';
    if (mb) mb.innerHTML = eff === 0 ? IC.mute : IC.vol;
  }
  /* Телефонные браузеры (особенно встроенный браузер Telegram и iPhone) не дают сайту включить звук сам:
     нужно нажать на само видео YouTube. Если музыка не началась — кладём невидимый плеер поверх кнопки ▶ (видео не показывается). */
  var needTap = false, startT = null;
  function setNeedTap(v) {
    if (needTap === !!v) return; needTap = !!v;
    if (needTap && pos.min) { pos.min = false; store(); }
    sync();
  }
  /* следим за запуском: если за отведённое время музыка не заиграла (браузер молча не дал включить звук) — режим нажатия на ▶ */
  function checkStart(ms) {
    clearTimeout(startT);
    var t0 = Date.now(), firstLook = Math.min(ms, 1500);
    var look = function () {
      if (!player || !cur || locked) return;
      var st = -1; try { st = player.getPlayerState(); } catch (x) {}
      if (st === 1) { if (needTap) setNeedTap(false); return; }
      /* -1 не начато, 2 пауза, 5 готово к запуску: сам уже не начнёт; 3 загрузка: ждём, но не дольше ms */
      if ((st !== 3 && Date.now() - t0 >= firstLook) || Date.now() - t0 >= ms) { setNeedTap(true); return; }
      startT = setTimeout(look, 500);
    };
    startT = setTimeout(look, 500);
  }
  /* Невидимый плеер лежит ровно под кнопкой ▶, и видна (то есть нажимается) только его середина —
     кнопка «играть» YouTube. Название ролика и логотип YouTube (это ссылки) под палец не попадают. */
  var SPOT_W = 320, SPOT_H = 180;
  function tapSpot() {
    var yt = bar && bar.querySelector('.mb-yt'); if (!yt) return;
    if (!bar.classList.contains('needtap')) { yt.removeAttribute('style'); return; }
    var b = bar.querySelector('[data-m="pp"]'), rb = bar.getBoundingClientRect(), r = b.getBoundingClientRect();
    yt.style.left = (r.left - rb.left) + 'px'; yt.style.top = (r.top - rb.top) + 'px'; yt.style.width = r.width + 'px'; yt.style.height = r.height + 'px';
    var f = yt.querySelector('iframe') || yt.firstElementChild;
    if (f) { f.style.left = ((r.width - SPOT_W) / 2) + 'px'; f.style.top = ((r.height - SPOT_H) / 2) + 'px'; }
  }
  function grabTitle() { try { var t = player.getVideoData().title; if (t) title = t; } catch (x) {} }
  function sync() {
    if (!bar) return; bar.hidden = !cur; bar.classList.toggle('locked', locked); bar.classList.toggle('playing', playing);
    bar.classList.toggle('needtap', needTap && !!cur && !locked);
    tapSpot();
    var l = document.getElementById('mblock'); if (l) l.hidden = !locked;
    bar.querySelectorAll('[data-m="pp"],[data-m="next"],[data-m="mute"],.mb-vol').forEach(function (x) { x.disabled = locked; });
    var pp = bar.querySelector('[data-m="pp"]'); if (pp) pp.innerHTML = playing ? IC.pause : IC.play;
    var t = document.getElementById('mbtitle'); if (t) t.textContent = needTap && cur && !locked ? __('Нажмите ▶, чтобы включить') : (title || __('Музыка'));
    showVol(); if (!bar.hidden) { place(); tapSpot(); }
    if (M.onchange) M.onchange();
  }
  M.error = function (m) { if (M.onerror) M.onerror(m); };
  M.isPlaying = function () { return !!cur && playing; };
  M.isOn = function () { return !!cur; };
  M.play = function (url) {
    var p = M.parse(url); if (!p) { M.error(__('Это не похоже на ссылку YouTube. Вставьте ссылку на видео или плейлист.')); return false; }
    ensureBar(); if (!cur) { pos.bx = 1; pos.min = false; } cur = p; title = __('Загрузка…'); sync();
    loadApi(function () {
      /* без ссылок и кнопок YouTube внутри плеера: чтобы нажатие не уводило в приложение YouTube */
      var vars = { autoplay: 1, playsinline: 1, rel: 0, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3, cc_load_policy: 0, origin: location.origin };
      var onState = function (e) {
        playing = e.data === 1; if (playing) { clearTimeout(startT); needTap = false; }
        if (e.data === 1 || e.data === 2 || title === __('Загрузка…')) grabTitle();
        if (e.data === 1 || e.data === 2) title = title === __('Загрузка…') ? __('Музыка') : title;
        sync();
      };
      var onErr = function () { clearTimeout(startT); needTap = false; M.stop(); M.error(__('Эту ссылку нельзя воспроизвести, попробуйте другую.')); };
      if (player && player.destroy) { try { player.destroy(); } catch (x) {} ensureBar().querySelector('.mb-yt').innerHTML = '<div id="mbplayer"></div>'; }
      var cfg = { height: '200', width: '356', playerVars: vars, events: { onReady: function (e) {
        e.target.setVolume(vol); if (muted || vol === 0) e.target.mute(); else e.target.unMute();
        grabTitle(); if (title === __('Загрузка…')) title = __('Музыка'); sync();
        e.target.playVideo(); checkStart(4000);
      }, onStateChange: onState, onError: onErr } };
      if (p.list) { vars.listType = 'playlist'; vars.list = p.list; if (p.id) cfg.videoId = p.id; } else { cfg.videoId = p.id; vars.loop = 1; vars.playlist = p.id; }
      player = new YT.Player('mbplayer', cfg);
    });
    return true;
  };
  M.stop = function () { clearTimeout(startT); needTap = false; cur = null; playing = false; title = ''; if (player && player.destroy) { try { player.destroy(); } catch (x) {} player = null; } if (bar) bar.querySelector('.mb-yt').innerHTML = '<div id="mbplayer"></div>'; sync(); };
  M.lock = function (on) { if (locked !== !!on) { locked = !!on; sync(); } };
  M.isLocked = function () { return locked; };
  M.title = function () { return title; };
  M.esc = esc;
})();
