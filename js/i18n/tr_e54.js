/* Переводы (e54): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Азот в смеси удобрений": [
"Oʻgʻitlar aralashmasidagi azot",
"Nitrogen in a fertiliser mixture"
],
"Смесь: 25% (NH₄)₂CO₃ и 75% NH₄NO₃ по массе. Найдите ω(N).": [
"Aralashma: massa boʻyicha 25% (NH₄)₂CO₃ va 75% NH₄NO₃. ω(N) ni toping.",
"A mixture of 25% (NH₄)₂CO₃ and 75% NH₄NO₃ by mass. Find ω(N)."
],
"азот в карбонате аммония": [
"ammoniy karbonatdagi azot",
"nitrogen in ammonium carbonate"
],
"азот в нитрате аммония": [
"ammoniy nitratdagi azot",
"nitrogen in ammonium nitrate"
],
"в смеси": [
"aralashmada",
"in the mixture"
],
"В природной воде 0,02% D₂O по массе. Сколько молекул D₂O в 500 г воды?": [
"Tabiiy suvda massa boʻyicha 0,02% D₂O bor. 500 g suvda nechta D₂O molekulasi bor?",
"Natural water contains 0.02% D₂O by mass. How many D₂O molecules are in 500 g of water?"
],
"500 · 0,0002 = 0,1 г": [
"500 · 0,0002 = 0,1 g",
"500 · 0.0002 = 0.1 g"
],
"{0,1|20} = 0,005 моль": [
"{0,1|20} = 0,005 mol",
"{0.1|20} = 0.005 mol"
],
"3·10²¹ молекул": [
"3·10²¹ molekula",
"3·10²¹ molecules"
],
"Оксиды углерода": [
"Uglerod oksidlari",
"Carbon oxides"
],
"Смесь CO и CO₂ имеет D(CH₄) = 2,35. Найдите массовые доли.": [
"CO va CO₂ aralashmasining D(CH₄) = 2,35. Massa ulushlarini toping.",
"A mixture of CO and CO₂ has D(CH₄) = 2.35. Find the mass fractions."
],
"средняя M": [
"oʻrtacha M",
"average M"
],
"мольная доля CO": [
"CO ning mol ulushi",
"mole fraction of CO"
],
"по массе": [
"massa boʻyicha",
"by mass"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
