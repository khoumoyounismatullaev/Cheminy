/* Переводы (t30): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"сжатие газов — это рост всех концентраций сразу": [
"gazlarni siqish — barcha konsentratsiyalarning birdaniga ortishi",
"compressing gases raises all concentrations at once"
],
"Давление и концентрация газа": [
"Gaz bosimi va konsentratsiyasi",
"Pressure and concentration of a gas"
],
"при постоянной температуре концентрация газа пропорциональна его давлению: c = n/V = p/(RT). Увеличить давление в x раз сжатием — значит увеличить концентрации всех газов в x раз.": [
"oʻzgarmas haroratda gaz konsentratsiyasi uning bosimiga proporsional: c = n/V = p/(RT). Siqish orqali bosimni x marta oshirish — barcha gazlar konsentratsiyasini x marta oshirish demakdir.",
"at constant temperature the concentration of a gas is proportional to its pressure: c = n/V = p/(RT). Raising the pressure x times by compression means raising the concentrations of all gases x times."
],
"Правило для давления": [
"Bosim uchun qoida",
"Rule for pressure"
],
"если давление (сжатием) увеличить в x раз, скорость реакции aA(г) + bB(г) → … увеличится в x<sup>a+b</sup> раз, где a + b — сумма коэффициентов газообразных реагентов.": [
"agar bosim (siqish orqali) x marta oshirilsa, aA(g) + bB(g) → … reaksiya tezligi x<sup>a+b</sup> marta ortadi, bunda a + b — gazsimon reagentlar koeffitsientlari yigʻindisi.",
"if the pressure is raised x times (by compression), the rate of the reaction aA(g) + bB(g) → … increases x<sup>a+b</sup> times, where a + b is the sum of the coefficients of the gaseous reactants."
],
"Объём сосуда": [
"Idish hajmi",
"Volume of the vessel"
],
"величина, обратная давлению при сжатии: уменьшение объёма в x раз даёт тот же эффект, что и увеличение давления в x раз.": [
"siqishda bosimga teskari kattalik: hajmni x marta kamaytirish bosimni x marta oshirish bilan bir xil natija beradi.",
"the inverse of pressure during compression: reducing the volume x times has the same effect as raising the pressure x times."
],
"Парциальное давление": [
"Parsial bosim",
"Partial pressure"
],
"давление отдельного газа в смеси. Скорость зависит именно от парциальных давлений реагентов: v = k′ · p<sub>A</sub><sup>a</sup> · p<sub>B</sub><sup>b</sup>.": [
"aralashmadagi alohida gazning bosimi. Tezlik aynan reagentlarning parsial bosimlariga bogʻliq: v = k′ · p<sub>A</sub><sup>a</sup> · p<sub>B</sub><sup>b</sup>.",
"the pressure of an individual gas in a mixture. The rate depends precisely on the partial pressures of the reactants: v = k′ · p<sub>A</sub><sup>a</sup> · p<sub>B</sub><sup>b</sup>."
],
"Инертный газ": [
"Inert gaz",
"Inert gas"
],
"газ, не участвующий в реакции (Ar, N<sub>2</sub> для многих реакций). Его добавление при постоянном объёме не меняет концентраций реагентов и скорости.": [
"reaksiyada ishtirok etmaydigan gaz (Ar, koʻp reaksiyalar uchun N<sub>2</sub>). Uni oʻzgarmas hajmda qoʻshish reagentlar konsentratsiyalari va tezlikni oʻzgartirmaydi.",
"a gas that does not take part in the reaction (Ar, N<sub>2</sub> for many reactions). Adding it at constant volume does not change the reactant concentrations or the rate."
],
"Почему давление влияет только на газы": [
"Nega bosim faqat gazlarga taʼsir qiladi",
"Why pressure affects only gases"
],
"Жидкости и твёрдые вещества почти не сжимаются, их концентрация не меняется. Поэтому в расчётах учитывают только газообразные реагенты. Для реакций в растворах давление практически не влияет.": [
"Suyuqlik va qattiq moddalar deyarli siqilmaydi, ularning konsentratsiyasi oʻzgarmaydi. Shuning uchun hisoblarda faqat gazsimon reagentlar hisobga olinadi. Eritmalardagi reaksiyalarga bosim deyarli taʼsir qilmaydi.",
"Liquids and solids hardly compress, and their concentration does not change. So calculations take only gaseous reactants into account. Pressure practically does not affect reactions in solutions."
],
"Считаем по сумме коэффициентов газов": [
"Gazlar koeffitsientlari yigʻindisi boʻyicha hisoblaymiz",
"Calculate by the sum of the gas coefficients"
],
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>: газов-реагентов 2 + 1 = 3. Давление ×2 → v ×2³ = 8. N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>: сумма 4, давление ×2 → v ×16.": [
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>: gaz-reagentlar 2 + 1 = 3. Bosim ×2 → v ×2³ = 8. N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>: yigʻindi 4, bosim ×2 → v ×16.",
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>: gaseous reactants 2 + 1 = 3. Pressure ×2 → v ×2³ = 8. N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>: the sum is 4, pressure ×2 → v ×16."
],
"Твёрдые реагенты": [
"Qattiq reagentlar",
"Solid reactants"
],
"C(тв) + O<sub>2</sub> → CO<sub>2</sub>: учитывается только O<sub>2</sub>, давление ×3 → v ×3. 4Al(тв) + 3O<sub>2</sub>: давление ×2 → v ×2³ = 8. Коэффициент твёрдого вещества не учитывают.": [
"C(q) + O<sub>2</sub> → CO<sub>2</sub>: faqat O<sub>2</sub> hisobga olinadi, bosim ×3 → v ×3. 4Al(q) + 3O<sub>2</sub>: bosim ×2 → v ×2³ = 8. Qattiq modda koeffitsienti hisobga olinmaydi.",
"C(s) + O<sub>2</sub> → CO<sub>2</sub>: only O<sub>2</sub> counts, pressure ×3 → v ×3. 4Al(s) + 3O<sub>2</sub>: pressure ×2 → v ×2³ = 8. The coefficient of the solid is not counted."
],
"Уменьшение давления": [
"Bosimni kamaytirish",
"Lowering the pressure"
],
"Расширение газа в x раз уменьшает скорость в x<sup>a+b</sup> раз. 2SO<sub>2</sub> + O<sub>2</sub>: объём увеличили в 2 раза — скорость уменьшилась в 8 раз.": [
"Gazni x marta kengaytirish tezlikni x<sup>a+b</sup> marta kamaytiradi. 2SO<sub>2</sub> + O<sub>2</sub>: hajm 2 marta oshirildi — tezlik 8 marta kamaydi.",
"Expanding a gas x times reduces the rate x<sup>a+b</sup> times. 2SO<sub>2</sub> + O<sub>2</sub>: the volume was doubled — the rate fell 8 times."
],
"Обратная задача": [
"Teskari masala",
"Reverse problem"
],
"Во сколько раз увеличить давление, чтобы скорость 2NO + O<sub>2</sub> выросла в 27 раз? x³ = 27, x = 3. Для реакции с суммой 2 и ростом в 9 раз: x = 3.": [
"2NO + O<sub>2</sub> tezligi 27 marta ortishi uchun bosimni necha marta oshirish kerak? x³ = 27, x = 3. Yigʻindisi 2 boʻlgan reaksiya va 9 marta ortish uchun: x = 3.",
"How many times must the pressure be raised for the rate of 2NO + O<sub>2</sub> to grow 27 times? x³ = 27, x = 3. For a reaction with a sum of 2 and a ninefold increase: x = 3."
],
"Инертный газ при V = const и p = const": [
"V = const va p = const da inert gaz",
"Inert gas at V = const and p = const"
],
"Если добавить аргон в закрытый сосуд (V = const), общее давление вырастет, но концентрации реагентов не изменятся — скорость та же. Если добавить аргон при постоянном давлении, объём вырастет, концентрации реагентов упадут, и реакция замедлится.": [
"Agar yopiq idishga (V = const) argon qoʻshilsa, umumiy bosim ortadi, lekin reagentlar konsentratsiyalari oʻzgarmaydi — tezlik oʻsha. Agar argon oʻzgarmas bosimda qoʻshilsa, hajm ortadi, reagentlar konsentratsiyasi tushadi va reaksiya sekinlashadi.",
"If argon is added to a closed vessel (V = const), the total pressure rises but the reactant concentrations do not change — the rate is the same. If argon is added at constant pressure, the volume grows, the reactant concentrations fall and the reaction slows down."
],
"Скорость обратной реакции": [
"Teskari reaksiya tezligi",
"Rate of the reverse reaction"
],
"Давление действует и на обратную реакцию, но по сумме коэффициентов газообразных продуктов. 2SO<sub>2</sub> + O<sub>2</sub> ⇄ 2SO<sub>3</sub>: давление ×2 → прямая ×8, обратная ×4. Поэтому давление может сместить равновесие (тема 27).": [
"Bosim teskari reaksiyaga ham taʼsir qiladi, lekin gazsimon mahsulotlar koeffitsientlari yigʻindisi boʻyicha. 2SO<sub>2</sub> + O<sub>2</sub> ⇄ 2SO<sub>3</sub>: bosim ×2 → toʻgʻri ×8, teskari ×4. Shuning uchun bosim muvozanatni siljitishi mumkin (27-mavzu).",
"Pressure also acts on the reverse reaction, but according to the sum of the coefficients of the gaseous products. 2SO<sub>2</sub> + O<sub>2</sub> ⇄ 2SO<sub>3</sub>: pressure ×2 → forward ×8, reverse ×4. That is why pressure can shift equilibrium (topic 27)."
],
"Промышленное применение": [
"Sanoatda qoʻllanilishi",
"Industrial use"
],
"Синтез аммиака ведут при 20–30 МПа: сумма коэффициентов реагентов 4, и высокое давление сильно ускоряет реакцию и смещает равновесие к NH<sub>3</sub>. Синтез метанола (CO + 2H<sub>2</sub>) тоже идёт под давлением 5–10 МПа.": [
"Ammiak sintezi 20–30 MPa da olib boriladi: reagentlar koeffitsientlari yigʻindisi 4, yuqori bosim reaksiyani kuchli tezlashtiradi va muvozanatni NH<sub>3</sub> tomon siljitadi. Metanol sintezi (CO + 2H<sub>2</sub>) ham 5–10 MPa bosimda boradi.",
"Ammonia synthesis is carried out at 20–30 MPa: the sum of the reactant coefficients is 4, and high pressure greatly speeds up the reaction and shifts equilibrium towards NH<sub>3</sub>. Methanol synthesis (CO + 2H<sub>2</sub>) also runs under 5–10 MPa."
],
"Реакция": [
"Reaksiya",
"Reaction"
],
"Сумма газов-реагентов": [
"Gaz-reagentlar yigʻindisi",
"Sum of gaseous reactants"
],
"Таблица 1. Рост скорости при увеличении давления.": [
"1-jadval. Bosim oshirilganda tezlikning ortishi.",
"Table 1. Rate increase when pressure is raised."
],
"Действие": [
"Harakat",
"Action"
],
"Концентрации реагентов": [
"Reagentlar konsentratsiyalari",
"Reactant concentrations"
],
"Скорость": [
"Tezlik",
"Rate"
],
"сжатие в x раз": [
"x marta siqish",
"compression x times"
],
"расширение в x раз": [
"x marta kengaytirish",
"expansion x times"
],
"инертный газ, V = const": [
"inert gaz, V = const",
"inert gas, V = const"
],
"не меняются": [
"oʻzgarmaydi",
"unchanged"
],
"не меняется": [
"oʻzgarmaydi",
"unchanged"
],
"инертный газ, p = const": [
"inert gaz, p = const",
"inert gas, p = const"
],
"уменьшаются": [
"kamayadi",
"decrease"
],
"уменьшается": [
"kamayadi",
"decreases"
],
"Таблица 2. Давление, объём и инертный газ.": [
"2-jadval. Bosim, hajm va inert gaz.",
"Table 2. Pressure, volume and inert gas."
],
"Для газов c ~ p: давление ×x → все концентрации ×x.": [
"Gazlar uchun c ~ p: bosim ×x → barcha konsentratsiyalar ×x.",
"For gases c ~ p: pressure ×x → all concentrations ×x."
],
"v растёт в x<sup>a+b</sup> раз, a + b — сумма коэффициентов газообразных реагентов.": [
"v x<sup>a+b</sup> marta ortadi, a + b — gazsimon reagentlar koeffitsientlari yigʻindisi.",
"v increases x<sup>a+b</sup> times, a + b being the sum of the coefficients of the gaseous reactants."
],
"Твёрдые и жидкие вещества не учитывают.": [
"Qattiq va suyuq moddalar hisobga olinmaydi.",
"Solids and liquids are not counted."
],
"Уменьшение объёма в x раз = увеличение давления в x раз.": [
"Hajmni x marta kamaytirish = bosimni x marta oshirish.",
"Reducing the volume x times = raising the pressure x times."
],
"Инертный газ при V = const скорость не меняет.": [
"V = const da inert gaz tezlikni oʻzgartirmaydi.",
"An inert gas at V = const does not change the rate."
],
"Скороварка": [
"Bosimli qozon",
"Pressure cooker"
],
"В скороварке давление выше атмосферного, вода кипит при ~120 °C. Пища готовится быстрее, но ускоряет её не само давление, а более высокая температура.": [
"Bosimli qozonda bosim atmosferadan yuqori, suv ~120 °C da qaynaydi. Taom tezroq pishadi, lekin uni bosimning oʻzi emas, yuqoriroq harorat tezlashtiradi.",
"In a pressure cooker the pressure is above atmospheric and water boils at ~120 °C. Food cooks faster, but it is the higher temperature, not the pressure itself, that speeds it up."
],
"Дизельный двигатель": [
"Dizel dvigateli",
"Diesel engine"
],
"В дизеле воздух сжимают в 15–20 раз. Растут и концентрация кислорода, и температура (до 700 °C), поэтому топливо воспламеняется само, без свечи.": [
"Dizelda havo 15–20 marta siqiladi. Kislorod konsentratsiyasi ham, harorat ham (700 °C gacha) ortadi, shuning uchun yoqilgʻi shamsiz oʻz-oʻzidan alangalanadi.",
"In a diesel engine air is compressed 15–20 times. Both the oxygen concentration and the temperature (up to 700 °C) rise, so the fuel ignites by itself without a spark plug."
],
"Синтез алмазов": [
"Olmos sintezi",
"Diamond synthesis"
],
"Искусственные алмазы получают из графита при давлении около 5–6 ГПа и температуре 1500 °C с металлическим катализатором. Здесь давление нужно прежде всего, чтобы алмаз стал устойчивее графита.": [
"Sunʼiy olmoslar grafitdan taxminan 5–6 GPa bosim va 1500 °C haroratda metall katalizator bilan olinadi. Bu yerda bosim avvalo olmos grafitdan barqarorroq boʻlishi uchun kerak.",
"Synthetic diamonds are made from graphite at about 5–6 GPa and 1500 °C with a metal catalyst. Here pressure is needed mainly to make diamond more stable than graphite."
],
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>. Давление увеличили в 2 раза. Скорость:": [
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>. Bosim 2 marta oshirildi. Tezlik:",
"2NO + O<sub>2</sub> → 2NO<sub>2</sub>. The pressure was doubled. The rate:"
],
"C(тв) + O<sub>2</sub> → CO<sub>2</sub>. Давление увеличили в 3 раза. Скорость:": [
"C(q) + O<sub>2</sub> → CO<sub>2</sub>. Bosim 3 marta oshirildi. Tezlik:",
"C(s) + O<sub>2</sub> → CO<sub>2</sub>. The pressure was tripled. The rate:"
],
"Учитываем только O<sub>2</sub>.": [
"Faqat O<sub>2</sub> hisobga olinadi.",
"Only O<sub>2</sub> counts."
],
"N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>. Объём уменьшили в 2 раза. Скорость:": [
"N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>. Hajm 2 marta kamaytirildi. Tezlik:",
"N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>. The volume was halved. The rate:"
],
"Аргон добавили в закрытый сосуд (V = const). Скорость:": [
"Yopiq idishga (V = const) argon qoʻshildi. Tezlik:",
"Argon was added to a closed vessel (V = const). The rate:"
],
"увеличится": [
"ortadi",
"will increase"
],
"уменьшится": [
"kamayadi",
"will decrease"
],
"станет нулевой": [
"nolga teng boʻladi",
"will become zero"
],
"Концентрации реагентов прежние.": [
"Reagentlar konsentratsiyalari oʻsha.",
"The reactant concentrations are the same."
],
"На скорость какой реакции давление почти не влияет?": [
"Qaysi reaksiya tezligiga bosim deyarli taʼsir qilmaydi?",
"The rate of which reaction is hardly affected by pressure?"
],
"Нет газов.": [
"Gazlar yoʻq.",
"There are no gases."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
