/* Переводы (t51): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"масса вещества при электролизе, сила тока, время, число Фарадея": [
"elektrolizda modda massasi, tok kuchi, vaqt, Faradey soni",
"mass of substance in electrolysis, current, time, the Faraday constant"
],
"масса вещества, выделившегося на электроде, прямо пропорциональна количеству электричества, прошедшему через электролит: m = k · Q = k · I · t.": [
"elektrodda ajralgan modda massasi elektrolitdan oʻtgan elektr miqdoriga toʻgʻri proporsional: m = k · Q = k · I · t.",
"the mass of substance released at an electrode is directly proportional to the quantity of electricity passed through the electrolyte: m = k · Q = k · I · t."
],
"Количество электричества": [
"Elektr miqdori",
"Quantity of electricity"
],
"Q = I · t, где I — сила тока (А), t — время (с). Единица — кулон: 1 Кл = 1 А · 1 с. 1 А·ч = 3600 Кл.": [
"Q = I · t, bunda I — tok kuchi (A), t — vaqt (s). Birligi — kulon: 1 Kl = 1 A · 1 s. 1 A·soat = 3600 Kl.",
"Q = I · t, where I is the current (A) and t the time (s). The unit is the coulomb: 1 C = 1 A · 1 s. 1 A·h = 3600 C."
],
"Число Фарадея": [
"Faradey soni",
"The Faraday constant"
],
"F = 96 500 Кл/моль (точнее 96 485) — заряд 1 моль электронов: F = N_A · e = 6,02·10²³ · 1,6·10⁻¹⁹ Кл. Пропускание 96 500 Кл даёт на электроде 1 моль-эквивалент вещества.": [
"F = 96 500 Kl/mol (aniqrogʻi 96 485) — 1 mol elektron zaryadi: F = N_A · e = 6,02·10²³ · 1,6·10⁻¹⁹ Kl. 96 500 Kl oʻtkazilsa, elektrodda 1 mol-ekvivalent modda ajraladi.",
"F = 96,500 C/mol (more precisely 96,485) — the charge of 1 mol of electrons: F = N_A · e = 6.02·10²³ · 1.6·10⁻¹⁹ C. Passing 96,500 C releases 1 mole-equivalent of substance at an electrode."
],
"Объединённая формула": [
"Birlashgan formula",
"Combined formula"
],
"m = M · I · t / (z · F), где z — число электронов на одну частицу (Cu²⁺ → Cu: z = 2; Ag⁺: z = 1; Al³⁺: z = 3; O₂: z = 4; H₂ и Cl₂: z = 2). Для газа V = 22,4 · I · t / (z · F).": [
"m = M · I · t / (z · F), bunda z — bitta zarrachaga toʻgʻri keladigan elektronlar soni (Cu²⁺ → Cu: z = 2; Ag⁺: z = 1; Al³⁺: z = 3; O₂: z = 4; H₂ va Cl₂: z = 2). Gaz uchun V = 22,4 · I · t / (z · F).",
"m = M · I · t / (z · F), where z is the number of electrons per particle (Cu²⁺ → Cu: z = 2; Ag⁺: z = 1; Al³⁺: z = 3; O₂: z = 4; H₂ and Cl₂: z = 2). For a gas V = 22.4 · I · t / (z · F)."
],
"Через количество электронов": [
"Elektronlar miqdori orqali",
"Via the amount of electrons"
],
"Удобнее считать n(e⁻) = I · t / F, а потом по полуреакции. Ток 2 А за 1 ч: Q = 7200 Кл, n(e⁻) = 0,0746 моль; меди (Cu²⁺ + 2e⁻) выделится 0,0373 моль = 2,39 г.": [
"n(e⁻) = I · t / F ni hisoblab, keyin yarim reaksiya boʻyicha ishlash qulayroq. 2 A tok 1 soatda: Q = 7200 Kl, n(e⁻) = 0,0746 mol; mis (Cu²⁺ + 2e⁻) 0,0373 mol = 2,39 g ajraladi.",
"It is easier to calculate n(e⁻) = I · t / F and then use the half-reaction. A current of 2 A for 1 h: Q = 7200 C, n(e⁻) = 0.0746 mol; copper (Cu²⁺ + 2e⁻) deposited: 0.0373 mol = 2.39 g."
],
"Масса металла": [
"Metall massasi",
"Mass of metal"
],
"Серебро током 8 А за 15 мин: m = 108 · 8 · 900 / (1 · 96 500) = 8,06 г. Медь током 1,25 А за 30 мин: m = 64 · 1,25 · 1800 / (2 · 96 500) = 0,746 г.": [
"8 A tok bilan 15 minutda kumush: m = 108 · 8 · 900 / (1 · 96 500) = 8,06 g. 1,25 A tok bilan 30 minutda mis: m = 64 · 1,25 · 1800 / (2 · 96 500) = 0,746 g.",
"Silver with 8 A for 15 min: m = 108 · 8 · 900 / (1 · 96,500) = 8.06 g. Copper with 1.25 A for 30 min: m = 64 · 1.25 · 1800 / (2 · 96,500) = 0.746 g."
],
"Объём газа": [
"Gaz hajmi",
"Volume of gas"
],
"Через раствор Na₂SO₄ пропустили 10 А в течение 10 мин: n(e⁻) = 6000 / 96 500 = 0,0622 моль. На катоде H₂ (2e⁻): 0,0311 моль = 0,70 л; на аноде O₂ (4e⁻): 0,35 л.": [
"Na₂SO₄ eritmasidan 10 minut davomida 10 A oʻtkazildi: n(e⁻) = 6000 / 96 500 = 0,0622 mol. Katodda H₂ (2e⁻): 0,0311 mol = 0,70 l; anodda O₂ (4e⁻): 0,35 l.",
"10 A was passed through Na₂SO₄ solution for 10 min: n(e⁻) = 6000 / 96,500 = 0.0622 mol. At the cathode H₂ (2e⁻): 0.0311 mol = 0.70 L; at the anode O₂ (4e⁻): 0.35 L."
],
"Время электролиза": [
"Elektroliz vaqti",
"Time of electrolysis"
],
"t = m · z · F / (M · I). Сколько нужно времени, чтобы током 2 А разложить 2 моль воды? Нужно 4 моль e⁻ = 386 000 Кл, t = 193 000 с ≈ 53,6 ч.": [
"t = m · z · F / (M · I). 2 A tok bilan 2 mol suvni parchalash uchun qancha vaqt kerak? 4 mol e⁻ = 386 000 Kl kerak, t = 193 000 s ≈ 53,6 soat.",
"t = m · z · F / (M · I). How long does it take to decompose 2 mol of water with a current of 2 A? 4 mol e⁻ = 386,000 C is needed, t = 193,000 s ≈ 53.6 h."
],
"Сила тока": [
"Tok kuchi",
"Current"
],
"I = m · z · F / (M · t). Чтобы за 8 мин выделить 1,56 г хрома из Cr(NO₃)₃ (z = 3), нужен ток I = 1,56 · 3 · 96 500 / (52 · 480) ≈ 18,1 А.": [
"I = m · z · F / (M · t). Cr(NO₃)₃ dan (z = 3) 8 minutda 1,56 g xrom ajratish uchun I = 1,56 · 3 · 96 500 / (52 · 480) ≈ 18,1 A tok kerak.",
"I = m · z · F / (M · t). To deposit 1.56 g of chromium from Cr(NO₃)₃ (z = 3) in 8 min requires I = 1.56 · 3 · 96,500 / (52 · 480) ≈ 18.1 A."
],
"Выход по току": [
"Tok boʻyicha unum",
"Current efficiency"
],
"На практике часть тока тратится на побочные процессы. Выход по току η = m(практ.) / m(теор.) · 100%. Если теоретически должно было выделиться 8 г меди, а выделилось 7,2 г, η = 90%.": [
"Amalda tokning bir qismi qoʻshimcha jarayonlarga sarflanadi. Tok boʻyicha unum η = m(amaliy) / m(nazariy) · 100%. Agar nazariy jihatdan 8 g mis ajralishi kerak boʻlsa-yu, 7,2 g ajralsa, η = 90%.",
"In practice part of the current is spent on side processes. Current efficiency η = m(actual) / m(theoretical) · 100%. If 8 g of copper should theoretically have been deposited and 7.2 g was obtained, η = 90%."
],
"Полуреакция": [
"Yarim reaksiya",
"Half-reaction"
],
"Масса (объём) на 1 F": [
"1 F ga massa (hajm)",
"Mass (volume) per 1 F"
],
"Таблица 1. Сколько вещества даёт 1 фарадей (96 500 Кл).": [
"1-jadval. 1 faradey (96 500 Kl) qancha modda beradi.",
"Table 1. How much substance 1 faraday (96,500 C) gives."
],
"Формула": [
"Formula",
"Formula"
],
"Единица": [
"Birlik",
"Unit"
],
"количество электричества": [
"elektr miqdori",
"quantity of electricity"
],
"моль электронов": [
"mol elektron",
"mol of electrons"
],
"Таблица 2. Расчётные формулы.": [
"2-jadval. Hisoblash formulalari.",
"Table 2. Calculation formulas."
],
"m = M · I · t / (z · F); F = 96 500 Кл/моль.": [
"m = M · I · t / (z · F); F = 96 500 Kl/mol.",
"m = M · I · t / (z · F); F = 96,500 C/mol."
],
"Q = I · t; время — в секундах.": [
"Q = I · t; vaqt — sekundlarda.",
"Q = I · t; time in seconds."
],
"n(e⁻) = Q / F, далее — по полуреакции.": [
"n(e⁻) = Q / F, keyin — yarim reaksiya boʻyicha.",
"n(e⁻) = Q / F, then use the half-reaction."
],
"1 F даёт 1 моль-эквивалент любого вещества.": [
"1 F har qanday moddadan 1 mol-ekvivalent beradi.",
"1 F gives 1 mole-equivalent of any substance."
],
"Выход по току = практическая масса / теоретическая.": [
"Tok boʻyicha unum = amaliy massa / nazariy massa.",
"Current efficiency = actual mass / theoretical mass."
],
"Майкл Фарадей": [
"Maykl Faradey",
"Michael Faraday"
],
"Английский физик и химик открыл законы электролиза в 1833–1834 годах и ввёл слова «электролит», «электрод», «анод», «катод», «ион». Он был сыном кузнеца и начинал переплётчиком книг.": [
"Ingliz fizigi va kimyogari 1833–1834-yillarda elektroliz qonunlarini kashf etgan va «elektrolit», «elektrod», «anod», «katod», «ion» soʻzlarini kiritgan. U temirchining oʻgʻli boʻlib, kitob muqovachisi sifatida ish boshlagan.",
"The English physicist and chemist discovered the laws of electrolysis in 1833–1834 and introduced the words “electrolyte”, “electrode”, “anode”, “cathode” and “ion”. The son of a blacksmith, he started out as a bookbinder."
],
"Кулонометр": [
"Kulonometr",
"Coulometer"
],
"Законы Фарадея позволяют измерять заряд: по массе меди, осевшей на катоде медного кулонометра, вычисляют, какой заряд прошёл через цепь.": [
"Faradey qonunlari zaryadni oʻlchash imkonini beradi: mis kulonometri katodiga choʻkkan mis massasiga qarab zanjirdan qancha zaryad oʻtgani hisoblanadi.",
"Faraday's laws make it possible to measure charge: from the mass of copper deposited on the cathode of a copper coulometer one calculates how much charge has passed through the circuit."
],
"Аккумулятор телефона": [
"Telefon akkumulyatori",
"A phone battery"
],
"Ёмкость 4000 мА·ч = 4 А·ч = 14 400 Кл ≈ 0,15 F. Это примерно 0,15 моль электронов, которые переносят ионы лития при зарядке и разрядке.": [
"Sigʻimi 4000 mA·soat = 4 A·soat = 14 400 Kl ≈ 0,15 F. Bu zaryadlash va zaryadsizlanishda litiy ionlari tashiydigan taxminan 0,15 mol elektron.",
"A capacity of 4000 mAh = 4 Ah = 14,400 C ≈ 0.15 F. That is about 0.15 mol of electrons carried by lithium ions during charging and discharging."
],
"Число Фарадея:": [
"Faradey soni:",
"The Faraday constant:"
],
"Заряд 1 моль электронов.": [
"1 mol elektron zaryadi.",
"The charge of 1 mol of electrons."
],
"Масса серебра при токе 8 А за 15 мин (≈):": [
"8 A tok bilan 15 minutda kumush massasi (≈):",
"Mass of silver at 8 A for 15 min (≈):"
],
"Сколько меди даёт 9650 Кл?": [
"9650 Kl qancha mis beradi?",
"How much copper does 9650 C give?"
],
"0,1 F → 0,05 моль Cu.": [
"0,1 F → 0,05 mol Cu.",
"0.1 F → 0.05 mol Cu."
],
"Q при токе 2 А за 1 мин:": [
"2 A tok bilan 1 minutdagi Q:",
"Q at 2 A for 1 min:"
],
"z для кислорода на аноде:": [
"Anoddagi kislorod uchun z:",
"z for oxygen at the anode:"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
