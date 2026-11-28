/* Общий раздел для тех, кого ещё не добавили в группу (ученики) и кого ещё не подтвердили (родители).
   Это исключение из правила «контент только из учебной программы». Химию здесь тоже должен проверить Алишер ака.
   Тексты написаны сразу на трёх языках: I18N.pick({ ru, uz, en }). Разделы о Менделееве переводятся через словарь. */
I18N.data(function () {
  var P = I18N.pick;

  /* ---------- рисунки (SVG, цвета берутся из темы сайта) ---------- */
  function svg(vb, inner, label) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label.replace(/"/g, '') + '">' + inner + '</svg>'; }
  function tx(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 18) + '" font-weight="' + (o.w || 700) + '"' + (o.c ? ' style="fill:' + o.c + '"' : '') + '>' + t + '</text>'; }
  /* пирамида обучения: 7 слоёв, сверху активные способы */
  function figPyramid() {
    var L = [[90, P({ ru: 'Учить других', uz: 'Boshqalarni oʻrgatish', en: 'Teach others' })], [75, P({ ru: 'Практика', uz: 'Amaliyot', en: 'Practice' })], [50, P({ ru: 'Обсуждение', uz: 'Muhokama', en: 'Discussion' })],
      [30, P({ ru: 'Демонстрация', uz: 'Namoyish', en: 'Demonstration' })], [20, P({ ru: 'Аудио и видео', uz: 'Audio va video', en: 'Audio-visual' })], [10, P({ ru: 'Чтение', uz: 'Oʻqish', en: 'Reading' })], [5, P({ ru: 'Лекция', uz: 'Maʼruza', en: 'Lecture' })]];
    var top = 20, hh = 54, cx = 170, w0 = 40, w1 = 340, H = hh * 7, out = '';
    L.forEach(function (l, i) {
      var y = top + i * hh, a = w0 + (w1 - w0) * (i / 7), b = w0 + (w1 - w0) * ((i + 1) / 7), act = i < 3;
      out += '<polygon points="' + (cx - a / 2) + ',' + (y + 2) + ' ' + (cx + a / 2) + ',' + (y + 2) + ' ' + (cx + b / 2) + ',' + (y + hh - 2) + ' ' + (cx - b / 2) + ',' + (y + hh - 2) + '" style="fill:' + (act ? 'var(--brand)' : 'var(--mint)') + '"/>';
      out += tx(cx, y + hh / 2 + 7, l[0] + '%', { s: i === 0 ? 15 : 19, c: act ? 'var(--brand-ink)' : 'var(--brand-dark)' });
      out += '<line x1="' + (cx + b / 2 + 6) + '" y1="' + (y + hh / 2) + '" x2="372" y2="' + (y + hh / 2) + '" style="stroke:var(--line)" stroke-width="2"/>';
      out += tx(380, y + hh / 2 + 6, l[1], { a: 'start', s: 18, w: act ? 800 : 600, c: act ? 'var(--brand-dark)' : 'var(--muted)' });
    });
    out += '<rect x="0" y="' + (top + H + 14) + '" width="16" height="16" rx="4" style="fill:var(--brand)"/>' + tx(24, top + H + 28, P({ ru: 'активно', uz: 'faol', en: 'active' }), { a: 'start', s: 16, w: 700 });
    out += '<rect x="130" y="' + (top + H + 14) + '" width="16" height="16" rx="4" style="fill:var(--mint)"/>' + tx(154, top + H + 28, P({ ru: 'пассивно', uz: 'passiv', en: 'passive' }), { a: 'start', s: 16, w: 700 });
    return svg('0 0 600 ' + (top + H + 40), out, P({ ru: 'Пирамида обучения', uz: 'Oʻqish piramidasi', en: 'Learning pyramid' }));
  }
  /* таксономия Блума: 6 ступеней, внизу «запомнить» */
  function figBloom() {
    var L = [P({ ru: 'Создать', uz: 'Yaratish', en: 'Create' }), P({ ru: 'Оценить', uz: 'Baholash', en: 'Evaluate' }), P({ ru: 'Анализировать', uz: 'Tahlil qilish', en: 'Analyse' }), P({ ru: 'Применить', uz: 'Qoʻllash', en: 'Apply' }), P({ ru: 'Понять', uz: 'Tushunish', en: 'Understand' }), P({ ru: 'Запомнить', uz: 'Eslab qolish', en: 'Remember' })];
    var C = ['#0a5f53', '#0b7a69', '#17895a', '#3aa57c', '#7cc8a7', '#cdeadd'], T = ['#fff', '#fff', '#fff', '#fff', '#0f3b34', '#0f3b34'];
    var top = 16, hh = 58, cx = 300, w0 = 150, w1 = 590, out = '';
    L.forEach(function (l, i) {
      var y = top + i * hh, a = w0 + (w1 - w0) * (i / 6), b = w0 + (w1 - w0) * ((i + 1) / 6);
      out += '<polygon points="' + (cx - a / 2) + ',' + (y + 2) + ' ' + (cx + a / 2) + ',' + (y + 2) + ' ' + (cx + b / 2) + ',' + (y + hh - 2) + ' ' + (cx - b / 2) + ',' + (y + hh - 2) + '" fill="' + C[i] + '"/>';
      out += tx(cx, y + hh / 2 + 7, (6 - i) + '. ' + l, { s: 20, c: T[i] });
    });
    return svg('0 0 600 ' + (top + hh * 6 + 10), out, P({ ru: 'Таксономия Блума', uz: 'Blum taksonomiyasi', en: 'Bloom’s taxonomy' }));
  }
  /* круг учёбы: 5 шагов по кругу со стрелками */
  function figCycle() {
    var S = [P({ ru: 'Прочитать', uz: 'Oʻqish', en: 'Read' }), P({ ru: 'Понять', uz: 'Tushunish', en: 'Understand' }), P({ ru: 'Решить', uz: 'Yechish', en: 'Solve' }), P({ ru: 'Объяснить', uz: 'Tushuntirish', en: 'Explain' }), P({ ru: 'Повторить', uz: 'Takrorlash', en: 'Review' })];
    var cx = 300, cy = 215, R = 150, out = '<defs><marker id="gca" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--brand)"/></marker></defs>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" style="stroke:var(--line)" stroke-width="3" stroke-dasharray="6 8"/>';
    S.forEach(function (s, i) {
      var a0 = -Math.PI / 2 + i * 2 * Math.PI / 5, a1 = a0 + 2 * Math.PI / 5, m0 = a0 + .33, m1 = a1 - .33;
      out += '<path d="M' + (cx + R * Math.cos(m0)).toFixed(1) + ' ' + (cy + R * Math.sin(m0)).toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R * Math.cos(m1)).toFixed(1) + ' ' + (cy + R * Math.sin(m1)).toFixed(1) + '" fill="none" style="stroke:var(--brand)" stroke-width="4" marker-end="url(#gca)"/>';
    });
    S.forEach(function (s, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="58" style="fill:var(--surface);stroke:var(--brand)" stroke-width="3"/>' + tx(x.toFixed(1), (y - 6).toFixed(1), String(i + 1), { s: 26, w: 800, c: 'var(--brand)' }) + tx(x.toFixed(1), (y + 20).toFixed(1), s, { s: s.length > 10 ? 15 : 18, w: 800 });
    });
    out += tx(cx, cy - 4, P({ ru: 'Круг', uz: 'Oʻqish', en: 'Learning' }), { s: 20, w: 800, c: 'var(--brand-dark)' }) + tx(cx, cy + 20, P({ ru: 'учёбы', uz: 'doirasi', en: 'loop' }), { s: 20, w: 800, c: 'var(--brand-dark)' });
    return svg('0 0 600 440', out, P({ ru: 'Круг учёбы', uz: 'Oʻqish doirasi', en: 'Learning loop' }));
  }
  /* часть таблицы Менделеева: пустые клетки, предсказанные им */
  function figTable() {
    var R = [['Li', 'Be', 'B', 'C', 'N', 'O', 'F'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'], ['K', 'Ca', 'Sc', 'Ga', 'Ge', 'As', 'Se']];
    var hole = { Sc: '1879', Ga: '1875', Ge: '1886' }, out = '', w = 80, h = 80, x0 = 20, y0 = 20;
    R.forEach(function (row, r) {
      row.forEach(function (el, c) {
        var x = x0 + c * w, y = y0 + r * h, ho = hole[el];
        out += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="10" style="fill:' + (ho ? 'var(--surface)' : 'var(--mint)') + ';stroke:' + (ho ? 'var(--coral)' : 'var(--line)') + '" stroke-width="' + (ho ? 3 : 1.5) + '"' + (ho ? ' stroke-dasharray="7 5"' : '') + '/>';
        out += tx(x + w / 2, y + h / 2 + (ho ? 0 : 9), ho ? '?' : el, { s: ho ? 30 : 26, w: 800, c: ho ? 'var(--coral)' : 'var(--brand-dark)' });
        if (ho) out += tx(x + w / 2, y + h - 12, el + ' ' + ho, { s: 15, w: 800, c: 'var(--coral)' });
      });
    });
    out += tx(x0, y0 + 3 * h + 30, P({ ru: '1869: Менделеев оставил «?» и описал свойства будущих элементов', uz: '1869: Mendeleyev «?» qoldirib, kelajakdagi elementlar xossalarini tasvirlab berdi', en: '1869: Mendeleev left “?” and described the properties of elements yet to be found' }), { a: 'start', s: 15, w: 600, c: 'var(--muted)' });
    return svg('0 0 600 ' + (y0 + 3 * h + 44), out, P({ ru: 'Часть таблицы Менделеева', uz: 'Mendeleyev jadvalining bir qismi', en: 'Part of the periodic table' }));
  }
  /* знаки элементов и их латинские названия */
  function figLetters() {
    var E = [['H', 1, 'Hydrogenium'], ['O', 8, 'Oxygenium'], ['Na', 11, 'Natrium'], ['Fe', 26, 'Ferrum'], ['Cu', 29, 'Cuprum'], ['Ag', 47, 'Argentum'], ['Au', 79, 'Aurum'], ['Hg', 80, 'Hydrargyrum']];
    var out = '', w = 145, h = 128;
    E.forEach(function (e, i) {
      var x = 6 + (i % 4) * (w + 4), y = 6 + Math.floor(i / 4) * (h + 6);
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14" style="fill:var(--surface);stroke:var(--brand)" stroke-width="2"/>';
      out += tx(x + 14, y + 26, String(e[1]), { a: 'start', s: 16, w: 700, c: 'var(--muted)' }) + tx(x + w / 2, y + 78, e[0], { s: 44, w: 800, c: 'var(--brand-dark)' }) + tx(x + w / 2, y + 108, e[2], { s: e[2].length > 9 ? 14 : 16, w: 600, c: 'var(--muted)' });
    });
    return svg('0 0 600 ' + (6 + 2 * (h + 6)), out, P({ ru: 'Знаки химических элементов', uz: 'Kimyoviy element belgilari', en: 'Chemical element symbols' }));
  }
  window.GENERAL = {
    title: P({ ru: 'Пока вы ждёте: как учиться и с чего начинается химия', uz: 'Kutayotganingizda: qanday oʻqish va kimyo nimadan boshlanadi', en: 'While you wait: how to learn and where chemistry begins' }),
    intro: P({ ru: 'Администратор скоро откроет вам доступ. А пока прочитайте: как устроено обучение, как проверять себя и откуда взялись таблица Менделеева и буквы элементов.',
      uz: 'Administrator tez orada sizga kirish huquqini beradi. Hozircha oʻqib chiqing: oʻqish qanday tuzilgan, oʻzingizni qanday tekshirish mumkin, Mendeleyev jadvali va elementlarning harflari qayerdan kelgan.',
      en: 'The administrator will open access for you soon. Meanwhile, read how learning works, how to check yourself, and where the periodic table and element letters come from.' }),
    /* для родителя, которому уже открыт доступ к ребёнку */
    titleParent: P({ ru: 'Учёба и химия: что важно знать родителям', uz: 'Oʻqish va kimyo: ota-onalar bilishi muhim boʻlgan narsalar', en: 'Learning and chemistry: what parents should know' }),
    introParent: P({ ru: 'Как устроено обучение, что ребёнку делать во время учёбы и как вы можете ему помочь. Плюс немного истории химии, которую ребёнок изучает.', uz: 'Oʻqish qanday tuzilgan, farzand oʻqish vaqtida nima qilishi kerak va siz unga qanday yordam berishingiz mumkin. Shuningdek, farzandingiz oʻrganayotgan kimyo tarixidan bir oz.', en: 'How learning works, what your child should do while studying and how you can help. Plus a little history of the chemistry your child is learning.' }),
    sections: [
      {
        h: P({ ru: 'Что такое учёба и как учиться правильно', uz: 'Oʻqish nima va qanday toʻgʻri oʻqish kerak', en: 'What learning is and how to do it well' }),
        fig: figCycle(), cap: P({ ru: 'Круг учёбы: прочитать, понять, решить, объяснить и повторить через несколько дней.', uz: 'Oʻqish doirasi: oʻqish, tushunish, yechish, tushuntirish va bir necha kundan keyin takrorlash.', en: 'The learning loop: read, understand, solve, explain, and review a few days later.' }),
        intro: P({ ru: 'Учёба — это не заучивание наизусть. Это умение понимать, думать и применять знания. Ниже — что это значит для ученика и как родители могут помочь.', uz: 'Oʻqish — bu yod olish emas. Bu tushunish, fikrlash va bilimni qoʻllash qobiliyati. Quyida bu oʻquvchi uchun nimani anglatishi va ota-onalar qanday yordam berishi mumkinligi.', en: 'Learning is not memorising by heart. It is the ability to understand, think and apply knowledge. Below is what this means for a student and how parents can help.' }),
        cards: [
          { h: P({ ru: 'Какую роль играет учёба', uz: 'Oʻqish qanday rol oʻynaydi', en: 'Why learning matters' }), p: P({ ru: 'Химия объясняет мир вокруг: еду, лекарства, воду, воздух, материалы. Учёба тренирует память, внимание и самодисциплину и открывает профессии: врач, фармацевт, инженер, химик-технолог, эколог.', uz: 'Kimyo atrofdagi dunyoni tushuntiradi: oziq-ovqat, dorilar, suv, havo, materiallar. Oʻqish xotira, diqqat va oʻz-oʻzini tartibga solishni mashq qildiradi hamda kasblarga yoʻl ochadi: shifokor, farmatsevt, muhandis, kimyogar-texnolog, ekolog.', en: 'Chemistry explains the world around us: food, medicine, water, air, materials. Learning trains memory, attention and self-discipline, and opens careers: doctor, pharmacist, engineer, chemical technologist, ecologist.' }) },
          { h: P({ ru: 'Ученику: что делать во время учёбы', uz: 'Oʻquvchiga: oʻqish vaqtida nima qilish kerak', en: 'For students: what to do while studying' }), p: P({ ru: 'Уберите телефон и занимайтесь 25–30 минут, потом 5 минут отдыха. Прочитав тему, закройте её и перескажите своими словами. Решайте задачи сами, а не смотрите ответы. Повторяйте через день, через три дня и через неделю. Высыпайтесь: память укрепляется во сне.', uz: 'Telefonni olib qoʻying va 25–30 daqiqa shugʻullaning, keyin 5 daqiqa dam oling. Mavzuni oʻqib boʻlgach, uni yoping va oʻz soʻzlaringiz bilan aytib bering. Masalalarni javobga qaramay, oʻzingiz yeching. Bir kundan, uch kundan va bir haftadan keyin takrorlang. Yaxshi uxlang: xotira uyquda mustahkamlanadi.', en: 'Put the phone away and study for 25–30 minutes, then rest for 5. After reading a topic, close it and retell it in your own words. Solve problems yourself instead of looking at answers. Review after a day, three days and a week. Sleep well: memory is strengthened during sleep.' }) },
          { h: P({ ru: 'Родителям: как помочь ребёнку', uz: 'Ota-onalarga: farzandga qanday yordam berish', en: 'For parents: how to help your child' }), p: P({ ru: 'Попросите ребёнка объяснить вам пройденную тему: объясняя, он запоминает лучше всего. Хвалите за старание, а не только за оценку. Помогите с постоянным временем и тихим местом для занятий. Не делайте задания за него. Следите за успехами на этом сайте и, если что-то тревожит, напишите учителю.', uz: 'Farzandingizdan oʻtilgan mavzuni sizga tushuntirib berishini soʻrang: tushuntirganda u eng yaxshi eslab qoladi. Faqat baho uchun emas, harakati uchun ham maqtang. Doimiy vaqt va tinch joy bilan yordam bering. Topshiriqlarni uning oʻrniga bajarmang. Yutuqlarini shu saytda kuzatib boring va biror narsa tashvishlantirsa, oʻqituvchiga yozing.', en: 'Ask your child to explain the topic they studied: explaining is the best way to remember. Praise effort, not only marks. Help with a regular time and a quiet place to study. Don’t do the work for them. Follow their progress on this site and write to the teacher if something worries you.' }) }
        ]
      },
      {
        fig: figPyramid(), cap: P({ ru: 'Пирамида обучения: внизу пассивные способы, наверху активные. Проценты — примерная доля того, что остаётся в памяти.', uz: 'Oʻqish piramidasi: pastda passiv usullar, yuqorida faol usullar. Foizlar — xotirada qoladigan taxminiy ulush.', en: 'The learning pyramid: passive methods at the bottom, active ones at the top. The percentages are a rough share of what stays in memory.' }),
        h: P({ ru: 'Пирамида обучения: как знания остаются в памяти', uz: 'Oʻqish piramidasi: bilim xotirada qanday qoladi', en: 'The learning pyramid: how knowledge stays with you' }),
        intro: P({ ru: 'Пирамида обучения (Learning Pyramid) — известная схема, которую связывают с Национальными тренировочными лабораториями (NTL Institute, США, 1960-е). Она показывает, сколько, по её оценке, человек помнит через некоторое время в зависимости от того, как он учился.',
          uz: 'Oʻqish piramidasi (Learning Pyramid) — AQShdagi Milliy oʻquv laboratoriyalari (NTL Institute, 1960-yillar) bilan bogʻlanadigan mashhur sxema. U odam qanday oʻqiganiga qarab, bir muddatdan keyin qancha narsani eslab qolishini koʻrsatadi.',
          en: 'The Learning Pyramid is a well-known diagram usually linked to the National Training Laboratories (NTL Institute, USA, 1960s). It shows how much, by its estimate, people remember after a while depending on how they learned.' }),
        cards: [
          { h: P({ ru: 'Пассивные способы (снизу мало)', uz: 'Passiv usullar (kam qoladi)', en: 'Passive methods (little stays)' }),
            p: P({ ru: 'Слушать лекцию — около 5%. Читать — около 10%. Смотреть аудио и видео — около 20%. Смотреть демонстрацию опыта — около 30%. Человек только получает информацию, но сам с ней почти ничего не делает.',
              uz: 'Maʼruza tinglash — taxminan 5%. Oʻqish — taxminan 10%. Audio va video koʻrish — taxminan 20%. Tajriba namoyishini koʻrish — taxminan 30%. Odam faqat maʼlumot oladi, lekin u bilan deyarli hech narsa qilmaydi.',
              en: 'Listening to a lecture — about 5%. Reading — about 10%. Audio and video — about 20%. Watching a demonstration — about 30%. You only receive information and do almost nothing with it yourself.' }) },
          { h: P({ ru: 'Активные способы (сверху много)', uz: 'Faol usullar (koʻp qoladi)', en: 'Active methods (much stays)' }),
            p: P({ ru: 'Обсуждать в группе — около 50%. Делать самому, решать задачи — около 75%. Объяснять другим и сразу применять — около 90%. Чем больше вы сами думаете, говорите и решаете, тем прочнее знание.',
              uz: 'Guruhda muhokama qilish — taxminan 50%. Oʻzi bajarish, masala yechish — taxminan 75%. Boshqalarga tushuntirish va darhol qoʻllash — taxminan 90%. Qanchalik koʻp oʻzingiz oʻylasangiz, gapirsangiz va yechsangiz, bilim shunchalik mustahkam boʻladi.',
              en: 'Group discussion — about 50%. Practice by doing, solving problems — about 75%. Teaching others and applying right away — about 90%. The more you think, speak and solve yourself, the stronger the knowledge.' }) },
          { h: P({ ru: 'Честно о цифрах', uz: 'Raqamlar haqida rostini aytganda', en: 'An honest note about the numbers' }),
            p: P({ ru: 'Точные проценты не взяты из строгого научного опыта, и учёные их критикуют. Но главный вывод исследования подтверждают: активное обучение (решать, обсуждать, объяснять) работает лучше, чем только читать и слушать.',
              uz: 'Aniq foizlar qatʼiy ilmiy tajribadan olinmagan va olimlar ularni tanqid qiladi. Lekin asosiy xulosani tadqiqotlar tasdiqlaydi: faol oʻqish (yechish, muhokama qilish, tushuntirish) faqat oʻqish va tinglashdan yaxshiroq ishlaydi.',
              en: 'The exact percentages do not come from a rigorous experiment, and researchers criticise them. But studies do support the main idea: active learning (solving, discussing, explaining) works better than just reading and listening.' }) },
          { h: P({ ru: 'Как это использовать на нашем сайте', uz: 'Buni saytimizda qanday qoʻllash mumkin', en: 'How to use it on this site' }),
            p: P({ ru: 'Прочитайте тему, затем рассмотрите рисунки и 3D-модели. Ответьте на контрольные вопросы и пройдите тест. Обсудите трудное в чате группы и объясните тему другу своими словами: так вы поднимаетесь на самый верх пирамиды.',
              uz: 'Mavzuni oʻqing, soʻng rasmlar va 3D modellarni koʻrib chiqing. Nazorat savollariga javob bering va testdan oʻting. Qiyin joylarni guruh chatida muhokama qiling va mavzuni doʻstingizga oʻz soʻzlaringiz bilan tushuntiring: shunda piramidaning eng yuqorisiga chiqasiz.',
              en: 'Read a topic, then look at the pictures and 3D models. Answer the check questions and take the test. Discuss what was hard in the group chat and explain the topic to a friend in your own words: that is the top of the pyramid.' }) }
        ]
      },
      {
        fig: figBloom(), cap: P({ ru: 'Таксономия Блума: от простого «запомнить» внизу к «создать» наверху. Каждая ступень опирается на предыдущую.', uz: 'Blum taksonomiyasi: pastdagi oddiy «eslab qolish»dan yuqoridagi «yaratish»gacha. Har bir bosqich oldingisiga tayanadi.', en: 'Bloom’s taxonomy: from simple “remember” at the bottom to “create” at the top. Each step rests on the one below.' }),
        h: P({ ru: 'Таксономия Блума: шесть ступеней понимания', uz: 'Blum taksonomiyasi: tushunishning olti bosqichi', en: 'Bloom’s taxonomy: six steps of understanding' }),
        intro: P({ ru: 'В 1956 году американский психолог Бенджамин Блум с коллегами разделил учебные цели на ступени: от простого запоминания к творчеству. В 2001 году Лорин Андерсон и Дэвид Кратвол обновили схему. Каждая следующая ступень опирается на предыдущую.',
          uz: '1956-yilda amerikalik psixolog Benjamin Blum hamkasblari bilan oʻquv maqsadlarini bosqichlarga ajratdi: oddiy eslab qolishdan ijodgacha. 2001-yilda Lorin Anderson va Devid Kratvol sxemani yangiladi. Har bir keyingi bosqich oldingisiga tayanadi.',
          en: 'In 1956 the American psychologist Benjamin Bloom and colleagues sorted learning goals into steps, from simple remembering to creating. In 2001 Lorin Anderson and David Krathwohl revised the scheme. Each step builds on the one below it.' }),
        cards: [
          { h: P({ ru: '1. Запомнить', uz: '1. Eslab qolish', en: '1. Remember' }), p: P({ ru: 'Узнать и назвать факт. Пример: кислород обозначается буквой O.', uz: 'Faktni bilish va aytish. Misol: kislorod O harfi bilan belgilanadi.', en: 'Recall a fact. Example: oxygen is written with the letter O.' }) },
          { h: P({ ru: '2. Понять', uz: '2. Tushunish', en: '2. Understand' }), p: P({ ru: 'Объяснить своими словами. Пример: атом в целом нейтрален, потому что протонов в нём столько же, сколько электронов.', uz: 'Oʻz soʻzlaringiz bilan tushuntirish. Misol: atom umuman neytral, chunki undagi protonlar soni elektronlar soniga teng.', en: 'Explain in your own words. Example: an atom is neutral overall because it has as many protons as electrons.' }) },
          { h: P({ ru: '3. Применить', uz: '3. Qoʻllash', en: '3. Apply' }), p: P({ ru: 'Использовать знание в новой задаче. Пример: у атома натрия массовое число 23 и 11 протонов, значит нейтронов 23 − 11 = 12.', uz: 'Bilimni yangi masalada ishlatish. Misol: natriy atomining massa soni 23 va protonlari 11 ta, demak neytronlari 23 − 11 = 12 ta.', en: 'Use knowledge in a new task. Example: a sodium atom has mass number 23 and 11 protons, so it has 23 − 11 = 12 neutrons.' }) },
          { h: P({ ru: '4. Анализировать', uz: '4. Tahlil qilish', en: '4. Analyse' }), p: P({ ru: 'Разобрать на части и сравнить. Пример: найти, чем изотопы отличаются от изобаров.', uz: 'Qismlarga ajratish va solishtirish. Misol: izotoplar izobarlardan nimasi bilan farq qilishini topish.', en: 'Break down and compare. Example: find how isotopes differ from isobars.' }) },
          { h: P({ ru: '5. Оценить', uz: '5. Baholash', en: '5. Evaluate' }), p: P({ ru: 'Проверить и обосновать. Пример: проверить решение одноклассника и объяснить, где ошибка.', uz: 'Tekshirish va asoslash. Misol: sinfdoshning yechimini tekshirib, xato qayerdaligini tushuntirish.', en: 'Check and justify. Example: check a classmate’s solution and explain where the mistake is.' }) },
          { h: P({ ru: '6. Создать', uz: '6. Yaratish', en: '6. Create' }), p: P({ ru: 'Придумать своё. Пример: составить собственную задачу по теме или нарисовать схему атома.', uz: 'Oʻzingiznikini oʻylab topish. Misol: mavzu boʻyicha oʻz masalangizni tuzish yoki atom sxemasini chizish.', en: 'Make something new. Example: write your own problem on the topic or draw a diagram of an atom.' }) },
          { h: P({ ru: 'Как это связано с тестами', uz: 'Bu testlar bilan qanday bogʻliq', en: 'How this connects to the tests' }), p: P({ ru: 'Лёгкие вопросы в основном проверяют «запомнить» и «понять», средние — «применить», сложные и открытые — «анализировать». Если тест даётся трудно, вернитесь на ступень ниже и повторите её.', uz: 'Oson savollar asosan «eslab qolish» va «tushunish»ni, oʻrtachalari — «qoʻllash»ni, qiyin va ochiq savollar — «tahlil qilish»ni tekshiradi. Test qiyin boʻlsa, bir bosqich pastga qayting va uni takrorlang.', en: 'Easy questions mostly check “remember” and “understand”, medium ones “apply”, hard and open ones “analyse”. If a test feels hard, go one step down and practise it again.' }) }
        ]
      },
      {
        fig: figTable(), cap: P({ ru: 'Упрощённая часть таблицы. Пунктиром — клетки, которые Менделеев оставил пустыми: эти элементы открыли позже, и их свойства совпали с предсказанием.', uz: 'Jadvalning soddalashtirilgan qismi. Punktir bilan — Mendeleyev boʻsh qoldirgan kataklar: bu elementlar keyinroq ochildi va xossalari bashoratga mos keldi.', en: 'A simplified part of the table. Dashed cells are the ones Mendeleev left empty: these elements were discovered later, and their properties matched his prediction.' }),
        h: P({ ru: 'История таблицы Менделеева', uz: 'Mendeleyev jadvali tarixi', en: 'The story of the periodic table' }),
        intro: '',
        cards: [
          { h: __('Как Менделеев придумал таблицу'), p: __('В 1869 году русский химик Дмитрий Менделеев расположил 63 известных тогда элемента по возрастанию атомной массы и заметил, что свойства повторяются через определённые промежутки. Так появился периодический закон.') },
          { h: __('Пустые клетки'), p: __('В таблице Менделеев оставил пустые места и предсказал свойства ещё не открытых элементов. Позже были найдены галлий, скандий и германий, и их свойства оказались очень близки к предсказанным.') },
          { h: __('Сколько элементов сегодня'), p: __('Сейчас в таблице 118 элементов. Элемент 101 назван менделевием в честь учёного.') },
          { h: __('Интересный факт про название'), p: __('Многие элементы названы в честь мест и людей: америций, германий, калифорний, эйнштейний, кюрий. Название «кислород» значит «рождающий кислоту», так считал Лавуазье.') }
        ]
      },
      {
        fig: figLetters(), cap: P({ ru: 'Знак элемента берётся из латинского названия. Число сверху — порядковый номер в таблице.', uz: 'Element belgisi lotincha nomidan olinadi. Yuqoridagi raqam — jadvaldagi tartib raqami.', en: 'An element’s symbol comes from its Latin name. The number on top is its atomic number.' }),
        h: P({ ru: 'Буквы химических элементов', uz: 'Kimyoviy elementlarning harflari', en: 'The letters of the chemical elements' }),
        intro: P({ ru: 'H, O, Na, Fe — это химические знаки. Каждый элемент обозначается одной или двумя латинскими буквами, и их понимают химики во всём мире.', uz: 'H, O, Na, Fe — bular kimyoviy belgilar. Har bir element bir yoki ikki lotin harfi bilan belgilanadi va ularni butun dunyo kimyogarlari tushunadi.', en: 'H, O, Na, Fe are chemical symbols. Each element is written with one or two Latin letters, and chemists all over the world understand them.' }),
        cards: [
          { h: P({ ru: 'Кто придумал', uz: 'Kim oʻylab topgan', en: 'Who invented them' }), p: P({ ru: 'Шведский химик Йёнс Якоб Берцелиус в 1813–1814 годах предложил брать первую букву латинского названия элемента, а если она уже занята, добавлять вторую. До этого химики рисовали значки: кружки, стрелки, полумесяцы.', uz: 'Shved kimyogari Yens Yakob Berselius 1813–1814-yillarda elementning lotincha nomidagi birinchi harfni olishni, agar u band boʻlsa, ikkinchi harfni qoʻshishni taklif qildi. Undan oldin kimyogarlar belgilar chizishardi: doirachalar, oʻqlar, yarim oylar.', en: 'In 1813–1814 the Swedish chemist Jöns Jacob Berzelius proposed using the first letter of an element’s Latin name, adding a second letter when the first was already taken. Before that, chemists drew signs: circles, arrows, crescents.' }) },
          { h: P({ ru: 'Почему натрий — Na, а железо — Fe', uz: 'Nega natriy — Na, temir esa — Fe', en: 'Why sodium is Na and iron is Fe' }), p: P({ ru: 'Буквы берутся из латыни: Na — natrium, K — kalium, Fe — ferrum, Cu — cuprum (медь), Ag — argentum (серебро), Au — aurum (золото), Pb — plumbum (свинец), Sn — stannum (олово), Hg — hydrargyrum, «жидкое серебро» (ртуть).', uz: 'Harflar lotin tilidan olinadi: Na — natrium, K — kalium, Fe — ferrum (temir), Cu — cuprum (mis), Ag — argentum (kumush), Au — aurum (oltin), Pb — plumbum (qoʻrgʻoshin), Sn — stannum (qalay), Hg — hydrargyrum, «suyuq kumush» (simob).', en: 'The letters come from Latin: Na — natrium (sodium), K — kalium (potassium), Fe — ferrum (iron), Cu — cuprum (copper), Ag — argentum (silver), Au — aurum (gold), Pb — plumbum (lead), Sn — stannum (tin), Hg — hydrargyrum, “liquid silver” (mercury).' }) },
          { h: P({ ru: 'Самые первые знаки', uz: 'Eng birinchi belgilar', en: 'The very first symbols' }), p: P({ ru: 'H — hydrogenium, «рождающий воду» (водород). O — oxygenium (кислород). C — carboneum (углерод). N — nitrogenium (азот). S — sulfur (сера). В русском языке их читают так: H — «аш», C — «цэ», N — «эн», O — «о», S — «эс».', uz: 'H — hydrogenium, «suv hosil qiluvchi» (vodorod). O — oxygenium (kislorod). C — carboneum (uglerod). N — nitrogenium (azot). S — sulfur (oltingugurt).', en: 'H — hydrogenium, “water-maker” (hydrogen). O — oxygenium (oxygen). C — carboneum (carbon). N — nitrogenium (nitrogen). S — sulfur.' }) },
          { h: P({ ru: 'Почему важна большая буква', uz: 'Nega katta harf muhim', en: 'Why the capital letter matters' }), p: P({ ru: 'Первая буква всегда большая, вторая — маленькая. Co — это кобальт, а CO — угарный газ: один атом углерода и один атом кислорода. Одна ошибка в регистре меняет вещество.', uz: 'Birinchi harf doim katta, ikkinchisi — kichik. Co — bu kobalt, CO esa is gazi: bitta uglerod va bitta kislorod atomi. Harf kattaligidagi bitta xato moddani oʻzgartiradi.', en: 'The first letter is always a capital, the second is lowercase. Co is cobalt, but CO is carbon monoxide: one carbon atom and one oxygen atom. One wrong capital changes the substance.' }) }
        ]
      }
    ]
  };
  /* старые места сайта ещё могут ждать плоский список карточек */
  window.GENERAL.cards = window.GENERAL.sections[3].cards;
});
