/* Переводы (fig30): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Сжатие в 2 раза удваивает концентрацию.": [
"2 marta siqish konsentratsiyani ikki baravar oshiradi.",
"Compressing 2 times doubles the concentration."
],
"a + b — коэффициенты газов-реагентов": [
"a + b — gaz-reagentlar koeffitsiyentlari",
"a + b are the coefficients of the gaseous reagents"
],
"Правило для давления.": [
"Bosim uchun qoida.",
"The rule for pressure."
],
"при T = const": [
"T = const da",
"at T = const"
],
"Уменьшение объёма равносильно росту давления.": [
"Hajmning kamayishi bosim ortishiga teng kuchli.",
"Decreasing the volume is equivalent to raising the pressure."
],
"p(A) 60 кПа": [
"p(A) 60 kPa",
"p(A) 60 kPa"
],
"p(B) 40 кПа": [
"p(B) 40 kPa",
"p(B) 40 kPa"
],
"Скорость зависит от парциальных давлений.": [
"Tezlik parsial bosimlarga bogʻliq.",
"The rate depends on partial pressures."
],
"V, реагенты": [
"V, reagentlar",
"V, reagents"
],
"+ Ar: c реагентов та же": [
"+ Ar: reagentlar c si oʻsha",
"+ Ar: c of reagents unchanged"
],
"Инертный газ при постоянном объёме.": [
"Doimiy hajmda inert gaz.",
"An inert gas at constant volume."
],
"газ: сжимается": [
"gaz: siqiladi",
"gas: compressible"
],
"жидкость: нет": [
"suyuqlik: yoʻq",
"liquid: no"
],
"твёрдое: нет": [
"qattiq: yoʻq",
"solid: no"
],
"Давление меняет концентрацию только газов.": [
"Bosim faqat gazlar konsentratsiyasini oʻzgartiradi.",
"Pressure changes the concentration of gases only."
],
"2³ и 2⁴": [
"2³ va 2⁴",
"2³ and 2⁴"
],
"Считаем по сумме коэффициентов газов.": [
"Gazlar koeffitsiyentlari yigʻindisi boʻyicha hisoblaymiz.",
"Calculate from the sum of the gas coefficients."
],
"учитывается только O₂": [
"faqat O₂ hisobga olinadi",
"only O₂ is counted"
],
"Твёрдый реагент не учитывают.": [
"Qattiq reagent hisobga olinmaydi.",
"A solid reagent is not counted."
],
"Расширение газа замедляет реакцию.": [
"Gazning kengayishi reaksiyani sekinlashtiradi.",
"Expansion of the gas slows the reaction."
],
"Ar при V = const": [
"V = const da Ar",
"Ar at V = const"
],
"Ar при p = const": [
"p = const da Ar",
"Ar at p = const"
],
"c(реаг.) та же": [
"c(reag.) oʻsha",
"c(reag.) unchanged"
],
"v та же": [
"v oʻsha",
"v unchanged"
],
"V ↑, c(реаг.) ↓": [
"V ↑, c(reag.) ↓",
"V ↑, c(reag.) ↓"
],
"Добавление инертного газа.": [
"Inert gaz qoʻshish.",
"Adding an inert gas."
],
"прямая": [
"toʻgʻri",
"forward"
],
"обратная": [
"teskari",
"reverse"
],
"Давление по-разному ускоряет прямую и обратную реакции.": [
"Bosim toʻgʻri va teskari reaksiyalarni turlicha tezlashtiradi.",
"Pressure speeds up the forward and reverse reactions differently."
],
"20–30 МПа": [
"20–30 MPa",
"20–30 MPa"
],
"высокое p:": [
"yuqori p:",
"high p:"
],
"быстрее и": [
"tezroq va",
"faster and"
],
"больше NH₃": [
"NH₃ koʻproq",
"more NH₃"
],
"Синтез аммиака под давлением.": [
"Bosim ostida ammiak sintezi.",
"Ammonia synthesis under pressure."
],
"газов 2": [
"gazlar 2",
"2 gas molecules"
],
"Две молекулы газа: 3².": [
"Ikki gaz molekulasi: 3².",
"Two gas molecules: 3²."
],
"газов 3": [
"gazlar 3",
"3 gas molecules"
],
"Расширение в 2 раза: 2³.": [
"2 marta kengayish: 2³.",
"Expansion by a factor of 2: 2³."
],
"Fe₃O₄(тв) + 4H₂": [
"Fe₃O₄(q) + 4H₂",
"Fe₃O₄(s) + 4H₂"
],
"газов 4": [
"gazlar 4",
"4 gas molecules"
],
"Только водород: 2⁴.": [
"Faqat vodorod: 2⁴.",
"Hydrogen only: 2⁴."
],
"ускоряет температура, а не давление": [
"bosim emas, harorat tezlashtiradi",
"it is temperature, not pressure, that speeds things up"
],
"Скороварка.": [
"Bosimli qozon.",
"A pressure cooker."
],
"самовоспламенение": [
"oʻz-oʻzidan alangalanish",
"self-ignition"
],
"Сжатие воздуха в дизеле.": [
"Dizelda havoning siqilishi.",
"Air compression in a diesel engine."
],
"5–6 ГПа, 1500 °C": [
"5–6 GPa, 1500 °C",
"5–6 GPa, 1500 °C"
],
"Синтез алмазов.": [
"Olmos sintezi.",
"Diamond synthesis."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
