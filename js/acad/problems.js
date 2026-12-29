/* Раздел E · «Научные задачи» (сборник задач курсов) и «Задача недели» (олимпиадный уровень,
   подсказки по шагам, проверка числового ответа). Задачи и решения — редакция Cheminy. */
(function () {
  var A = window.ACAD; A.hooks = A.hooks || [];
  function fmt(x, d) { return String((+x).toFixed(d)).replace('.', ','); }
  function num(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-').replace(/\s/g, '')); }

  var W = A.weekly = [
    { t: 'Сода и питьевая сода', lvl: 'IGCSE · A Level', stem: 'Смесь Na₂CO₃ и NaHCO₃ массой 2,740 г прокалили до постоянной массы. Масса уменьшилась на 0,310 г. Найдите массовую долю NaHCO₃ в смеси (%).', ans: 30.7, tol: 0.2, unit: '%',
      hints: ['При нагревании разлагается только гидрокарбонат: 2NaHCO₃ → Na₂CO₃ + H₂O + CO₂.', 'Потеря массы — это H₂O + CO₂: 18 + 44 = 62 г на 2 моль NaHCO₃.', 'n(NaHCO₃) = 2 · 0,310 / 62 = 0,0100 моль → 0,840 г.'], sol: 'w = 0,840 / 2,740 · 100 = <b>30,7 %</b>.' },
    { t: 'Кислота, которая почти вода', lvl: 'A Level · олимпиада', stem: 'Рассчитайте pH раствора HCl с концентрацией 1,0·10⁻⁷ моль/дм³ при 25 °C. (Ответ «7» неверен — почему?)', ans: 6.79, tol: 0.02, unit: '',
      hints: ['Ионы H⁺ дают и кислота, и вода — пренебречь водой нельзя: их вклады сравнимы.', 'Баланс зарядов: [H⁺] = [Cl⁻] + [OH⁻] = 1,0·10⁻⁷ + Kw/[H⁺].', 'Квадратное уравнение: [H⁺]² − 10⁻⁷[H⁺] − 10⁻¹⁴ = 0.'], sol: '[H⁺] = (10⁻⁷ + √(5·10⁻¹⁴))/2 = 1,62·10⁻⁷ → pH = <b>6,79</b>. Кислота не может дать pH ≥ 7.' },
    { t: 'Углеводород по продуктам сгорания', lvl: 'IGCSE · A Level', stem: 'При полном сгорании 0,580 г углеводорода получили 1,760 г CO₂ и 0,900 г H₂O. Mr углеводорода — 58. Сколько атомов углерода в молекуле?', ans: 4, tol: 0, unit: '',
      hints: ['n(C) = n(CO₂) = 1,760 / 44 = 0,0400 моль.', 'n(H) = 2 · n(H₂O) = 2 · 0,900 / 18 = 0,100 моль. Проверка массы: 0,48 + 0,10 = 0,58 г — кислорода нет.', 'C : H = 0,04 : 0,10 = 2 : 5 → эмпирическая формула C₂H₅ (Mr 29).'], sol: '58 / 29 = 2 → C₄H₁₀, <b>4 атома C</b> (бутан или 2-метилпропан).' },
    { t: 'Хромирование детали', lvl: 'A Level', stem: 'Сколько минут нужно пропускать ток 2,00 А через раствор соли Cr³⁺, чтобы осадить 1,00 г хрома (Ar = 52,0; F = 96 500 Кл/моль)?', ans: 46.4, tol: 0.2, unit: 'мин',
      hints: ['Cr³⁺ + 3e⁻ → Cr: на 1 моль хрома нужно 3 моль электронов.', 'n(Cr) = 1,00 / 52,0 = 0,01923 моль → n(e⁻) = 0,05769 моль.', 'Q = n(e⁻) · F = 5567 Кл; t = Q / I.'], sol: 't = 5567 / 2,00 = 2784 с = <b>46,4 мин</b>.' },
    { t: 'Бурый газ в шприце', lvl: 'A Level · олимпиада', stem: 'Для N₂O₄ ⇌ 2NO₂ при 298 К Kp = 0,143 бар. Какая доля N₂O₄ (%) диссоциирована при общем давлении 1,00 бар?', ans: 18.6, tol: 0.2, unit: '%',
      hints: ['Пусть было 1 моль N₂O₄, распалось α: N₂O₄ — (1 − α), NO₂ — 2α, всего (1 + α).', 'p(NO₂) = 2α/(1 + α) · P, p(N₂O₄) = (1 − α)/(1 + α) · P.', 'Kp = 4α²P / (1 − α²) → α = √(Kp / (Kp + 4P)).'], sol: 'α = √(0,143 / 4,143) = 0,186 → <b>18,6 %</b>.' },
    { t: 'Решётка оксида магния', lvl: 'A Level', stem: 'Данные, кДж/моль: ΔfH(MgO) −602; ΔatH(Mg) +148; IE₁ +738; IE₂ +1451; ΔatH(½O₂) +249; EA₁(O) −141; EA₂(O) +798. Рассчитайте энергию решётки MgO (кДж/моль).', ans: -3845, tol: 2, unit: 'кДж/моль',
      hints: ['Цикл: ΔfH = ΔatH(Mg) + IE₁ + IE₂ + ΔatH(O) + EA₁ + EA₂ + ΔlattH.', 'Сумма стадий до газообразных ионов: 148 + 738 + 1451 + 249 − 141 + 798 = 3243.', 'ΔlattH = ΔfH − 3243.'], sol: 'ΔlattH = −602 − 3243 = <b>−3845 кДж/моль</b>. Огромная величина — из-за зарядов 2+ и 2−.' },
    { t: 'Лекарство в крови', lvl: 'A Level', stem: 'Препарат выводится из крови по кинетике первого порядка, период полувыведения 4,0 ч. Какая доля дозы (%) останется через 10 ч?', ans: 17.7, tol: 0.2, unit: '%',
      hints: ['Для первого порядка за каждый t½ остаётся половина.', '10 ч = 2,5 периода полувыведения.', 'Доля = (½)^2,5.'], sol: '0,5^2,5 = 0,177 → <b>17,7 %</b>. Поэтому таблетки назначают с интервалом, сравнимым с t½.' },
    { t: 'Сколько спиртов?', lvl: 'олимпиада', stem: 'Сколько структурных изомеров-спиртов имеет формулу C₅H₁₂O (без учёта стереоизомеров)?', ans: 8, tol: 0, unit: '',
      hints: ['Скелеты C₅: пентан, 2-метилбутан, 2,2-диметилпропан.', 'Пентан даёт 3 спирта (OH у C1, C2, C3), 2-метилбутан — 4.', '2,2-Диметилпропан — только 1 (все CH₃ эквивалентны).'], sol: '3 + 4 + 1 = <b>8</b>. Хиральны из них три: пентан-2-ол, 2-метилбутан-1-ол, 3-метилбутан-2-ол.' }
  ];
  var EPOCH = Date.UTC(2026, 9, 26); /* понедельник 26.10.2026 — первая задача */
  A.weekNo = function () { return Math.floor((Date.now() - EPOCH) / 6048e5); };

  function probHtml(p, i, open) {
    return '<div class="axw" data-w="' + i + '"><div class="axw-h"><span class="ax-kick">' + p.lvl + '</span><h3>' + p.t + '</h3></div><p class="axw-q">' + p.stem + '</p>' +
      '<div class="axw-hints">' + p.hints.map(function (h, j) { return '<details><summary>Подсказка ' + (j + 1) + '</summary><div>' + h + '</div></details>'; }).join('') + '</div>' +
      '<div class="axm-ctl"><label class="axm-sel">Ответ' + (p.unit ? ', ' + p.unit : '') + ': <input class="axl-in" data-wa="' + i + '" inputmode="decimal"></label><button class="btn" type="button" data-wc="' + i + '">Проверить</button></div><div class="axm-info" id="axwr' + i + '"></div>' +
      '<details class="axw-sol"><summary>Решение</summary><div>' + p.hints.map(function (h) { return '<p>' + h + '</p>'; }).join('') + '<p>' + p.sol + '</p></div></details></div>';
  }
  A.week = function () {
    var w = A.weekNo(), N = W.length, cur = ((w % N) + N) % N, d0 = new Date(EPOCH + w * 6048e5), d1 = new Date(EPOCH + (w + 1) * 6048e5 - 864e5);
    var f = function (d) { return d.getUTCDate() + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2); };
    var h = '<div class="ax" id="axweek"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление · неделя ' + f(d0) + '–' + f(d1) + '</span><h1>Задача недели</h1><p class="ax-lead">Каждый понедельник — новая задача уровня A Level и олимпиады. Сначала попробуйте без подсказок, затем открывайте их по одной. Решение — в конце.</p>' + probHtml(W[cur], cur);
    var arch = []; for (var k = 1; k < N && k <= w; k++) arch.push((cur - k + N) % N);
    if (arch.length) h += '<h2 class="ax-h2" style="margin-top:30px">Архив</h2>' + arch.map(function (i) { return probHtml(W[i], i); }).join('');
    return h + '</div>';
  };
  A.hooks.push(function () {
    var root = document.getElementById('axweek'); if (!root) return;
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wc]'); if (!b) return;
      var i = +b.dataset.wc, p = W[i], v = num(root.querySelector('[data-wa="' + i + '"]').value), r = document.getElementById('axwr' + i);
      if (isNaN(v)) { r.textContent = __('Введите число.'); return; }
      var ok = Math.abs(v - p.ans) <= Math.max(p.tol, Math.abs(p.ans) * 0.005);
      r.innerHTML = ok ? __('✅ <b>Верно!</b> ') + p.sol : __('❌ Пока нет. Откройте следующую подсказку и проверьте единицы и округление.');
      try { if (ok) { var s = JSON.parse(localStorage.getItem('cheminy_week') || '{}'); s[i] = 1; localStorage.setItem('cheminy_week', JSON.stringify(s)); } } catch (x) {}
    });
  });

  /* ---------- сборник «Научные задачи» ---------- */
  A.problems = function () {
    var tops = (A.topics || []), all = tops.reduce(function (s, t) { return s + (t.exam || []).length; }, 0), marks = tops.reduce(function (s, t) { return s + (A.examMarks ? A.examMarks(t) : 0); }, 0);
    var h = '<div class="ax" id="axprob"><a class="crumb link" href="#/e">← Педагогическая химия</a><span class="ax-kick">Направление</span><h1>Научные задачи</h1><p class="ax-lead">' + all + ' задач в стиле экзаменов Cambridge (' + marks + ' баллов) с оценкой по шагам: числовые ответы проверяются автоматически, письменные — по критериям экзаменатора. Плюс еженедельная олимпиадная задача.</p>';
    var w = W[((A.weekNo() % W.length) + W.length) % W.length];
    h += '<a class="axw-cta" href="#/e/w"><span class="ax-kick">🏆 Задача недели</span><b>' + w.t + '</b><small>' + w.lvl + ' · с подсказками и решением →</small></a>';
    h += '<div class="ax-chips" id="axpf"><button class="ax-chip on" data-pf="">Все</button><button class="ax-chip" data-pf="igcse">IGCSE 0620</button><button class="ax-chip" data-pf="alevel">A Level 9701</button></div><div class="axp-list">';
    tops.forEach(function (t) {
      var tr = A.tracks[t.track], n = (t.exam || []).length, mk = A.examMarks ? A.examMarks(t) : 0, nums = (t.exam || []).reduce(function (s, q) { return s + q.parts.filter(function (p) { return p.type === 'num'; }).length; }, 0);
      h += '<a class="axp" data-tr="' + t.track + '" href="#/e/t/' + t.n + '#ax-exam"><span class="axp-k">' + tr.code + ' · ' + t.k + '</span><b>' + t.title + '</b><small>' + n + ' задачи · ' + mk + ' баллов · ' + nums + ' расчётных пунктов</small></a>';
    });
    return h + '</div></div>';
  };
  A.hooks.push(function () {
    var root = document.getElementById('axprob'); if (!root) return;
    root.querySelector('#axpf').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pf]'); if (!b) return; var f = b.dataset.pf;
      root.querySelectorAll('[data-pf]').forEach(function (x) { x.classList.toggle('on', x === b); });
      root.querySelectorAll('.axp').forEach(function (a) { a.hidden = !!f && a.dataset.tr !== f; });
    });
  });
})();
