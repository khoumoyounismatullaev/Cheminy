/* Переводы (e42): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Перекристаллизация NaCl": [
"NaCl ni qayta kristallash",
"Recrystallisation of NaCl"
],
"600 г раствора NaCl, насыщенного при 80 °C (S = 38), охладили до 0 °C (S = 35,8). Сколько соли выпадет?": [
"80 °C da toʻyingan 600 g NaCl eritmasi (S = 38) 0 °C gacha (S = 35,8) sovutildi. Qancha tuz choʻkadi?",
"600 g of NaCl solution saturated at 80 °C (S = 38) was cooled to 0 °C (S = 35.8). How much salt crystallises?"
],
"m = 600 г": [
"m = 600 g",
"m = 600 g"
],
"S₈₀ = 38 г": [
"S₈₀ = 38 g",
"S₈₀ = 38 g"
],
"S₀ = 35,8 г": [
"S₀ = 35,8 g",
"S₀ = 35.8 g"
],
"m(осадка)": [
"m(choʻkma)",
"m(precipitate)"
],
"в 138 г насыщенного раствора 100 г воды": [
"138 g toʻyingan eritmada 100 g suv",
"138 g of saturated solution contains 100 g of water"
],
"воды = 600 · {100|138} = 434,8 г": [
"suv = 600 · {100|138} = 434,8 g",
"water = 600 · {100|138} = 434.8 g"
],
"600 − 434,8 = 165,2 г": [
"600 − 434,8 = 165,2 g",
"600 − 434.8 = 165.2 g"
],
"при 0 °C растворится": [
"0 °C da eriydi",
"dissolves at 0 °C"
],
"434,8 · 0,358 = 155,7 г": [
"434,8 · 0,358 = 155,7 g",
"434.8 · 0.358 = 155.7 g"
],
"выпадет": [
"choʻkadi",
"crystallises"
],
"165,2 − 155,7 = 9,6 г": [
"165,2 − 155,7 = 9,6 g",
"165.2 − 155.7 = 9.6 g"
],
"≈ 9,6 г (мало: NaCl очищают выпариванием)": [
"≈ 9,6 g (kam: NaCl bugʻlatish bilan tozalanadi)",
"≈ 9.6 g (little: NaCl is purified by evaporation)"
],
"Нитрат натрия": [
"Natriy nitrat",
"Sodium nitrate"
],
"300 г раствора NaNO₃, насыщенного при 80 °C (S = 148), охладили до 20 °C (S = 88). Сколько соли выпадет?": [
"80 °C da toʻyingan 300 g NaNO₃ eritmasi (S = 148) 20 °C gacha (S = 88) sovutildi. Qancha tuz choʻkadi?",
"300 g of NaNO₃ solution saturated at 80 °C (S = 148) was cooled to 20 °C (S = 88). How much salt crystallises?"
],
"m = 300 г": [
"m = 300 g",
"m = 300 g"
],
"m(осадка), ω₂₀": [
"m(choʻkma), ω₂₀",
"m(precipitate), ω₂₀"
],
"300 · {100|248} = 121 г; соль 179 г": [
"300 · {100|248} = 121 g; tuz 179 g",
"300 · {100|248} = 121 g; salt 179 g"
],
"при 20 °C в растворе": [
"20 °C da eritmada",
"in solution at 20 °C"
],
"121 · 0,88 = 106,5 г": [
"121 · 0,88 = 106,5 g",
"121 · 0.88 = 106.5 g"
],
"179 − 106,5 = 72,6 г": [
"179 − 106,5 = 72,6 g",
"179 − 106.5 = 72.6 g"
],
"доля в насыщенном при 20 °C": [
"20 °C da toʻyingan eritmadagi ulush",
"fraction in the solution saturated at 20 °C"
],
"72,6 г; ω = 46,8%": [
"72,6 g; ω = 46,8%",
"72.6 g; ω = 46.8%"
],
"Растворимость аммиака": [
"Ammiakning eruvchanligi",
"Solubility of ammonia"
],
"В 1 мл воды при 20 °C растворяется 702 мл NH₃. Найдите ω.": [
"20 °C da 1 ml suvda 702 ml NH₃ eriydi. ω ni toping.",
"At 20 °C, 702 mL of NH₃ dissolves in 1 mL of water. Find ω."
],
"V(NH₃) = 702 мл": [
"V(NH₃) = 702 ml",
"V(NH₃) = 702 mL"
],
"m(H₂O) = 1 г": [
"m(H₂O) = 1 g",
"m(H₂O) = 1 g"
],
"n = {0,702|22,4} = 0,0313 моль": [
"n = {0,702|22,4} = 0,0313 mol",
"n = {0.702|22.4} = 0.0313 mol"
],
"m = 0,0313 · 17 = 0,533 г": [
"m = 0,0313 · 17 = 0,533 g",
"m = 0.0313 · 17 = 0.533 g"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
