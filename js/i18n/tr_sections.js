/* Переводы (sections): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Общая химия": [
"Umumiy kimyo",
"General chemistry"
],
"Атомно-молекулярное строение, моль, растворы, кинетика.": [
"Atom-molekulyar tuzilish, mol, eritmalar, kinetika.",
"Atomic and molecular structure, the mole, solutions, kinetics."
],
"Органическая химия": [
"Organik kimyo",
"Organic chemistry"
],
"Углеводороды, кислородсодержащие и азотсодержащие вещества, белки, углеводы.": [
"Uglevodorodlar, kislorodli va azotli moddalar, oqsillar, uglevodlar.",
"Hydrocarbons, oxygen- and nitrogen-containing compounds, proteins, carbohydrates."
],
"Неорганическая химия": [
"Anorganik kimyo",
"Inorganic chemistry"
],
"Периодическая таблица, водород, металлы и неметаллы, оксиды.": [
"Davriy jadval, vodorod, metallar va metallmaslar, oksidlar.",
"The periodic table, hydrogen, metals and non-metals, oxides."
],
"Что здесь появится?": [
"Bu yerda nima paydo boʻladi?",
"What will appear here?"
],
"Педагогическая химия": [
"Pedagogik kimyo",
"Pedagogical chemistry"
],
"Научные статьи, обсуждения и задачи повышенного уровня.": [
"Ilmiy maqolalar, muhokamalar va yuqori darajadagi masalalar.",
"Scientific articles, discussions and advanced problems."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
