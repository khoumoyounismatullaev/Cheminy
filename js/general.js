/* Общий раздел для тех, кого ещё не добавили в группу (ученики) и кого ещё не подтвердили (родители).
   Это исключение из правила «контент только из учебной программы». Химию здесь тоже должен проверить Алишер ака.
   Тексты написаны сразу на трёх языках: I18N.pick({ ru, uz, en }). Разделы о Менделееве переводятся через словарь. */
I18N.data(function () {
  var P = I18N.pick;
  window.GENERAL = {
    title: P({ ru: 'Пока вы ждёте: как учиться и с чего начинается химия', uz: 'Kutayotganingizda: qanday oʻqish va kimyo nimadan boshlanadi', en: 'While you wait: how to learn and where chemistry begins' }),
    intro: P({ ru: 'Администратор скоро откроет вам доступ. А пока прочитайте: как устроено обучение, как проверять себя и откуда взялись таблица Менделеева и буквы элементов.',
      uz: 'Administrator tez orada sizga kirish huquqini beradi. Hozircha oʻqib chiqing: oʻqish qanday tuzilgan, oʻzingizni qanday tekshirish mumkin, Mendeleyev jadvali va elementlarning harflari qayerdan kelgan.',
      en: 'The administrator will open access for you soon. Meanwhile, read how learning works, how to check yourself, and where the periodic table and element letters come from.' }),
    sections: [
      {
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
  window.GENERAL.cards = window.GENERAL.sections[2].cards;
});
