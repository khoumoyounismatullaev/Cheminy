/* Переводы (e29): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"[A] увеличили в 2 раза": [
"[A] 2 marta oshirildi",
"[A] was doubled"
],
"2A + B → C. Во сколько раз вырастет скорость, если [A] увеличить вдвое?": [
"2A + B → C. Agar [A] ikki marta oshirilsa, tezlik necha marta ortadi?",
"2A + B → C. By what factor does the rate increase if [A] is doubled?"
],
"закон действующих масс": [
"massalar taʼsiri qonuni",
"law of mass action"
],
"новая скорость": [
"yangi tezlik",
"new rate"
],
"отношение": [
"nisbat",
"ratio"
],
"в 4 раза": [
"4 marta",
"4 times"
],
"Скорость через время": [
"Vaqt oʻtgach tezlik",
"Rate after some time"
],
"A + 2B → C, k = 0,2; [A]₀ = 0,5, [B]₀ = 0,6 моль/л. Найдите v, когда [A] = 0,4.": [
"A + 2B → C, k = 0,2; [A]₀ = 0,5, [B]₀ = 0,6 mol/l. [A] = 0,4 boʻlganda v ni toping.",
"A + 2B → C, k = 0.2; [A]₀ = 0.5, [B]₀ = 0.6 mol/L. Find v when [A] = 0.4."
],
"прореагировало A": [
"A reaksiyaga kirishdi",
"A reacted"
],
"0,5 − 0,4 = 0,1 моль/л": [
"0,5 − 0,4 = 0,1 mol/l",
"0.5 − 0.4 = 0.1 mol/L"
],
"B по уравнению вдвое больше": [
"tenglama boʻyicha B ikki marta koʻp",
"by the equation B is twice as much"
],
"скорость": [
"tezlik",
"rate"
],
"v = 0,0128 моль/(л·с)": [
"v = 0,0128 mol/(l·s)",
"v = 0.0128 mol/(L·s)"
],
"0,0128 моль/(л·с)": [
"0,0128 mol/(l·s)",
"0.0128 mol/(L·s)"
],
"Уголь в кислороде и на воздухе": [
"Kislorodda va havoda koʻmir",
"Charcoal in oxygen and in air"
],
"Во сколько раз медленнее горит уголь на воздухе, чем в чистом кислороде?": [
"Koʻmir havoda toza kisloroddagiga qaraganda necha marta sekin yonadi?",
"How many times more slowly does charcoal burn in air than in pure oxygen?"
],
"C(тв) + O₂ → CO₂": [
"C(q) + O₂ → CO₂",
"C(s) + O₂ → CO₂"
],
"φ(O₂) в воздухе ≈ 21%": [
"havodagi φ(O₂) ≈ 21%",
"φ(O₂) in air ≈ 21%"
],
"v(O₂) / v(возд.)": [
"v(O₂) / v(havo)",
"v(O₂) / v(air)"
],
"твёрдый уголь в формулу не входит": [
"qattiq koʻmir formulaga kirmaydi",
"solid charcoal does not appear in the rate expression"
],
"концентрация O₂ на воздухе ниже": [
"havoda O₂ konsentratsiyasi pastroq",
"the concentration of O₂ in air is lower"
],
"{100|21} ≈ 4,8 раза": [
"{100|21} ≈ 4,8 marta",
"{100|21} ≈ 4.8 times"
],
"примерно в 4,8 раза": [
"taxminan 4,8 marta",
"about 4.8 times"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
