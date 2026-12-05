/* Переводы (fig59): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"разные вещества — одна простейшая формула": [
"turli moddalar — bitta eng oddiy formula",
"different substances — one simplest formula"
],
"Истинная формула из простейшей.": [
"Eng oddiy formuladan haqiqiy formula.",
"The true formula from the simplest one."
],
"Соотношение атомов по массовым долям.": [
"Massa ulushlari boʻyicha atomlar nisbati.",
"Ratio of atoms from mass fractions."
],
"M = 2·D(H₂) = 29·D(возд.)": [
"M = 2·D(H₂) = 29·D(havo)",
"M = 2·D(H₂) = 29·D(air)"
],
"1,12 л → 2,2 г: M = 44": [
"1,12 l → 2,2 g: M = 44",
"1.12 L → 2.2 g: M = 44"
],
"Молярная масса газа.": [
"Gazning molyar massasi.",
"Molar mass of a gas."
],
"По массовым долям и плотности.": [
"Massa ulushlari va zichlik boʻyicha.",
"From mass fractions and density."
],
"2,3 г": [
"2,3 g",
"2.3 g"
],
"CO₂ 4,4 г → C 1,2 г": [
"CO₂ 4,4 g → C 1,2 g",
"CO₂ 4.4 g → C 1.2 g"
],
"H₂O 2,7 г → H 0,3 г": [
"H₂O 2,7 g → H 0,3 g",
"H₂O 2.7 g → H 0.3 g"
],
"O = 2,3 − 1,5 = 0,8 г": [
"O = 2,3 − 1,5 = 0,8 g",
"O = 2.3 − 1.5 = 0.8 g"
],
"По продуктам сгорания.": [
"Yonish mahsulotlari boʻyicha.",
"From combustion products."
],
"C 2,4 г": [
"C 2,4 g",
"C 2.4 g"
],
"H 0,6 г": [
"H 0,6 g",
"H 0.6 g"
],
"2,4 + 0,6 = 3 г — кислорода нет": [
"2,4 + 0,6 = 3 g — kislorod yoʻq",
"2.4 + 0.6 = 3 g — no oxygen"
],
"Проверка на кислород.": [
"Kislorodga tekshirish.",
"Checking for oxygen."
],
"Br₂ 0,01 моль": [
"Br₂ 0,01 mol",
"Br₂ 0.01 mol"
],
"алкен 0,01": [
"alken 0,01",
"alkene 0.01"
],
"По общей формуле класса.": [
"Sinfning umumiy formulasi boʻyicha.",
"From the general formula of the class."
],
"Формулы оксидов по доле металла.": [
"Metall ulushi boʻyicha oksidlar formulalari.",
"Formulas of oxides from the metal fraction."
],
"Формула амина.": [
"Amin formulasi.",
"Formula of an amine."
],
"Бензол.": [
"Benzol.",
"Benzene."
],
"образец": [
"namuna",
"sample"
],
"сжигание": [
"yoqish",
"combustion"
],
"Элементный анализ.": [
"Element tahlili.",
"Elemental analysis."
],
"обе — C₂H₆O": [
"ikkalasi — C₂H₆O",
"both are C₂H₆O"
],
"Изомеры с одной формулой.": [
"Bir formulali izomerlar.",
"Isomers with one formula."
],
"масс-": [
"mass-",
"mass"
],
"спектрометр": [
"spektrometr",
"spectrometer"
],
"Точная масса молекул.": [
"Molekulalarning aniq massasi.",
"The exact mass of molecules."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
