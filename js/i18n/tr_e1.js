/* Переводы (e1): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Определите число протонов, нейтронов и электронов в атоме ³⁵₁₇Cl.": [
"³⁵₁₇Cl atomidagi protonlar, neytronlar va elektronlar sonini aniqlang.",
"Determine the number of protons, neutrons and electrons in the atom ³⁵₁₇Cl."
],
"число протонов равно порядковому номеру": [
"protonlar soni tartib raqamiga teng",
"the number of protons equals the atomic number"
],
"атом нейтрален, электронов столько же": [
"atom neytral, elektronlar ham shuncha",
"the atom is neutral, so it has as many electrons"
],
"нейтроны находим из массового числа": [
"neytronlarni massa sonidan topamiz",
"find the neutrons from the mass number"
],
"Молярная масса серной кислоты": [
"Sulfat kislotaning molyar massasi",
"Molar mass of sulfuric acid"
],
"Найдите M<sub>r</sub> и молярную массу H₂SO₄.": [
"H₂SO₄ ning M<sub>r</sub> va molyar massasini toping.",
"Find M<sub>r</sub> and the molar mass of H₂SO₄."
],
"складываем атомные массы с учётом индексов": [
"indekslarni hisobga olib atom massalarini qoʻshamiz",
"add up the atomic masses taking the subscripts into account"
],
"считаем": [
"hisoblaymiz",
"calculate"
],
"молярная масса численно равна M<sub>r</sub>": [
"molyar massa son jihatdan M<sub>r</sub> ga teng",
"the molar mass is numerically equal to M<sub>r</sub>"
],
"M = 98 г/моль": [
"M = 98 g/mol",
"M = 98 g/mol"
],
"M<sub>r</sub> = 98; M = 98 г/моль": [
"M<sub>r</sub> = 98; M = 98 g/mol",
"M<sub>r</sub> = 98; M = 98 g/mol"
],
"Сколько молекул в 49 г серной кислоты": [
"49 g sulfat kislotada nechta molekula bor",
"How many molecules are in 49 g of sulfuric acid"
],
"Сколько молекул H₂SO₄ и атомов водорода содержится в 49 г кислоты?": [
"49 g kislotada nechta H₂SO₄ molekulasi va vodorod atomi bor?",
"How many H₂SO₄ molecules and hydrogen atoms are contained in 49 g of the acid?"
],
"m = 49 г": [
"m = 49 g",
"m = 49 g"
],
"N<sub>A</sub> = 6,02·10²³ моль⁻¹": [
"N<sub>A</sub> = 6,02·10²³ mol⁻¹",
"N<sub>A</sub> = 6.02·10²³ mol⁻¹"
],
"n = {m|M} = {49|98} = 0,5 моль": [
"n = {m|M} = {49|98} = 0,5 mol",
"n = {m|M} = {49|98} = 0.5 mol"
],
"в молекуле 2 атома H": [
"molekulada 2 ta H atomi",
"there are 2 H atoms in a molecule"
],
"3,01·10²³ молекул; 6,02·10²³ атомов H": [
"3,01·10²³ molekula; 6,02·10²³ H atomi",
"3.01·10²³ molecules; 6.02·10²³ H atoms"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
