/* Переводы (e59): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Уксусная кислота": [
"Sirka kislota",
"Acetic acid"
],
"C 40%, H 6,7%, O 53,3%, M = 60. Найдите формулу.": [
"C 40%, H 6,7%, O 53,3%, M = 60. Formulani toping.",
"C 40%, H 6.7%, O 53.3%, M = 60. Find the formula."
],
"делим на 3,33": [
"3,33 ga boʻlamiz",
"divide by 3.33"
],
"C 92,3%, H 7,7%, D(H₂) = 39. Найдите формулу.": [
"C 92,3%, H 7,7%, D(H₂) = 39. Formulani toping.",
"C 92.3%, H 7.7%, D(H₂) = 39. Find the formula."
],
"соотношение": [
"nisbat",
"ratio"
],
"Кристаллогидрат сульфата магния": [
"Magniy sulfat kristallogidrati",
"Magnesium sulfate crystal hydrate"
],
"MgSO₄·nH₂O содержит 51,2% воды. Найдите n.": [
"MgSO₄·nH₂O da 51,2% suv bor. n ni toping.",
"MgSO₄·nH₂O contains 51.2% water. Find n."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
