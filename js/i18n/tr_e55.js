/* Переводы (e55): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Плотность смеси по воздуху": [
"Aralashmaning havoga nisbatan zichligi",
"Density of a mixture relative to air"
],
"Смесь: 10% H₂, 55% N₂, 35% Ar по объёму. Найдите D по воздуху.": [
"Aralashma: hajm boʻyicha 10% H₂, 55% N₂, 35% Ar. Havoga nisbatan D ni toping.",
"A mixture of 10% H₂, 55% N₂ and 35% Ar by volume. Find D relative to air."
],
"D(возд.)": [
"D(havo)",
"D(air)"
],
"средняя молярная масса": [
"oʻrtacha molyar massa",
"average molar mass"
],
"Масса смеси газов": [
"Gazlar aralashmasi massasi",
"Mass of a gas mixture"
],
"22,4 м³ смеси (н. у.): 40% N₂, 30% O₂, 30% He. Найдите массу.": [
"22,4 m³ aralashma (n. sh.): 40% N₂, 30% O₂, 30% He. Massani toping.",
"22.4 m³ of a mixture (STP): 40% N₂, 30% O₂, 30% He. Find the mass."
],
"V = 22,4 м³": [
"V = 22,4 m³",
"V = 22.4 m³"
],
"n = {22 400|22,4} = 1000 моль": [
"n = {22 400|22,4} = 1000 mol",
"n = {22,400|22.4} = 1000 mol"
],
"0,4 · 28 + 0,3 · 32 + 0,3 · 4 = 22 г/моль": [
"0,4 · 28 + 0,3 · 32 + 0,3 · 4 = 22 g/mol",
"0.4 · 28 + 0.3 · 32 + 0.3 · 4 = 22 g/mol"
],
"1000 · 22 = 22 000 г": [
"1000 · 22 = 22 000 g",
"1000 · 22 = 22,000 g"
],
"22 кг": [
"22 kg",
"22 kg"
],
"Состав по отношению C : O": [
"C : O nisbati boʻyicha tarkib",
"Composition from the C : O ratio"
],
"В смеси CO и CO₂ m(C) : m(O) = 1 : 2. Найдите объёмные доли.": [
"CO va CO₂ aralashmasida m(C) : m(O) = 1 : 2. Hajmiy ulushlarni toping.",
"In a mixture of CO and CO₂, m(C) : m(O) = 1 : 2. Find the volume fractions."
],
"берём 12 г C и 24 г O": [
"12 g C va 24 g O olamiz",
"take 12 g of C and 24 g of O"
],
"n(C) = 1; n(O) = 1,5 моль": [
"n(C) = 1; n(O) = 1,5 mol",
"n(C) = 1; n(O) = 1.5 mol"
],
"система": [
"sistema",
"system"
],
"по 50%": [
"50% dan",
"50% each"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
