/* Переводы (fig45): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"● ● — ионы": [
"● ● — ionlar",
"● ● — ions"
],
"●● — молекулы": [
"●● — molekulalar",
"●● — molecules"
],
"Степень диссоциации — доля распавшихся молекул.": [
"Dissotsilanish darajasi — parchalangan molekulalar ulushi.",
"The degree of dissociation is the fraction of molecules that have broken down."
],
"Сильные электролиты распадаются почти полностью.": [
"Kuchli elektrolitlar deyarli toʻliq parchalanadi.",
"Strong electrolytes break down almost completely."
],
"Слабые электролиты распадаются частично.": [
"Kuchsiz elektrolitlar qisman parchalanadi.",
"Weak electrolytes break down partially."
],
"больше K — сильнее кислота": [
"K katta — kislota kuchliroq",
"larger K — stronger acid"
],
"Константа диссоциации.": [
"Dissotsilanish konstantasi.",
"The dissociation constant."
],
"α по числу молекул.": [
"Molekulalar soni boʻyicha α.",
"α from the number of molecules."
],
"C = 0,01 М": [
"C = 0,01 M",
"C = 0.01 M"
],
"Концентрация ионов слабой кислоты.": [
"Kuchsiz kislota ionlari konsentratsiyasi.",
"Ion concentration of a weak acid."
],
"Закон разбавления Оствальда: α растёт при разбавлении.": [
"Ostvaldning suyultirish qonuni: suyultirishda α ortadi.",
"Ostwald's dilution law: α increases on dilution."
],
"разбавление ↑": [
"suyultirish ↑",
"dilution ↑"
],
"нагревание ↑": [
"qizdirish ↑",
"heating ↑"
],
"одноимённый ион ↓": [
"bir nomli ion ↓",
"common ion ↓"
],
"что меняет α": [
"α ni nima oʻzgartiradi",
"what changes α"
],
"Факторы, влияющие на α.": [
"α ga taʼsir qiluvchi omillar.",
"Factors affecting α."
],
"шкала lg K": [
"lg K shkalasi",
"lg K scale"
],
"Ступенчатая диссоциация H₃PO₄: каждая ступень слабее.": [
"H₃PO₄ ning bosqichli dissotsilanishi: har bir bosqich kuchsizroq.",
"Stepwise dissociation of H₃PO₄: each step is weaker."
],
"180 молекул": [
"180 molekula",
"180 molecules"
],
"171 распалось": [
"171 tasi parchalandi",
"171 dissociated"
],
"× 3 иона": [
"× 3 ion",
"× 3 ions"
],
"513 ионов": [
"513 ion",
"513 ions"
],
"Подсчёт ионов с учётом α.": [
"α ni hisobga olib ionlarni sanash.",
"Counting ions taking α into account."
],
"сильнейшая": [
"eng kuchli",
"strongest"
],
"Сила кислородных кислот хлора.": [
"Xlorning kislorodli kislotalari kuchi.",
"Strength of the chlorine oxoacids."
],
"HCOOH, 0,2 М": [
"HCOOH, 0,2 M",
"HCOOH, 0.2 M"
],
"Константа муравьиной кислоты.": [
"Chumoli kislota konstantasi.",
"Constant of formic acid."
],
"α масляной кислоты.": [
"Moy kislotaning α si.",
"α of butyric acid."
],
"1 л, 0,1 М": [
"1 l, 0,1 M",
"1 L, 0.1 M"
],
"+ 3 л воды": [
"+ 3 l suv",
"+ 3 L of water"
],
"4 л, 0,025 М": [
"4 l, 0,025 M",
"4 L, 0.025 M"
],
"Разбавление в 4 раза удваивает α.": [
"4 marta suyultirish α ni ikki baravar oshiradi.",
"Diluting 4 times doubles α."
],
"слабая, но опасная": [
"kuchsiz, lekin xavfli",
"weak but dangerous"
],
"сильная, в желудке": [
"kuchli, oshqozonda",
"strong, in the stomach"
],
"Сила кислоты ≠ опасность.": [
"Kislota kuchi ≠ xavflilik.",
"Acid strength ≠ danger."
],
"0,001 М": [
"0,001 M",
"0.001 M"
],
"0,1 М": [
"0,1 M",
"0.1 M"
],
"1 М": [
"1 M",
"1 M"
],
"кажущаяся α": [
"koʻrinma α",
"apparent α"
],
"Кажущаяся степень диссоциации сильного электролита (примерные значения).": [
"Kuchli elektrolitning koʻrinma dissotsilanish darajasi (taxminiy qiymatlar).",
"Apparent degree of dissociation of a strong electrolyte (approximate values)."
],
"уксус": [
"sirka",
"vinegar"
],
"≈ 1,5 М": [
"≈ 1,5 M",
"≈ 1.5 M"
],
"Столовый уксус.": [
"Oshxona sirkasi.",
"Table vinegar."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
