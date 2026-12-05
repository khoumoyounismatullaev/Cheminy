/* Переводы (t38): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"массовая доля, молярная и нормальная концентрация, моляльность, мольная доля": [
"massa ulushi, molyar va normal konsentratsiya, molyallik, mol ulushi",
"mass fraction, molar and normal concentration, molality, mole fraction"
],
"Раствор": [
"Eritma",
"Solution"
],
"однородная система из растворителя и растворённого вещества (одного или нескольких). Концентрация показывает, сколько вещества содержится в определённом количестве раствора или растворителя.": [
"erituvchi va erigan modda(lar)dan iborat bir jinsli sistema. Konsentratsiya eritma yoki erituvchining maʼlum miqdorida qancha modda borligini koʻrsatadi.",
"a homogeneous system of a solvent and one or more solutes. Concentration shows how much substance is contained in a given amount of solution or solvent."
],
"Массовая доля ω": [
"Massa ulushi ω",
"Mass fraction ω"
],
"ω = m(вещества) / m(раствора). Выражается в долях или процентах. Масса раствора = масса вещества + масса растворителя.": [
"ω = m(modda) / m(eritma). Ulush yoki foizda ifodalanadi. Eritma massasi = modda massasi + erituvchi massasi.",
"ω = m(solute) / m(solution). Expressed as a fraction or a percentage. Mass of solution = mass of solute + mass of solvent."
],
"Молярная концентрация C<sub>M</sub>": [
"Molyar konsentratsiya C<sub>M</sub>",
"Molar concentration C<sub>M</sub>"
],
"C<sub>M</sub> = n / V(л), моль/л. Обозначение: 2 М раствор — 2 моль вещества в 1 л раствора.": [
"C<sub>M</sub> = n / V(l), mol/l. Belgilanishi: 2 M eritma — 1 l eritmada 2 mol modda.",
"C<sub>M</sub> = n / V(L), mol/L. Notation: a 2 M solution has 2 mol of substance in 1 L of solution."
],
"Нормальная концентрация C<sub>н</sub>": [
"Normal konsentratsiya C<sub>н</sub>",
"Normal concentration C<sub>н</sub>"
],
"число моль-эквивалентов в 1 л раствора: C<sub>н</sub> = n<sub>э</sub> / V = z · C<sub>M</sub>. Для 1 М H<sub>2</sub>SO<sub>4</sub> C<sub>н</sub> = 2 н.": [
"1 l eritmadagi mol-ekvivalentlar soni: C<sub>н</sub> = n<sub>э</sub> / V = z · C<sub>M</sub>. 1 M H<sub>2</sub>SO<sub>4</sub> uchun C<sub>н</sub> = 2 n.",
"the number of mole-equivalents in 1 L of solution: C<sub>н</sub> = n<sub>э</sub> / V = z · C<sub>M</sub>. For 1 M H<sub>2</sub>SO<sub>4</sub>, C<sub>н</sub> = 2 N."
],
"Моляльность и мольная доля": [
"Molyallik va mol ulushi",
"Molality and mole fraction"
],
"моляльность C<sub>m</sub> = n(вещества) / m(растворителя, кг), моль/кг. Мольная доля χ = n(вещества) / (сумма n всех компонентов).": [
"molyallik C<sub>m</sub> = n(modda) / m(erituvchi, kg), mol/kg. Mol ulushi χ = n(modda) / (barcha komponentlar n yigʻindisi).",
"molality C<sub>m</sub> = n(solute) / m(solvent, kg), mol/kg. Mole fraction χ = n(solute) / (sum of n of all components)."
],
"Растворили 20 г соли в 80 г воды: m(р-ра) = 100 г, ω = 20 / 100 = 20%. Частая ошибка — делить на массу воды (20/80 = 25%).": [
"20 g tuz 80 g suvda eritildi: m(eritma) = 100 g, ω = 20 / 100 = 20%. Tez-tez uchraydigan xato — suv massasiga boʻlish (20/80 = 25%).",
"20 g of salt was dissolved in 80 g of water: m(solution) = 100 g, ω = 20 / 100 = 20%. A common mistake is to divide by the mass of water (20/80 = 25%)."
],
"В 500 мл раствора 4 г NaOH: n = 0,1 моль, V = 0,5 л, C<sub>M</sub> = 0,2 моль/л. Объём всегда переводят в литры.": [
"500 ml eritmada 4 g NaOH: n = 0,1 mol, V = 0,5 l, C<sub>M</sub> = 0,2 mol/l. Hajm doimo litrga oʻtkaziladi.",
"500 mL of solution contains 4 g of NaOH: n = 0.1 mol, V = 0.5 L, C<sub>M</sub> = 0.2 mol/L. The volume is always converted to litres."
],
"Масса вещества по C<sub>M</sub>": [
"C<sub>M</sub> boʻyicha modda massasi",
"Mass of solute from C<sub>M</sub>"
],
"m = C<sub>M</sub> · V · M. Для 250 мл 0,4 М NaCl: m = 0,4 · 0,25 · 58,5 = 5,85 г.": [
"m = C<sub>M</sub> · V · M. 250 ml 0,4 M NaCl uchun: m = 0,4 · 0,25 · 58,5 = 5,85 g.",
"m = C<sub>M</sub> · V · M. For 250 mL of 0.4 M NaCl: m = 0.4 · 0.25 · 58.5 = 5.85 g."
],
"Нормальность": [
"Normallik",
"Normality"
],
"C<sub>н</sub> = z · C<sub>M</sub>, z — число эквивалентности. 0,5 М H<sub>2</sub>SO<sub>4</sub> — это 1 н; 0,1 М H<sub>3</sub>PO<sub>4</sub> — 0,3 н; для NaOH и HCl C<sub>н</sub> = C<sub>M</sub>. В реакциях C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>.": [
"C<sub>н</sub> = z · C<sub>M</sub>, z — ekvivalentlik soni. 0,5 M H<sub>2</sub>SO<sub>4</sub> — bu 1 n; 0,1 M H<sub>3</sub>PO<sub>4</sub> — 0,3 n; NaOH va HCl uchun C<sub>н</sub> = C<sub>M</sub>. Reaksiyalarda C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>.",
"C<sub>н</sub> = z · C<sub>M</sub>, where z is the equivalence number. 0.5 M H<sub>2</sub>SO<sub>4</sub> is 1 N; 0.1 M H<sub>3</sub>PO<sub>4</sub> is 0.3 N; for NaOH and HCl C<sub>н</sub> = C<sub>M</sub>. In reactions C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>."
],
"Переход от ω к C<sub>M</sub>": [
"ω dan C<sub>M</sub> ga oʻtish",
"From ω to C<sub>M</sub>"
],
"Нужна плотность ρ (г/мл): C<sub>M</sub> = 10 · ω(%) · ρ / M. 98%-ная H<sub>2</sub>SO<sub>4</sub>, ρ = 1,84: C<sub>M</sub> = 10 · 98 · 1,84 / 98 = 18,4 моль/л.": [
"Zichlik ρ (g/ml) kerak: C<sub>M</sub> = 10 · ω(%) · ρ / M. 98% li H<sub>2</sub>SO<sub>4</sub>, ρ = 1,84: C<sub>M</sub> = 10 · 98 · 1,84 / 98 = 18,4 mol/l.",
"The density ρ (g/mL) is needed: C<sub>M</sub> = 10 · ω(%) · ρ / M. 98% H<sub>2</sub>SO<sub>4</sub>, ρ = 1.84: C<sub>M</sub> = 10 · 98 · 1.84 / 98 = 18.4 mol/L."
],
"Обратный переход": [
"Teskari oʻtish",
"Reverse conversion"
],
"ω(%) = C<sub>M</sub> · M / (10 · ρ). 2 М NaOH, ρ = 1,08: ω = 2 · 40 / 10,8 = 7,4%.": [
"ω(%) = C<sub>M</sub> · M / (10 · ρ). 2 M NaOH, ρ = 1,08: ω = 2 · 40 / 10,8 = 7,4%.",
"ω(%) = C<sub>M</sub> · M / (10 · ρ). 2 M NaOH, ρ = 1.08: ω = 2 · 40 / 10.8 = 7.4%."
],
"В 200 г воды растворили 0,5 моль сахара: C<sub>m</sub> = 0,5 / 0,2 = 2,5 моль/кг. Мольная доля: n(H<sub>2</sub>O) = 11,1 моль, χ = 0,5 / 11,6 = 0,043. Эти величины не зависят от температуры (нет объёма).": [
"200 g suvda 0,5 mol shakar eritildi: C<sub>m</sub> = 0,5 / 0,2 = 2,5 mol/kg. Mol ulushi: n(H<sub>2</sub>O) = 11,1 mol, χ = 0,5 / 11,6 = 0,043. Bu kattaliklar haroratga bogʻliq emas (hajm yoʻq).",
"0.5 mol of sugar was dissolved in 200 g of water: C<sub>m</sub> = 0.5 / 0.2 = 2.5 mol/kg. Mole fraction: n(H<sub>2</sub>O) = 11.1 mol, χ = 0.5 / 11.6 = 0.043. These quantities do not depend on temperature (no volume is involved)."
],
"Малые концентрации": [
"Kichik konsentratsiyalar",
"Low concentrations"
],
"Для очень разбавленных растворов: титр T = m / V (г/мл), ppm — миллионные доли (1 мг/кг = 1 ppm). Предельно допустимая концентрация нитратов в воде — 45 мг/л.": [
"Juda suyultirilgan eritmalar uchun: titr T = m / V (g/ml), ppm — milliondan bir ulushlar (1 mg/kg = 1 ppm). Suvdagi nitratlarning ruxsat etilgan chegaraviy konsentratsiyasi — 45 mg/l.",
"For very dilute solutions: titre T = m / V (g/mL), ppm — parts per million (1 mg/kg = 1 ppm). The maximum permissible concentration of nitrates in water is 45 mg/L."
],
"Формула": [
"Formula",
"Formula"
],
"Единица": [
"Birlik",
"Unit"
],
"доли, %": [
"ulush, %",
"fraction, %"
],
"молярная": [
"molyar",
"molar"
],
"моль/л (М)": [
"mol/l (M)",
"mol/L (M)"
],
"нормальная": [
"normal",
"normal"
],
"моль-экв/л (н)": [
"mol-ekv/l (n)",
"mol-eq/L (N)"
],
"моляльность": [
"molyallik",
"molality"
],
"доли": [
"ulush",
"fraction"
],
"титр": [
"titr",
"titre"
],
"Таблица 1. Способы выражения концентрации.": [
"1-jadval. Konsentratsiyani ifodalash usullari.",
"Table 1. Ways of expressing concentration."
],
"Переход": [
"Oʻtish",
"Conversion"
],
"Таблица 2. Пересчёт концентраций (ω в %, ρ в г/мл).": [
"2-jadval. Konsentratsiyalarni qayta hisoblash (ω % da, ρ g/ml da).",
"Table 2. Converting concentrations (ω in %, ρ in g/mL)."
],
"ω = m(в-ва) / m(р-ра); масса раствора включает вещество.": [
"ω = m(modda) / m(eritma); eritma massasi moddani ham oʻz ichiga oladi.",
"ω = m(solute) / m(solution); the mass of the solution includes the solute."
],
"C<sub>M</sub> = n / V(л); m = C<sub>M</sub>VM.": [
"C<sub>M</sub> = n / V(l); m = C<sub>M</sub>VM.",
"C<sub>M</sub> = n / V(L); m = C<sub>M</sub>VM."
],
"C<sub>н</sub> = z · C<sub>M</sub>; C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>.": [
"C<sub>н</sub> = z · C<sub>M</sub>; C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>.",
"C<sub>н</sub> = z · C<sub>M</sub>; C<sub>н1</sub>V<sub>1</sub> = C<sub>н2</sub>V<sub>2</sub>."
],
"Моляльность и мольная доля не зависят от температуры.": [
"Molyallik va mol ulushi haroratga bogʻliq emas.",
"Molality and mole fraction do not depend on temperature."
],
"Физраствор": [
"Fiziologik eritma",
"Saline solution"
],
"Раствор NaCl с ω = 0,9% по солёности совпадает с плазмой крови. Его вводят в капельницах. Чистую воду в кровь вводить нельзя: клетки набухли бы и лопнули.": [
"ω = 0,9% li NaCl eritmasi shoʻrligi boʻyicha qon plazmasiga mos keladi. U tomchi orqali yuboriladi. Qonga toza suv yuborish mumkin emas: hujayralar boʻrtib yorilib ketardi.",
"An NaCl solution with ω = 0.9% matches blood plasma in salinity. It is given by drip. Pure water must not be injected into the blood: cells would swell and burst."
],
"Проценты на этикетках": [
"Yorliqlardagi foizlar",
"Percentages on labels"
],
"«Уксус 9%» и «уксусная эссенция 70%» — массовые доли. А «водка 40%» — объёмная доля спирта. Разные проценты легко спутать, поэтому в химии всегда уточняют, что за доля.": [
"«Sirka 9%» va «sirka essensiyasi 70%» — massa ulushlari. «Aroq 40%» esa spirtning hajmiy ulushi. Turli foizlarni chalkashtirish oson, shuning uchun kimyoda doimo qanday ulush ekani aniqlanadi.",
"“Vinegar 9%” and “vinegar essence 70%” are mass fractions. “Vodka 40%” is the volume fraction of alcohol. Different percentages are easily confused, so chemistry always specifies which fraction is meant."
],
"Почему C<sub>M</sub> зависит от температуры": [
"Nega C<sub>M</sub> haroratga bogʻliq",
"Why C<sub>M</sub> depends on temperature"
],
"При нагревании раствор расширяется, объём растёт, а количество вещества то же — C<sub>M</sub> немного падает. Поэтому точные концентрации указывают при 20 °C, а в физхимии предпочитают моляльность.": [
"Qizdirilganda eritma kengayadi, hajm ortadi, modda miqdori esa oʻsha — C<sub>M</sub> biroz kamayadi. Shuning uchun aniq konsentratsiyalar 20 °C da koʻrsatiladi, fizikaviy kimyoda esa molyallik afzal koʻriladi.",
"On heating a solution expands and its volume grows while the amount of solute stays the same, so C<sub>M</sub> falls slightly. That is why precise concentrations are given at 20 °C, and physical chemistry prefers molality."
],
"20 г соли в 80 г воды. ω:": [
"80 g suvda 20 g tuz. ω:",
"20 g of salt in 80 g of water. ω:"
],
"4 г NaOH в 500 мл раствора. C<sub>M</sub>:": [
"500 ml eritmada 4 g NaOH. C<sub>M</sub>:",
"4 g of NaOH in 500 mL of solution. C<sub>M</sub>:"
],
"0,1 моль/л": [
"0,1 mol/l",
"0.1 mol/L"
],
"0,2 моль/л": [
"0,2 mol/l",
"0.2 mol/L"
],
"8 моль/л": [
"8 mol/l",
"8 mol/L"
],
"0,05 моль/л": [
"0,05 mol/l",
"0.05 mol/L"
],
"0,1 моль / 0,5 л.": [
"0,1 mol / 0,5 l.",
"0.1 mol / 0.5 L."
],
"C<sub>н</sub> 0,5 М H<sub>2</sub>SO<sub>4</sub>:": [
"0,5 M H<sub>2</sub>SO<sub>4</sub> ning C<sub>н</sub> i:",
"C<sub>н</sub> of 0.5 M H<sub>2</sub>SO<sub>4</sub>:"
],
"0,5 н": [
"0,5 n",
"0.5 N"
],
"1 н": [
"1 n",
"1 N"
],
"0,25 н": [
"0,25 n",
"0.25 N"
],
"2 н": [
"2 n",
"2 N"
],
"98%-ная H<sub>2</sub>SO<sub>4</sub>, ρ = 1,84. C<sub>M</sub>:": [
"98% li H<sub>2</sub>SO<sub>4</sub>, ρ = 1,84. C<sub>M</sub>:",
"98% H<sub>2</sub>SO<sub>4</sub>, ρ = 1.84. C<sub>M</sub>:"
],
"Какая концентрация не зависит от температуры?": [
"Qaysi konsentratsiya haroratga bogʻliq emas?",
"Which concentration does not depend on temperature?"
],
"В ней нет объёма.": [
"Unda hajm yoʻq.",
"It contains no volume."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
