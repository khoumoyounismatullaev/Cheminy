/* Переводы (e22): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Массовая доля азота в NH₄NO₃": [
"NH₄NO₃ dagi azotning massa ulushi",
"Mass fraction of nitrogen in NH₄NO₃"
],
"Найдите массовую долю азота в нитрате аммония.": [
"Ammoniy nitratdagi azotning massa ulushini toping.",
"Find the mass fraction of nitrogen in ammonium nitrate."
],
"M = 80 г/моль": [
"M = 80 g/mol",
"M = 80 g/mol"
],
"атомов азота в формуле": [
"formuladagi azot atomlari",
"nitrogen atoms in the formula"
],
"для сравнения карбамид": [
"taqqoslash uchun karbamid",
"carbamide for comparison"
],
"Формула оксида азота": [
"Azot oksidining formulasi",
"Formula of a nitrogen oxide"
],
"Массы азота и кислорода в оксиде относятся как 7 : 20. Найдите формулу.": [
"Oksiddagi azot va kislorod massalari 7 : 20 nisbatda. Formulani toping.",
"The masses of nitrogen and oxygen in an oxide are in the ratio 7 : 20. Find the formula."
],
"делим массы на атомные массы": [
"massalarni atom massalariga boʻlamiz",
"divide the masses by the atomic masses"
],
"к целым (×4)": [
"butun sonlarga (×4)",
"to whole numbers (×4)"
],
"Углеводород: 85,7% C, D(H₂) = 21": [
"Uglevodorod: 85,7% C, D(H₂) = 21",
"A hydrocarbon: 85.7% C, D(H₂) = 21"
],
"Выведите формулу углеводорода с 85,7% углерода и плотностью по водороду 21.": [
"85,7% uglerodli va vodorodga nisbatan zichligi 21 boʻlgan uglevodorod formulasini chiqaring.",
"Derive the formula of a hydrocarbon containing 85.7% carbon with a density of 21 relative to hydrogen."
],
"соотношение атомов": [
"atomlar nisbati",
"ratio of atoms"
],
"истинная молярная масса": [
"haqiqiy molyar massa",
"true molar mass"
],
"множитель": [
"koʻpaytuvchi",
"multiplier"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
