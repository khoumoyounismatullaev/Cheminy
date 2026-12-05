/* Переводы (fig55): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"15 : 9 молекул": [
"15 : 9 molekula",
"15 : 9 molecules"
],
"объём ~ число молекул": [
"hajm ~ molekulalar soni",
"volume ~ number of molecules"
],
"Объёмная доля газа равна мольной доле.": [
"Gazning hajmiy ulushi mol ulushiga teng.",
"The volume fraction of a gas equals its mole fraction."
],
"M(ср.) = 0,78·28 + 0,21·32 + 0,01·40 ≈ 29": [
"M(oʻrt.) = 0,78·28 + 0,21·32 + 0,01·40 ≈ 29",
"M(avg) = 0.78·28 + 0.21·32 + 0.01·40 ≈ 29"
],
"M(ср.) = 20": [
"M(oʻrt.) = 20",
"M(avg) = 20"
],
"D(возд.) = 20 / 29": [
"D(havo) = 20 / 29",
"D(air) = 20 / 29"
],
"Относительная плотность смеси.": [
"Aralashmaning nisbiy zichligi.",
"Relative density of a mixture."
],
"Ar 50% по объёму": [
"Ar hajm boʻyicha 50%",
"Ar 50% by volume"
],
"Ar 90,9% по массе": [
"Ar massa boʻyicha 90,9%",
"Ar 90.9% by mass"
],
"Равные объёмы — не равные массы.": [
"Teng hajmlar — teng massalar emas.",
"Equal volumes do not mean equal masses."
],
"Состав смесей по плотности.": [
"Zichlik boʻyicha aralashmalar tarkibi.",
"Composition of mixtures from density."
],
"Молярная масса неизвестного газа.": [
"Nomaʼlum gazning molyar massasi.",
"Molar mass of an unknown gas."
],
"1550 мл CO₂ + N₂": [
"1550 ml CO₂ + N₂",
"1550 mL CO₂ + N₂"
],
"осталось N₂ 430 мл": [
"N₂ 430 ml qoldi",
"430 mL of N₂ remained"
],
"Состав смеси по поглощению CO₂.": [
"CO₂ yutilishi boʻyicha aralashma tarkibi.",
"Composition of a mixture from the absorption of CO₂."
],
"20 мл CH₄ + C₂H₂": [
"20 ml CH₄ + C₂H₂",
"20 mL CH₄ + C₂H₂"
],
"x = 8 мл": [
"x = 8 ml",
"x = 8 mL"
],
"Состав по объёму CO₂ после горения.": [
"Yonishdan keyingi CO₂ hajmi boʻyicha tarkib.",
"Composition from the volume of CO₂ after combustion."
],
"уменьшение": [
"hajmning",
"decrease"
],
"объёма": [
"kamayishi",
"in volume"
],
"Сокращение объёма в реакциях газов.": [
"Gazlar reaksiyalarida hajmning qisqarishi.",
"Volume contraction in gas reactions."
],
"Отношение числа атомов в смеси CO и CO₂.": [
"CO va CO₂ aralashmasidagi atomlar soni nisbati.",
"Ratio of the numbers of atoms in a mixture of CO and CO₂."
],
"M = 29,6; D(возд.) = 1,02": [
"M = 29,6; D(havo) = 1,02",
"M = 29.6; D(air) = 1.02"
],
"Плотность смеси по воздуху.": [
"Aralashmaning havoga nisbatan zichligi.",
"Density of a mixture relative to air."
],
"1000 моль · 22 г/моль = 22 кг": [
"1000 mol · 22 g/mol = 22 kg",
"1000 mol · 22 g/mol = 22 kg"
],
"Масса 22,4 м³ смеси.": [
"22,4 m³ aralashma massasi.",
"Mass of 22.4 m³ of a mixture."
],
"Состав смеси по массовому отношению элементов.": [
"Elementlarning massa nisbati boʻyicha aralashma tarkibi.",
"Composition of a mixture from the mass ratio of elements."
],
"вдох: O₂": [
"nafas olish: O₂",
"inhaled: O₂"
],
"выдох: O₂": [
"nafas chiqarish: O₂",
"exhaled: O₂"
],
"выдох: CO₂": [
"nafas chiqarish: CO₂",
"exhaled: CO₂"
],
"Вдыхаемый и выдыхаемый воздух.": [
"Nafas olinadigan va chiqariladigan havo.",
"Inhaled and exhaled air."
],
"гелиокс — без азотного наркоза": [
"geliyoks — azot narkozisiz",
"heliox — no nitrogen narcosis"
],
"Дыхательная смесь для глубины.": [
"Chuqurlik uchun nafas aralashmasi.",
"A breathing mixture for deep diving."
],
"природный газ: M ≈ 17–18, легче воздуха": [
"tabiiy gaz: M ≈ 17–18, havodan yengil",
"natural gas: M ≈ 17–18, lighter than air"
],
"Состав природного газа.": [
"Tabiiy gaz tarkibi.",
"Composition of natural gas."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
