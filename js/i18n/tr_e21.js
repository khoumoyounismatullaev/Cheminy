/* Переводы (e21): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Масса и число молекул в 5,6 л аммиака": [
"5,6 l ammiakning massasi va molekulalar soni",
"Mass and number of molecules in 5.6 L of ammonia"
],
"Найдите массу, число молекул и атомов в 5,6 л NH₃ (н. у.).": [
"5,6 l NH₃ (n. sh.) ning massasi, molekulalar va atomlar sonini toping.",
"Find the mass and the numbers of molecules and atoms in 5.6 L of NH₃ (STP)."
],
"V = 5,6 л": [
"V = 5,6 l",
"V = 5.6 L"
],
"M(NH₃) = 17 г/моль": [
"M(NH₃) = 17 g/mol",
"M(NH₃) = 17 g/mol"
],
"m, N, N(атомов)": [
"m, N, N(atomlar)",
"m, N, N(atoms)"
],
"количество газа": [
"gaz miqdori",
"amount of gas"
],
"n = {V|22,4} = {5,6|22,4} = 0,25 моль": [
"n = {V|22,4} = {5,6|22,4} = 0,25 mol",
"n = {V|22.4} = {5.6|22.4} = 0.25 mol"
],
"m = 0,25 · 17 = 4,25 г": [
"m = 0,25 · 17 = 4,25 g",
"m = 0.25 · 17 = 4.25 g"
],
"в NH₃ 4 атома": [
"NH₃ da 4 ta atom",
"NH₃ has 4 atoms"
],
"4,25 г; 1,505·10²³ молекул; 6,02·10²³ атомов": [
"4,25 g; 1,505·10²³ molekula; 6,02·10²³ atom",
"4.25 g; 1.505·10²³ molecules; 6.02·10²³ atoms"
],
"Газ с плотностью по водороду 32": [
"Vodorodga nisbatan zichligi 32 boʻlgan gaz",
"A gas with a density of 32 relative to hydrogen"
],
"Плотность газа по водороду 32. Найдите M, газ и плотность по воздуху.": [
"Gazning vodorodga nisbatan zichligi 32. M ni, gazni va havoga nisbatan zichlikni toping.",
"The density of a gas relative to hydrogen is 32. Find M, the gas and the density relative to air."
],
"M, D(возд.)": [
"M, D(havo)",
"M, D(air)"
],
"M = 2 · D(H₂) = 2 · 32 = 64 г/моль": [
"M = 2 · D(H₂) = 2 · 32 = 64 g/mol",
"M = 2 · D(H₂) = 2 · 32 = 64 g/mol"
],
"газ с M = 64": [
"M = 64 boʻlgan gaz",
"a gas with M = 64"
],
"по воздуху": [
"havoga nisbatan",
"relative to air"
],
"M = 64 г/моль (SO₂); D(возд.) ≈ 2,2": [
"M = 64 g/mol (SO₂); D(havo) ≈ 2,2",
"M = 64 g/mol (SO₂); D(air) ≈ 2.2"
],
"Объём кислорода с 12,04·10²³ атомами": [
"12,04·10²³ atomli kislorod hajmi",
"Volume of oxygen containing 12.04·10²³ atoms"
],
"Какой объём (н. у.) займёт кислород O₂, содержащий 12,04·10²³ атомов? А озон?": [
"12,04·10²³ atom tutgan O₂ kislorod qancha hajmni (n. sh.) egallaydi? Ozon-chi?",
"What volume (STP) is occupied by O₂ containing 12.04·10²³ atoms? And by ozone?"
],
"моль атомов": [
"atomlar moli",
"moles of atoms"
],
"n(O) = {12,04·10²³|6,02·10²³} = 2 моль": [
"n(O) = {12,04·10²³|6,02·10²³} = 2 mol",
"n(O) = {12.04·10²³|6.02·10²³} = 2 mol"
],
"молекул O₂ вдвое меньше": [
"O₂ molekulalari ikki marta kam",
"there are half as many O₂ molecules"
],
"n(O₂) = 1 моль → V = 22,4 л": [
"n(O₂) = 1 mol → V = 22,4 l",
"n(O₂) = 1 mol → V = 22.4 L"
],
"для O₃": [
"O₃ uchun",
"for O₃"
],
"n = {2|3} моль → V = {2|3} · 22,4 ≈ 14,9 л": [
"n = {2|3} mol → V = {2|3} · 22,4 ≈ 14,9 l",
"n = {2|3} mol → V = {2|3} · 22.4 ≈ 14.9 L"
],
"22,4 л O₂ (или ≈ 14,9 л O₃)": [
"22,4 l O₂ (yoki ≈ 14,9 l O₃)",
"22.4 L of O₂ (or ≈ 14.9 L of O₃)"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
