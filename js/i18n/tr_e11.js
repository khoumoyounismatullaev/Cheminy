/* Переводы (e11): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Почему вода кипит при 100 °C": [
"Nega suv 100 °C da qaynaydi",
"Why water boils at 100 °C"
],
"Почему вода кипит при +100 °C, хотя по ряду аналогов должна около −80 °C?": [
"Nega suv +100 °C da qaynaydi, holbuki oʻxshashlari qatoriga koʻra taxminan −80 °C da qaynashi kerak edi?",
"Why does water boil at +100 °C when, judging by its analogues, it should boil at about −80 °C?"
],
"причина": [
"sabab",
"reason"
],
"в ряду H₂Te → H₂S t<sub>кип</sub> падает": [
"H₂Te → H₂S qatorida t<sub>qayn</sub> pasayadi",
"in the series H₂Te → H₂S, t<sub>b</sub> falls"
],
"ожидание для H₂O ≈ −80 °C": [
"H₂O uchun kutilgan ≈ −80 °C",
"expected for H₂O ≈ −80 °C"
],
"на деле": [
"aslida",
"in fact"
],
"t<sub>кип</sub>(H₂O) = +100 °C": [
"t<sub>qayn</sub>(H₂O) = +100 °C",
"t<sub>b</sub>(H₂O) = +100 °C"
],
"между молекулами H₂O водородные связи": [
"H₂O molekulalari orasida vodorod bogʻlar",
"hydrogen bonds between H₂O molecules"
],
"на их разрыв нужна дополнительная энергия": [
"ularni uzish uchun qoʻshimcha energiya kerak",
"extra energy is needed to break them"
],
"из-за водородных связей между молекулами": [
"molekulalar orasidagi vodorod bogʻlar tufayli",
"because of hydrogen bonds between the molecules"
],
"Где есть водородные связи": [
"Vodorod bogʻlar qayerda bor",
"Where there are hydrogen bonds"
],
"Между молекулами каких веществ есть водородные связи: HF, H₂O, NH₃, C₂H₅OH, CH₄, H₂S, HCl, CH₃–O–CH₃?": [
"Qaysi moddalar molekulalari orasida vodorod bogʻlar bor: HF, H₂O, NH₃, C₂H₅OH, CH₄, H₂S, HCl, CH₃–O–CH₃?",
"Between the molecules of which substances are there hydrogen bonds: HF, H₂O, NH₃, C₂H₅OH, CH₄, H₂S, HCl, CH₃–O–CH₃?"
],
"условие: H связан с F, O или N": [
"shart: H F, O yoki N bilan bogʻlangan",
"condition: H is bonded to F, O or N"
],
"вещества": [
"moddalar",
"substances"
],
"H при F, O, N": [
"H F, O, N da",
"H on F, O, N"
],
"HF, H₂O, NH₃, C₂H₅OH — есть": [
"HF, H₂O, NH₃, C₂H₅OH — bor",
"HF, H₂O, NH₃, C₂H₅OH — yes"
],
"H при C, S, Cl": [
"H C, S, Cl da",
"H on C, S, Cl"
],
"CH₄, H₂S, HCl — практически нет": [
"CH₄, H₂S, HCl — amalda yoʻq",
"CH₄, H₂S, HCl — practically none"
],
"в эфире нет H при кислороде": [
"efirda kislorodda H yoʻq",
"the ether has no H on oxygen"
],
"CH₃–O–CH₃ — нет": [
"CH₃–O–CH₃ — yoʻq",
"CH₃–O–CH₃ — no"
],
"Почему медь гнётся, а соль крошится": [
"Nega mis egiladi, tuz esa ushaladi",
"Why copper bends but salt crumbles"
],
"Объясните, почему металл пластичен, а ионный кристалл хрупок.": [
"Nega metall plastik, ionli kristall esa moʻrt ekanini tushuntiring.",
"Explain why a metal is ductile while an ionic crystal is brittle."
],
"Cu — металлическая решётка": [
"Cu — metall panjara",
"Cu — metallic lattice"
],
"NaCl — ионная": [
"NaCl — ionli",
"NaCl — ionic"
],
"в металле слои сдвигаются, электронный газ их удерживает": [
"metallda qatlamlar siljiydi, elektron gaz ularni ushlab turadi",
"in a metal the layers slide and the electron gas holds them together"
],
"Cu деформируется": [
"Cu deformatsiyalanadi",
"Cu deforms"
],
"в ионном кристалле сдвиг сближает одноимённые ионы": [
"ionli kristallda siljish bir xil zaryadli ionlarni yaqinlashtiradi",
"in an ionic crystal a shift brings like-charged ions together"
],
"Na⁺ ↔ Na⁺, Cl⁻ ↔ Cl⁻ отталкиваются": [
"Na⁺ ↔ Na⁺, Cl⁻ ↔ Cl⁻ itarishadi",
"Na⁺ ↔ Na⁺, Cl⁻ ↔ Cl⁻ repel"
],
"медь пластична, NaCl раскалывается": [
"mis plastik, NaCl esa yoriladi",
"copper is ductile, NaCl cleaves"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
