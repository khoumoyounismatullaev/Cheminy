/* История: сборка тем и тестов из двуязычных данных.
   В файлах тем каждый текст записан парой ["по-русски", "o'zbekcha"]; на странице показывается язык сайта.
   В узбекском тексте апостроф после o и g превращается в ʻ (oʻ, gʻ), остальные — в ʼ. */
(function () {
  /* язык проверяется при каждой сборке: при смене языка темы и тесты пересобираются без перезагрузки */
  function uzOn() { return !!(window.I18N && (I18N.cur ? I18N.cur() : I18N.lang) === 'uz'); }
  function uzfix(s) { return String(s).replace(/([oOgG])['‘’`ʻ]/g, '$1ʻ').replace(/(\w)['’`](?=\w)/g, '$1ʼ'); }
  function P(x) {
    if (x == null) return '';
    if (Array.isArray(x)) return uzOn() && x[1] != null ? uzfix(x[1]) : x[0];
    return x;
  }
  window.uzfix = uzfix;
  window.HP = P;
  /* HL("по-русски", "o'zbekcha") — строка на языке сайта (для подписей карт и схем) */
  window.HL = function (ru, uz) { return uzOn() && uz != null ? uzfix(uz) : ru; };
  /* словарь для карт: русские названия, которые карта сама переводит через __() */
  window.HDICT = function (pairs) {
    var ru = [], uz = [];
    pairs.forEach(function (p) { ru.push(p[0]); uz.push(uzfix(p[1])); });
    I18N.add('uz', ru, uz);
  };
  window.HPHOTO = function (dir, f, alt) { return '<img class="hphoto" src="img/history/' + dir + '/' + f + '.webp" alt="' + String(P(alt)).replace(/"/g, '&quot;') + '" loading="lazy">'; };

  /* Тема: HT({ grade, n, title:[ru,uz], subtitle, pages, defs:[[t,d]], steps:[{h,p,f:[{s,cap,map}]}], maps, figures, summary, extra }) */
  window.HT = function (o) {
    var fig = function (f) { return { s: f.s, cap: P(f.cap), map: f.map }; };
    var t = {
      grade: o.grade || 10, n: o.n, title: P(o.title), subtitle: P(o.subtitle), pages: P(o.pages),
      defs: (o.defs || []).map(function (d) { return { t: P(d[0]), d: P(d[1]), figs: (d[2] || []).map(fig) }; }),
      steps: (o.steps || []).map(function (s) { return { h: P(s.h), p: P(s.p), note2: s.n2 ? P(s.n2) : null, note: s.note, know: s.know, think: s.think, figs: (s.f || []).map(fig) }; }),
      maps: (o.maps || []).map(function (m) { return { s: m.s, cap: P(m.cap) }; }),
      figures: (o.figures || []).map(function (f) { return { html: f.html, cap: P(f.cap) }; }),
      summary: (o.summary || []).map(P),
      extra: (o.extra || []).map(function (x) { return { h: P(x.h), ol: x.ol, list: x.list.map(P) }; })
    };
    window.HTOPICS = window.HTOPICS || [];
    var old = HTOPICS.filter(function (x) { return x.grade === t.grade && x.n === t.n; })[0];
    if (old) HTOPICS[HTOPICS.indexOf(old)] = t; else HTOPICS.push(t);
    return t;
  };

  /* Тест: HB(tid, closed, open)
     closed: [уровень 1–3, "вопрос", "savol", ["верный", "неверный", "неверный", "неверный"], ["to'g'ri", ...] или null (как по-русски), "объяснение", "izoh"]
     open:   ["вопрос", "savol", [["пункт", "band", ["ответ", ...], ["javob", ...]], ...], неупорядоченные? ] */
  window.HB = function (tid, closed, open) {
    var build = function () { hbBuild(tid, closed, open); };
    if (window.I18N && I18N.data) I18N.data(build, 'bank:' + tid); else build();
  };
  function hbBuild(tid, closed, open) {
    var UZ = uzOn();
    window.BANKS = window.BANKS || {};
    var cl = closed.map(function (q, i) {
      var ru = q[3], uz = q[4] || q[3];
      var opts = UZ ? uz.map(uzfix) : ru;
      return { id: 'h' + tid + 'c' + (i + 1), level: q[0], points: q[0], variants: [P([q[1], q[2]])], correct: opts[0], wrong: opts.slice(1), explain: P([q[5], q[6]]) };
    });
    var op = open.map(function (q, i) {
      return {
        id: 'h' + tid + 'o' + (i + 1), text: P([q[0], q[1]]), unordered: !!q[3],
        parts: q[2].map(function (p) {
          var ru = p[2], uz = (p[3] || []).map(uzfix), acc = [];
          (UZ ? uz.concat(ru) : ru.concat(uz)).forEach(function (a) { if (acc.indexOf(a) < 0) acc.push(a); });
          return { label: P([p[0], p[1]]), accept: acc };
        })
      };
    });
    BANKS[tid] = { per: Math.min.apply(null, [1, 2, 3].map(function (l) { return cl.filter(function (q) { return q.level === l; }).length; })), loose: true, closed: cl, open: op };
  }
})();
