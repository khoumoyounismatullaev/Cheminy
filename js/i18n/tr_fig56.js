/* Переводы (fig56): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"8 пар, остаток: 2 Fe": [
"8 juft, qoldiq: 2 Fe",
"8 pairs, remainder: 2 Fe"
],
"Недостаток расходуется полностью, избыток остаётся.": [
"Kam modda toʻliq sarflanadi, ortiqchasi qoladi.",
"The limiting reagent is used up completely; the excess remains."
],
"n / коэфф.": [
"n / koeff.",
"n / coeff."
],
"красный —": [
"qizil —",
"red —"
],
"Сравнение n / коэффициент.": [
"n / koeffitsiyentni solishtirish.",
"Comparing n / coefficient."
],
"Fe 0,25 моль": [
"Fe 0,25 mol",
"Fe 0.25 mol"
],
"S 0,2 моль": [
"S 0,2 mol",
"S 0.2 mol"
],
"FeS 0,2 моль": [
"FeS 0,2 mol",
"FeS 0.2 mol"
],
"Fe ост. 2,8 г": [
"Fe qoldiq 2,8 g",
"Fe left 2.8 g"
],
"Остаток избытка.": [
"Ortiqcha qoldigʻi.",
"The remaining excess."
],
"Состав соли зависит от соотношения.": [
"Tuz tarkibi nisbatga bogʻliq.",
"The composition of the salt depends on the ratio."
],
"n реагентов": [
"reagentlar n i",
"n of reagents"
],
"по недостатку": [
"kam modda boʻyicha",
"from the limiting reagent"
],
"Алгоритм решения.": [
"Yechish algoritmi.",
"Solution algorithm."
],
"Железо в недостатке: Cu 5,49 г.": [
"Temir kam: Cu 5,49 g.",
"Iron is limiting: Cu 5.49 g."
],
"Кислота в недостатке: соли 13,2 г.": [
"Kislota kam: tuz 13,2 g.",
"The acid is limiting: salt 13.2 g."
],
"Водород в недостатке, кислород в избытке.": [
"Vodorod kam, kislorod ortiqcha.",
"Hydrogen is limiting, oxygen is in excess."
],
"Смесь солей при промежуточном соотношении.": [
"Oraliq nisbatda tuzlar aralashmasi.",
"A mixture of salts at an intermediate ratio."
],
"Осадок CaCO₃ — по CaCl₂: 20 г.": [
"CaCO₃ choʻkmasi — CaCl₂ boʻyicha: 20 g.",
"CaCO₃ precipitate from CaCl₂: 20 g."
],
"Сероводород в недостатке: S 14,4 г.": [
"Vodorod sulfid kam: S 14,4 g.",
"Hydrogen sulfide is limiting: S 14.4 g."
],
"Железо и сера: остаётся 0,01 г S.": [
"Temir va oltingugurt: 0,01 g S qoladi.",
"Iron and sulfur: 0.01 g of S remains."
],
"Алюмотермия: остаётся 2,7 г Al.": [
"Alyumotermiya: 2,7 g Al qoladi.",
"Aluminothermy: 2.7 g of Al remains."
],
"H₂ 11,2 мл": [
"H₂ 11,2 ml",
"H₂ 11.2 mL"
],
"O₂ 8,8 мл": [
"O₂ 8,8 ml",
"O₂ 8.8 mL"
],
"осталось 3,2 мл O₂": [
"3,2 ml O₂ qoldi",
"3.2 mL of O₂ remained"
],
"Исходная смесь газов.": [
"Dastlabki gazlar aralashmasi.",
"The initial gas mixture."
],
"+ избыток воздуха": [
"+ ortiqcha havo",
"+ excess air"
],
"SO₃ полностью": [
"SO₃ toʻliq",
"SO₃ completely"
],
"Дешёвый реагент — в избытке.": [
"Arzon reagent — ortiqcha.",
"The cheap reagent is in excess."
],
"Я": [
"T",
"E"
],
"3 пар, остаток: 1 М": [
"3 juft, qoldiq: 1 U",
"3 pairs, remainder: 1 F"
],
"Рецепт: Я — яйца, М — порции муки.": [
"Retsept: T — tuxumlar, U — un porsiyalari.",
"Recipe: E — eggs, F — portions of flour."
],
"бензин 1 кг": [
"benzin 1 kg",
"petrol 1 kg"
],
"воздух 14,7 кг": [
"havo 14,7 kg",
"air 14.7 kg"
],
"Соотношение топлива и воздуха.": [
"Yoqilgʻi va havo nisbati.",
"The fuel-to-air ratio."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
