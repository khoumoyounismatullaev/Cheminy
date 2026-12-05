/* Переводы (e49): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Среда растворов солей": [
"Tuz eritmalari muhiti",
"Reaction of salt solutions"
],
"Определите среду: NH₄Cl, Na₂CO₃, NaNO₃, CH₃COONH₄.": [
"Muhitni aniqlang: NH₄Cl, Na₂CO₃, NaNO₃, CH₃COONH₄.",
"Determine the reaction: NH₄Cl, Na₂CO₃, NaNO₃, CH₃COONH₄."
],
"четыре соли": [
"toʻrtta tuz",
"four salts"
],
"среда": [
"muhit",
"reaction"
],
"слабое основание + сильная кислота": [
"kuchsiz asos + kuchli kislota",
"weak base + strong acid"
],
"NH₄Cl, гидролиз по катиону → кислая (лакмус красный)": [
"NH₄Cl, kation boʻyicha gidroliz → kislotali (lakmus qizil)",
"NH₄Cl, hydrolysis by cation → acidic (litmus red)"
],
"сильное основание + слабая кислота": [
"kuchli asos + kuchsiz kislota",
"strong base + weak acid"
],
"Na₂CO₃, по аниону → щелочная": [
"Na₂CO₃, anion boʻyicha → ishqoriy",
"Na₂CO₃, by anion → alkaline"
],
"сильное + сильная": [
"kuchli + kuchli",
"strong + strong"
],
"NaNO₃ → нейтральная": [
"NaNO₃ → neytral",
"NaNO₃ → neutral"
],
"слабое + слабая, сила близка": [
"kuchsiz + kuchsiz, kuchi yaqin",
"weak + weak, similar strength"
],
"CH₃COONH₄ → почти нейтральная": [
"CH₃COONH₄ → deyarli neytral",
"CH₃COONH₄ → almost neutral"
],
"кислая, щелочная, нейтральная, почти нейтральная": [
"kislotali, ishqoriy, neytral, deyarli neytral",
"acidic, alkaline, neutral, almost neutral"
],
"Сульфид алюминия в воде": [
"Suvdagi alyuminiy sulfid",
"Aluminium sulfide in water"
],
"Что и сколько образуется из 15 г Al₂S₃ в воде?": [
"Suvda 15 g Al₂S₃ dan nima va qancha hosil boʻladi?",
"What forms, and how much, from 15 g of Al₂S₃ in water?"
],
"m(Al₂S₃) = 15 г": [
"m(Al₂S₃) = 15 g",
"m(Al₂S₃) = 15 g"
],
"n = {15|150} = 0,1 моль": [
"n = {15|150} = 0,1 mol",
"n = {15|150} = 0.1 mol"
],
"гидроксид": [
"gidroksid",
"hydroxide"
],
"0,2 моль · 78 = 15,6 г": [
"0,2 mol · 78 = 15,6 g",
"0.2 mol · 78 = 15.6 g"
],
"0,3 моль · 22,4 = 6,72 л": [
"0,3 mol · 22,4 = 6,72 l",
"0.3 mol · 22.4 = 6.72 L"
],
"15,6 г Al(OH)₃ и 6,72 л H₂S": [
"15,6 g Al(OH)₃ va 6,72 l H₂S",
"15.6 g of Al(OH)₃ and 6.72 L of H₂S"
],
"Смесь карбидов": [
"Karbidlar aralashmasi",
"A mixture of carbides"
],
"6,4 г CaC₂ и 14,4 г Al₄C₃ обработали водой. Найдите объём газов.": [
"6,4 g CaC₂ va 14,4 g Al₄C₃ suv bilan ishlandi. Gazlar hajmini toping.",
"6.4 g of CaC₂ and 14.4 g of Al₄C₃ were treated with water. Find the volume of gases."
],
"m(CaC₂) = 6,4 г": [
"m(CaC₂) = 6,4 g",
"m(CaC₂) = 6.4 g"
],
"m(Al₄C₃) = 14,4 г": [
"m(Al₄C₃) = 14,4 g",
"m(Al₄C₃) = 14.4 g"
],
"V(газов)": [
"V(gazlar)",
"V(gases)"
],
"n = {6,4|64} = 0,1 → C₂H₂ 0,1 моль": [
"n = {6,4|64} = 0,1 → C₂H₂ 0,1 mol",
"n = {6.4|64} = 0.1 → C₂H₂ 0.1 mol"
],
"n = {14,4|144} = 0,1 → CH₄ 0,3 моль": [
"n = {14,4|144} = 0,1 → CH₄ 0,3 mol",
"n = {14.4|144} = 0.1 → CH₄ 0.3 mol"
],
"(0,1 + 0,3) · 22,4 = 8,96 л": [
"(0,1 + 0,3) · 22,4 = 8,96 l",
"(0.1 + 0.3) · 22.4 = 8.96 L"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
