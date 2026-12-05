/* Переводы (e30): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Давление ×3": [
"Bosim ×3",
"Pressure ×3"
],
"H₂ + Cl₂ → 2HCl. Как изменится скорость при увеличении давления в 3 раза?": [
"H₂ + Cl₂ → 2HCl. Bosim 3 marta oshirilganda tezlik qanday oʻzgaradi?",
"H₂ + Cl₂ → 2HCl. How does the rate change when the pressure is tripled?"
],
"концентрации газов растут во столько же раз": [
"gazlar konsentratsiyalari ham shuncha marta ortadi",
"gas concentrations increase by the same factor"
],
"сумма показателей": [
"darajalar yigʻindisi",
"sum of exponents"
],
"рост скорости": [
"tezlikning ortishi",
"increase in rate"
],
"в 9 раз": [
"9 marta",
"9 times"
],
"Объём увеличили в 2 раза": [
"Hajm 2 marta oshirildi",
"The volume was doubled"
],
"2CO + O₂ → 2CO₂. Объём сосуда увеличили вдвое. Как изменится скорость?": [
"2CO + O₂ → 2CO₂. Idish hajmi ikki marta oshirildi. Tezlik qanday oʻzgaradi?",
"2CO + O₂ → 2CO₂. The volume of the vessel was doubled. How does the rate change?"
],
"концентрации уменьшаются": [
"konsentratsiyalar kamayadi",
"concentrations decrease"
],
"изменение скорости": [
"tezlik oʻzgarishi",
"change in rate"
],
"уменьшится в 8 раз": [
"8 marta kamayadi",
"decreases 8 times"
],
"Реакция с твёрдым веществом": [
"Qattiq modda bilan reaksiya",
"Reaction with a solid"
],
"Fe₃O₄(тв) + 4H₂ → 3Fe + 4H₂O(г). Давление увеличили в 2 раза. Как изменится скорость?": [
"Fe₃O₄(q) + 4H₂ → 3Fe + 4H₂O(g). Bosim 2 marta oshirildi. Tezlik qanday oʻzgaradi?",
"Fe₃O₄(s) + 4H₂ → 3Fe + 4H₂O(g). The pressure was doubled. How does the rate change?"
],
"твёрдый Fe₃O₄ не учитывают": [
"qattiq Fe₃O₄ hisobga olinmaydi",
"solid Fe₃O₄ is not taken into account"
],
"в 16 раз": [
"16 marta",
"16 times"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
