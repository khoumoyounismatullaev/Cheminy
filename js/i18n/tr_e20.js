/* Переводы (e20): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Сколько молекул в 9,8 г серной кислоты": [
"9,8 g sulfat kislotada nechta molekula bor",
"How many molecules are in 9.8 g of sulfuric acid"
],
"Сколько молекул H₂SO₄ и атомов кислорода в 9,8 г кислоты?": [
"9,8 g kislotada nechta H₂SO₄ molekulasi va kislorod atomi bor?",
"How many H₂SO₄ molecules and oxygen atoms are in 9.8 g of the acid?"
],
"m = 9,8 г": [
"m = 9,8 g",
"m = 9.8 g"
],
"M(H₂SO₄) = 98 г/моль": [
"M(H₂SO₄) = 98 g/mol",
"M(H₂SO₄) = 98 g/mol"
],
"n = {m|M} = {9,8|98} = 0,1 моль": [
"n = {m|M} = {9,8|98} = 0,1 mol",
"n = {m|M} = {9.8|98} = 0.1 mol"
],
"в молекуле 4 атома O": [
"molekulada 4 ta O atomi",
"there are 4 O atoms in a molecule"
],
"6,02·10²² молекул; 2,408·10²³ атомов O": [
"6,02·10²² molekula; 2,408·10²³ O atomi",
"6.02·10²² molecules; 2.408·10²³ O atoms"
],
"Масса 3,01·10²³ молекул углекислого газа": [
"3,01·10²³ ta karbonat angidrid molekulasining massasi",
"Mass of 3.01·10²³ molecules of carbon dioxide"
],
"Найдите массу 3,01·10²³ молекул CO₂.": [
"3,01·10²³ ta CO₂ molekulasining massasini toping.",
"Find the mass of 3.01·10²³ CO₂ molecules."
],
"M(CO₂) = 44 г/моль": [
"M(CO₂) = 44 g/mol",
"M(CO₂) = 44 g/mol"
],
"n = {N|N<sub>A</sub>} = {3,01·10²³|6,02·10²³} = 0,5 моль": [
"n = {N|N<sub>A</sub>} = {3,01·10²³|6,02·10²³} = 0,5 mol",
"n = {N|N<sub>A</sub>} = {3.01·10²³|6.02·10²³} = 0.5 mol"
],
"m = n · M = 0,5 · 44 = 22 г": [
"m = n · M = 0,5 · 44 = 22 g",
"m = n · M = 0.5 · 44 = 22 g"
],
"Найти M по массе и количеству": [
"Massa va miqdor boʻyicha M ni topish",
"Find M from mass and amount"
],
"0,25 моль вещества весят 16 г. Найдите молярную массу.": [
"0,25 mol modda 16 g keladi. Molyar massani toping.",
"0.25 mol of a substance weighs 16 g. Find the molar mass."
],
"n = 0,25 моль": [
"n = 0,25 mol",
"n = 0.25 mol"
],
"m = 16 г": [
"m = 16 g",
"m = 16 g"
],
"M = {16|0,25} = 64 г/моль": [
"M = {16|0,25} = 64 g/mol",
"M = {16|0.25} = 64 g/mol"
],
"подходящие вещества": [
"mos keladigan moddalar",
"matching substances"
],
"SO₂ (32 + 2·16 = 64) или Cu (64)": [
"SO₂ (32 + 2·16 = 64) yoki Cu (64)",
"SO₂ (32 + 2·16 = 64) or Cu (64)"
],
"64 г/моль": [
"64 g/mol",
"64 g/mol"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
