/* Переводы (misc1): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
", каталаза": [
", katalaza",
", catalase"
],
", C(графит)": [
", C(grafit)",
", C(graphite)"
],
"H⁺ (кислоты)": [
"H⁺ (kislotalar)",
"H⁺ (acids)"
],
"RCOO⁻ (ацетат)": [
"RCOO⁻ (atsetat)",
"RCOO⁻ (acetate)"
],
"Fe (из Fe²⁺)": [
"Fe (Fe²⁺ dan)",
"Fe (from Fe²⁺)"
],
"Fe (из Fe³⁺)": [
"Fe (Fe³⁺ dan)",
"Fe (from Fe³⁺)"
],
"HNO₃ (конц.)": [
"HNO₃ (kons.)",
"HNO₃ (conc.)"
],
"HNO₃ (разб.)": [
"HNO₃ (suyult.)",
"HNO₃ (dil.)"
],
"H₂SO₄ (конц.)": [
"H₂SO₄ (kons.)",
"H₂SO₄ (conc.)"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
