/* Переводы (fig44): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"раствор NaCl": [
"NaCl eritmasi",
"NaCl solution"
],
"раствор сахара": [
"shakar eritmasi",
"sugar solution"
],
"Раствор электролита проводит ток, неэлектролита — нет.": [
"Elektrolit eritmasi tok oʻtkazadi, noelektrolitniki — yoʻq.",
"An electrolyte solution conducts current; a non-electrolyte solution does not."
],
"не распадаются": [
"parchalanmaydi",
"do not break down"
],
"Неэлектролит: в растворе только молекулы.": [
"Noelektrolit: eritmada faqat molekulalar.",
"Non-electrolyte: only molecules in solution."
],
"катод −": [
"katod −",
"cathode −"
],
"анод +": [
"anod +",
"anode +"
],
"O воды к катиону": [
"suvning O i kationga",
"water's O towards the cation"
],
"H воды к аниону": [
"suvning H i anionga",
"water's H towards the anion"
],
"Гидратированные ионы.": [
"Gidratlangan ionlar.",
"Hydrated ions."
],
"1. распад на ионы": [
"1. ionlarga parchalanish",
"1. breakdown into ions"
],
"2. движение к электродам": [
"2. elektrodlarga harakat",
"2. movement to the electrodes"
],
"3. обратимость ⇄": [
"3. qaytarlik ⇄",
"3. reversibility ⇄"
],
"С. Аррениус, 1887": [
"S. Arrenius, 1887",
"S. Arrhenius, 1887"
],
"Три положения теории.": [
"Nazariyaning uch qoidasi.",
"Three main points of the theory."
],
"Каблуков,": [
"Kablukov,",
"Kablukov,"
],
"Кистяковский:": [
"Kistyakovskiy:",
"Kistyakovsky:"
],
"ионы гидратированы": [
"ionlar gidratlangan",
"ions are hydrated"
],
"Гидратная теория растворов.": [
"Eritmalarning gidrat nazariyasi.",
"The hydrate theory of solutions."
],
"Диполи воды разрушают ионный кристалл.": [
"Suv dipollari ionli kristallni yemiradi.",
"Water dipoles break down an ionic crystal."
],
"полярная связь становится ионной": [
"qutbli bogʻ ionli boʻladi",
"the polar bond becomes ionic"
],
"Диссоциация полярной молекулы HCl.": [
"Qutbli HCl molekulasining dissotsilanishi.",
"Dissociation of the polar HCl molecule."
],
"спирт": [
"spirt",
"alcohol"
],
"ацетон": [
"aseton",
"acetone"
],
"ε — во сколько": [
"ε — ionlar",
"ε — how many times"
],
"раз ослабляется": [
"tortishishi",
"the attraction"
],
"притяжение": [
"necha marta",
"between ions"
],
"ионов": [
"zaiflashadi",
"is weakened"
],
"Диэлектрическая проницаемость растворителей.": [
"Erituvchilarning dielektrik singdiruvchanligi.",
"Dielectric constants of solvents."
],
"Al₂(SO₄)₃ → 5 ионов": [
"Al₂(SO₄)₃ → 5 ion",
"Al₂(SO₄)₃ → 5 ions"
],
"электронейтральность": [
"elektroneytrallik",
"electrical neutrality"
],
"Подсчёт ионов при диссоциации.": [
"Dissotsilanishda ionlarni sanash.",
"Counting ions on dissociation."
],
"кристалл NaCl": [
"NaCl kristali",
"NaCl crystal"
],
"расплав NaCl": [
"NaCl suyuqlanmasi",
"molten NaCl"
],
"Ток проводят раствор и расплав, но не кристалл.": [
"Tokni eritma va suyuqlanma oʻtkazadi, kristall esa yoʻq.",
"The solution and the melt conduct current, but the crystal does not."
],
"0,6 М": [
"0,6 M",
"0.6 M"
],
"0,2 М": [
"0,2 M",
"0.2 M"
],
"Концентрации ионов в растворе соли.": [
"Tuz eritmasidagi ionlar konsentratsiyalari.",
"Ion concentrations in a salt solution."
],
"14,2 г Na₂SO₄": [
"14,2 g Na₂SO₄",
"14.2 g Na₂SO₄"
],
"0,3 моль ионов": [
"0,3 mol ion",
"0.3 mol of ions"
],
"Число ионов в порции соли.": [
"Tuz portsiyasidagi ionlar soni.",
"Number of ions in a portion of salt."
],
"моль Na⁺": [
"mol Na⁺",
"mol Na⁺"
],
"Ионы натрия из смеси солей.": [
"Tuzlar aralashmasidan natriy ionlari.",
"Sodium ions from a mixture of salts."
],
"ммоль/л": [
"mmol/l",
"mmol/L"
],
"в плазме": [
"qon",
"in blood"
],
"крови": [
"plazmasida",
"plasma"
],
"Ионы в плазме крови (типичные значения).": [
"Qon plazmasidagi ionlar (odatiy qiymatlar).",
"Ions in blood plasma (typical values)."
],
"дистиллированная вода": [
"distillangan suv",
"distilled water"
],
"водопроводная вода": [
"vodoprovod suvi",
"tap water"
],
"Ток проводит не вода, а растворённые в ней соли.": [
"Tokni suv emas, undagi erigan tuzlar oʻtkazadi.",
"It is not the water that conducts current but the salts dissolved in it."
],
"ионная жидкость: только ионы, жидкая при 20 °C": [
"ionli suyuqlik: faqat ionlar, 20 °C da suyuq",
"ionic liquid: ions only, liquid at 20 °C"
],
"Ионные жидкости.": [
"Ionli suyuqliklar.",
"Ionic liquids."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
