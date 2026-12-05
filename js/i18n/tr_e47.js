/* Переводы (e47): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Самый щелочной раствор": [
"Eng ishqoriy eritma",
"The most alkaline solution"
],
"Какой раствор самый щелочной: [H⁺] = 10⁻⁷; [OH⁻] = 5·10⁻⁸; [OH⁻] = 10⁻⁴; [OH⁻] = 5·10⁻¹⁰?": [
"Qaysi eritma eng ishqoriy: [H⁺] = 10⁻⁷; [OH⁻] = 5·10⁻⁸; [OH⁻] = 10⁻⁴; [OH⁻] = 5·10⁻¹⁰?",
"Which solution is the most alkaline: [H⁺] = 10⁻⁷; [OH⁻] = 5·10⁻⁸; [OH⁻] = 10⁻⁴; [OH⁻] = 5·10⁻¹⁰?"
],
"четыре раствора": [
"toʻrtta eritma",
"four solutions"
],
"1-й": [
"1-si",
"1st"
],
"2-й и 4-й: [OH⁻] < 10⁻⁷": [
"2- va 4-si: [OH⁻] < 10⁻⁷",
"2nd and 4th: [OH⁻] < 10⁻⁷"
],
"pH < 7, кислые": [
"pH < 7, kislotali",
"pH < 7, acidic"
],
"3-й": [
"3-si",
"3rd"
],
"самый щелочной — [OH⁻] = 10⁻⁴ (pH = 10)": [
"eng ishqoriysi — [OH⁻] = 10⁻⁴ (pH = 10)",
"the most alkaline is [OH⁻] = 10⁻⁴ (pH = 10)"
],
"Довести pH до 2": [
"pH ni 2 ga yetkazish",
"Bring the pH to 2"
],
"Сколько воды добавить к 100 мл H₂SO₄ с pH = 1, чтобы pH стал 2?": [
"pH = 1 boʻlgan 100 ml H₂SO₄ ga pH 2 boʻlishi uchun qancha suv qoʻshish kerak?",
"How much water must be added to 100 mL of H₂SO₄ with pH = 1 to make the pH 2?"
],
"V₁ = 0,1 л": [
"V₁ = 0,1 l",
"V₁ = 0.1 L"
],
"V(воды)": [
"V(suv)",
"V(water)"
],
"ионы водорода": [
"vodorod ionlari",
"hydrogen ions"
],
"[H⁺] = 10⁻¹ → n = 0,1 · 0,1 = 0,01 моль": [
"[H⁺] = 10⁻¹ → n = 0,1 · 0,1 = 0,01 mol",
"[H⁺] = 10⁻¹ → n = 0.1 · 0.1 = 0.01 mol"
],
"нужно": [
"kerak",
"needed"
],
"[H⁺] = 10⁻² моль/л": [
"[H⁺] = 10⁻² mol/l",
"[H⁺] = 10⁻² mol/L"
],
"новый объём": [
"yangi hajm",
"new volume"
],
"V = {0,01|0,01} = 1 л": [
"V = {0,01|0,01} = 1 l",
"V = {0.01|0.01} = 1 L"
],
"1000 − 100 = 900 мл": [
"1000 − 100 = 900 ml",
"1000 − 100 = 900 mL"
],
"900 мл воды": [
"900 ml suv",
"900 mL of water"
],
"pH = 0 и pH = 14": [
"pH = 0 va pH = 14",
"pH = 0 and pH = 14"
],
"Найдите pH 1 М HCl и 1 М NaOH.": [
"1 M HCl va 1 M NaOH ning pH ini toping.",
"Find the pH of 1 M HCl and 1 M NaOH."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
