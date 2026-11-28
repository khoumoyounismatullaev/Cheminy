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
  var player = null, apiState = 0, pending = null, cur = null, playing = false, locked = false, collapsed = false, title = '', vol = 60, bar = null;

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
  /* подписи плеера переводятся заново при смене языка */
  var LBL = { pp: 'Пауза или пуск', next: 'Следующий трек', min: 'Свернуть' };
  function relabel() {
    if (!bar) return;
    Object.keys(LBL).forEach(function (k) { var b = bar.querySelector('[data-m="' + k + '"]'); if (b) b.setAttribute('aria-label', __(LBL[k])); });
    var v = bar.querySelector('.mb-vol'); if (v) v.setAttribute('aria-label', __('Громкость'));
    var l = document.getElementById('mblock'); if (l) l.textContent = __('Во время теста музыку переключить нельзя');
  }
  I18N.on(function () { relabel(); sync(); });
  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'musicbar'; bar.className = 'musicbar'; bar.hidden = true;
    bar.innerHTML = '<div class="mb-in"><div class="mb-yt"><div id="mbplayer"></div></div><span class="mb-ic" aria-hidden="true">♪</span><span class="mb-title" id="mbtitle"></span>' +
      '<button class="mb-b" data-m="pp">❚❚</button><button class="mb-b" data-m="next">⏭</button>' +
      '<input type="range" min="0" max="100" value="60" class="mb-vol"><button class="mb-b" data-m="min">−</button></div><div class="mb-lock" id="mblock" hidden></div>';
    relabel();
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; var k = b.dataset.m;
      if (k === 'min') { collapsed = !collapsed; bar.classList.toggle('min', collapsed); b.textContent = collapsed ? '+' : '−'; return; }
      if (locked || !player) return;
      if (k === 'pp') { playing ? player.pauseVideo() : player.playVideo(); }
      if (k === 'next') { try { player.nextVideo(); } catch (x) {} }
    });
    bar.querySelector('.mb-vol').addEventListener('input', function (e) { if (locked) { e.target.value = vol; return; } vol = +e.target.value; if (player) player.setVolume(vol); });
    return bar;
  }
  function sync() {
    if (!bar) return; bar.hidden = !cur; bar.classList.toggle('locked', locked);
    var l = document.getElementById('mblock'); if (l) l.hidden = !locked;
    bar.querySelectorAll('[data-m="pp"],[data-m="next"],.mb-vol').forEach(function (x) { x.disabled = locked; });
    var pp = bar.querySelector('[data-m="pp"]'); if (pp) pp.textContent = playing ? '❚❚' : '▶';
    var t = document.getElementById('mbtitle'); if (t) t.textContent = title || __('Музыка');
    if (M.onchange) M.onchange();
  }
  M.error = function (m) { if (M.onerror) M.onerror(m); };
  M.isPlaying = function () { return !!cur && playing; };
  M.isOn = function () { return !!cur; };
  M.play = function (url) {
    var p = M.parse(url); if (!p) { M.error(__('Это не похоже на ссылку YouTube. Вставьте ссылку на видео или плейлист.')); return false; }
    ensureBar(); cur = p; title = __('Загрузка…'); sync();
    loadApi(function () {
      var vars = { autoplay: 1, playsinline: 1, rel: 0 };
      var onState = function (e) { playing = e.data === 1; if (e.data === 1 || e.data === 2) { try { title = player.getVideoData().title || __('Музыка'); } catch (x) {} } sync(); };
      var onErr = function () { M.stop(); M.error(__('Эту ссылку нельзя воспроизвести, попробуйте другую.')); };
      if (player && player.destroy) { try { player.destroy(); } catch (x) {} ensureBar().querySelector('.mb-yt').innerHTML = '<div id="mbplayer"></div>'; }
      var cfg = { height: '90', width: '160', playerVars: vars, events: { onReady: function (e) { e.target.setVolume(vol); e.target.playVideo(); }, onStateChange: onState, onError: onErr } };
      if (p.list) { vars.listType = 'playlist'; vars.list = p.list; if (p.id) cfg.videoId = p.id; } else { cfg.videoId = p.id; vars.loop = 1; vars.playlist = p.id; }
      player = new YT.Player('mbplayer', cfg);
    });
    return true;
  };
  M.stop = function () { cur = null; playing = false; title = ''; if (player && player.destroy) { try { player.destroy(); } catch (x) {} player = null; } if (bar) bar.querySelector('.mb-yt').innerHTML = '<div id="mbplayer"></div>'; sync(); };
  M.lock = function (on) { if (locked !== !!on) { locked = !!on; sync(); } };
  M.isLocked = function () { return locked; };
  M.title = function () { return title; };
  M.esc = esc;
})();
