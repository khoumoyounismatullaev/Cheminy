/* Переводы (e32): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"γ = 3, нагрели с 20 до 50 °C": [
"γ = 3, 20 dan 50 °C gacha qizdirildi",
"γ = 3, heated from 20 to 50 °C"
],
"Во сколько раз вырастет скорость?": [
"Tezlik necha marta ortadi?",
"By what factor does the rate increase?"
],
"показатель степени": [
"daraja koʻrsatkichi",
"exponent"
],
"правило Вант-Гоффа": [
"Vant-Goff qoidasi",
"van 't Hoff rule"
],
"в 27 раз": [
"27 marta",
"27 times"
],
"Время при охлаждении": [
"Sovutishdagi vaqt",
"Time on cooling"
],
"При 50 °C реакция идёт 2 мин, γ = 2. Сколько она будет идти при 20 °C?": [
"50 °C da reaksiya 2 min davom etadi, γ = 2. 20 °C da qancha davom etadi?",
"At 50 °C the reaction takes 2 min, γ = 2. How long will it take at 20 °C?"
],
"τ₁ = 2 мин": [
"τ₁ = 2 min",
"τ₁ = 2 min"
],
"скорость падает в": [
"tezlik shuncha marta kamayadi",
"the rate falls by a factor of"
],
"2<sup>30/10</sup> = 2³ = 8 раз": [
"2<sup>30/10</sup> = 2³ = 8 marta",
"2<sup>30/10</sup> = 2³ = 8 times"
],
"время растёт во столько же": [
"vaqt shuncha marta ortadi",
"the time increases by the same factor"
],
"τ₂ = 2 · 8 = 16 мин": [
"τ₂ = 2 · 8 = 16 min",
"τ₂ = 2 · 8 = 16 min"
],
"16 мин": [
"16 min",
"16 min"
],
"До какой температуры нагреть": [
"Qaysi haroratgacha qizdirish kerak",
"To what temperature should it be heated"
],
"При 10 °C v = 0,01 моль/(л·с), γ = 3. При какой температуре v = 0,81?": [
"10 °C da v = 0,01 mol/(l·s), γ = 3. Qaysi haroratda v = 0,81 boʻladi?",
"At 10 °C v = 0.01 mol/(L·s), γ = 3. At what temperature is v = 0.81?"
],
"во сколько раз растёт скорость": [
"tezlik necha marta ortadi",
"by what factor the rate increases"
],
"степень тройки": [
"uchning darajasi",
"power of three"
],
"нагрев": [
"qizdirish",
"heating"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
