/* Переводы (e61): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Хлор из перманганата": [
"Permanganatdan xlor",
"Chlorine from permanganate"
],
"Сколько хлора (н. у.) выделится из 15,8 г KMnO₄ и избытка HCl?": [
"15,8 g KMnO₄ va ortiqcha HCl dan qancha xlor (n. sh.) ajraladi?",
"How much chlorine (STP) is released from 15.8 g of KMnO₄ and excess HCl?"
],
"m(KMnO₄) = 15,8 г": [
"m(KMnO₄) = 15,8 g",
"m(KMnO₄) = 15.8 g"
],
"электронный баланс": [
"elektron balans",
"electron balance"
],
"n(KMnO₄) = {15,8|158} = 0,1 моль": [
"n(KMnO₄) = {15,8|158} = 0,1 mol",
"n(KMnO₄) = {15.8|158} = 0.1 mol"
],
"по уравнению 2 : 5": [
"tenglama boʻyicha 2 : 5",
"by the equation 2 : 5"
],
"n(Cl₂) = 0,1 · {5|2} = 0,25 моль": [
"n(Cl₂) = 0,1 · {5|2} = 0,25 mol",
"n(Cl₂) = 0.1 · {5|2} = 0.25 mol"
],
"0,25 · 22,4 = 5,6 л": [
"0,25 · 22,4 = 5,6 l",
"0.25 · 22.4 = 5.6 L"
],
"5,6 л (сумма коэффициентов 35)": [
"5,6 l (koeffitsiyentlar yigʻindisi 35)",
"5.6 L (sum of coefficients 35)"
],
"Медь и концентрированная азотная кислота": [
"Mis va konsentrlangan nitrat kislota",
"Copper and concentrated nitric acid"
],
"Какой объём NO₂ даст 6,4 г меди с концентрированной HNO₃?": [
"6,4 g mis konsentrlangan HNO₃ bilan qancha hajm NO₂ beradi?",
"What volume of NO₂ does 6.4 g of copper give with concentrated HNO₃?"
],
"m(Cu) = 6,4 г": [
"m(Cu) = 6,4 g",
"m(Cu) = 6.4 g"
],
"баланс": [
"balans",
"balance"
],
"количество меди": [
"mis miqdori",
"amount of copper"
],
"{6,4|64} = 0,1 моль": [
"{6,4|64} = 0,1 mol",
"{6.4|64} = 0.1 mol"
],
"n(NO₂) = 2 · 0,1 = 0,2 моль → 4,48 л": [
"n(NO₂) = 2 · 0,1 = 0,2 mol → 4,48 l",
"n(NO₂) = 2 · 0.1 = 0.2 mol → 4.48 L"
],
"4,48 л (с разбавленной кислотой выделился бы NO)": [
"4,48 l (suyultirilgan kislota bilan NO ajralardi)",
"4.48 L (with dilute acid NO would be released)"
],
"Перманганат и сульфат железа(II)": [
"Permanganat va temir(II) sulfat",
"Permanganate and iron(II) sulfate"
],
"Сколько мл 0,1 М KMnO₄ окислит 0,05 моль FeSO₄ в кислой среде?": [
"Kislotali muhitda 0,05 mol FeSO₄ ni necha ml 0,1 M KMnO₄ oksidlaydi?",
"How many mL of 0.1 M KMnO₄ will oxidise 0.05 mol of FeSO₄ in acidic solution?"
],
"n(FeSO₄) = 0,05 моль": [
"n(FeSO₄) = 0,05 mol",
"n(FeSO₄) = 0.05 mol"
],
"C(KMnO₄) = 0,1 М": [
"C(KMnO₄) = 0,1 M",
"C(KMnO₄) = 0.1 M"
],
"отношение 5 : 1": [
"nisbat 5 : 1",
"ratio 5 : 1"
],
"n(KMnO₄) = {0,05|5} = 0,01 моль": [
"n(KMnO₄) = {0,05|5} = 0,01 mol",
"n(KMnO₄) = {0.05|5} = 0.01 mol"
],
"V = {0,01|0,1} = 0,1 л": [
"V = {0,01|0,1} = 0,1 l",
"V = {0.01|0.1} = 0.1 L"
],
"100 мл": [
"100 ml",
"100 mL"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
