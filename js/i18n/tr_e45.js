/* Переводы (e45): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Константа муравьиной кислоты": [
"Chumoli kislota konstantasi",
"Constant of formic acid"
],
"В 0,2 М HCOOH α = 3,2%. Найдите константу диссоциации.": [
"0,2 M HCOOH da α = 3,2%. Dissotsilanish konstantasini toping.",
"In 0.2 M HCOOH α = 3.2%. Find the dissociation constant."
],
"точная формула Оствальда": [
"Ostvaldning aniq formulasi",
"exact Ostwald formula"
],
"α по константе": [
"konstanta boʻyicha α",
"α from the constant"
],
"Масляная кислота: K = 1,5·10⁻⁵, C = 0,005 М. Найдите α.": [
"Moy kislota: K = 1,5·10⁻⁵, C = 0,005 M. α ni toping.",
"Butyric acid: K = 1.5·10⁻⁵, C = 0.005 M. Find α."
],
"C = 0,005 моль/л": [
"C = 0,005 mol/l",
"C = 0.005 mol/L"
],
"для слабого электролита": [
"kuchsiz elektrolit uchun",
"for a weak electrolyte"
],
"Разбавление слабой кислоты": [
"Kuchsiz kislotani suyultirish",
"Diluting a weak acid"
],
"Во сколько раз разбавить 1 л 0,1 М CH₃COOH, чтобы α выросла вдвое?": [
"α ikki marta ortishi uchun 1 l 0,1 M CH₃COOH ni necha marta suyultirish kerak?",
"By what factor must 1 L of 0.1 M CH₃COOH be diluted for α to double?"
],
"V = 1 л": [
"V = 1 l",
"V = 1 L"
],
"объём воды": [
"suv hajmi",
"volume of water"
],
"закон Оствальда": [
"Ostvald qonuni",
"Ostwald's law"
],
"α ×2 при": [
"α ×2 boʻladi, agar",
"α ×2 when"
],
"новый объём": [
"yangi hajm",
"new volume"
],
"1 · 4 = 4 л → добавить 3 л воды": [
"1 · 4 = 4 l → 3 l suv qoʻshish",
"1 · 4 = 4 L → add 3 L of water"
],
"разбавить в 4 раза (добавить 3 л воды)": [
"4 marta suyultirish (3 l suv qoʻshish)",
"dilute 4 times (add 3 L of water)"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
