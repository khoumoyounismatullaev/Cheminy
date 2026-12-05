/* Переводы (fig54): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Массовая доля элемента в соединении.": [
"Birikmadagi element massa ulushi.",
"Mass fraction of an element in a compound."
],
"Доли компонентов смеси в сумме дают единицу.": [
"Aralashma komponentlari ulushlari yigʻindisi birga teng.",
"The fractions of the components of a mixture add up to one."
],
"KCl 14,9 г": [
"KCl 14,9 g",
"KCl 14.9 g"
],
"MgCl₂ 28,5 г": [
"MgCl₂ 28,5 g",
"MgCl₂ 28.5 g"
],
"Cl: 28,4 г из 43,4 г → 65,4%": [
"Cl: 43,4 g dan 28,4 g → 65,4%",
"Cl: 28.4 g out of 43.4 g → 65.4%"
],
"Массовая доля элемента в смеси.": [
"Aralashmadagi element massa ulushi.",
"Mass fraction of an element in a mixture."
],
"руда": [
"ruda",
"ore"
],
"Доля элемента в руде.": [
"Rudadagi element ulushi.",
"Fraction of an element in an ore."
],
"Ca в алебастре": [
"alebastrdagi Ca",
"Ca in plaster of Paris"
],
"P в H₃PO₃": [
"H₃PO₃ dagi P",
"P in H₃PO₃"
],
"Доли элементов по формуле.": [
"Formula boʻyicha elementlar ulushlari.",
"Fractions of elements from the formula."
],
"Формула кислоты по доле водорода.": [
"Vodorod ulushi boʻyicha kislota formulasi.",
"Formula of an acid from its hydrogen content."
],
"O₃ 0,25 моль": [
"O₃ 0,25 mol",
"O₃ 0.25 mol"
],
"O₂ 0,75 моль": [
"O₂ 0,75 mol",
"O₂ 0.75 mol"
],
"O₂ 67% по массе": [
"O₂ massa boʻyicha 67%",
"O₂ 67% by mass"
],
"Мольные и массовые доли в смеси O₃ и O₂.": [
"O₃ va O₂ aralashmasidagi mol va massa ulushlari.",
"Mole and mass fractions in a mixture of O₃ and O₂."
],
"H₂ 88,3% по объёму": [
"H₂ hajm boʻyicha 88,3%",
"H₂ 88.3% by volume"
],
"N₂ 65% по массе": [
"N₂ massa boʻyicha 65%",
"N₂ 65% by mass"
],
"Объёмные доли и массовые доли — не одно и то же.": [
"Hajmiy ulushlar va massa ulushlari — bir narsa emas.",
"Volume fractions and mass fractions are not the same thing."
],
"10,8 г соды": [
"10,8 g soda",
"10.8 g of soda"
],
"2,24 л CO₂": [
"2,24 l CO₂",
"2.24 L CO₂"
],
"Na₂CO₃ 10,6 г": [
"Na₂CO₃ 10,6 g",
"Na₂CO₃ 10.6 g"
],
"примесь 1,85%": [
"aralashma 1,85%",
"impurity 1.85%"
],
"Доля примеси по объёму газа.": [
"Gaz hajmi boʻyicha aralashma ulushi.",
"Fraction of impurity from the volume of gas."
],
"112,8 г Cu(NO₃)₂": [
"112,8 g Cu(NO₃)₂",
"112.8 g Cu(NO₃)₂"
],
"−32,4 г газов": [
"−32,4 g gazlar",
"−32.4 g of gases"
],
"0,3 моль разложилось": [
"0,3 mol parchalandi",
"0.3 mol decomposed"
],
"Доля меди после частичного разложения.": [
"Qisman parchalangandan keyin mis ulushi.",
"Fraction of copper after partial decomposition."
],
"Азот в смеси удобрений.": [
"Oʻgʻitlar aralashmasidagi azot.",
"Nitrogen in a fertiliser mixture."
],
"500 г воды": [
"500 g suv",
"500 g of water"
],
"0,1 г = 0,005 моль": [
"0,1 g = 0,005 mol",
"0.1 g = 0.005 mol"
],
"Тяжёлая вода в природной воде.": [
"Tabiiy suvdagi ogʻir suv.",
"Heavy water in natural water."
],
"CO₂ 0,6 по молям": [
"CO₂ mol boʻyicha 0,6",
"CO₂ 0.6 by moles"
],
"CO₂ 0,7 по массе": [
"CO₂ massa boʻyicha 0,7",
"CO₂ 0.7 by mass"
],
"Смесь оксидов углерода.": [
"Uglerod oksidlari aralashmasi.",
"A mixture of carbon oxides."
],
"Содержание азота в удобрениях.": [
"Oʻgʻitlardagi azot miqdori.",
"Nitrogen content of fertilisers."
],
"Содержание железа в рудных минералах.": [
"Ruda minerallaridagi temir miqdori.",
"Iron content of ore minerals."
],
"проба 585": [
"585 proba",
"fineness 585"
],
"Проба золота — массовая доля в промилле.": [
"Oltin probasi — promilledagi massa ulushi.",
"Gold fineness is the mass fraction in parts per thousand."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
