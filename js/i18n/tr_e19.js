/* Переводы (e19): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Простые и сложные вещества": [
"Oddiy va murakkab moddalar",
"Elements and compounds"
],
"Разделите на простые и сложные: N₂, NH₃, Fe, Fe₂O₃, O₃, H₂O₂.": [
"Oddiy va murakkab moddalarga ajrating: N₂, NH₃, Fe, Fe₂O₃, O₃, H₂O₂.",
"Sort into elementary substances and compounds: N₂, NH₃, Fe, Fe₂O₃, O₃, H₂O₂."
],
"простые, сложные": [
"oddiy, murakkab",
"elementary, compounds"
],
"признак: сколько элементов в составе": [
"belgi: tarkibida nechta element bor",
"criterion: how many elements it contains"
],
"один — простое, несколько — сложное": [
"bitta — oddiy, bir nechta — murakkab",
"one — elementary, several — compound"
],
"один элемент": [
"bitta element",
"one element"
],
"два элемента": [
"ikki element",
"two elements"
],
"простые: N₂, Fe, O₃; сложные: NH₃, Fe₂O₃, H₂O₂": [
"oddiy: N₂, Fe, O₃; murakkab: NH₃, Fe₂O₃, H₂O₂",
"elementary: N₂, Fe, O₃; compounds: NH₃, Fe₂O₃, H₂O₂"
],
"Сколько озона получится из кислорода": [
"Kisloroddan qancha ozon olinadi",
"How much ozone is obtained from oxygen"
],
"30 л кислорода целиком превратили в озон. Какой объём озона получился? Как изменилась масса?": [
"30 l kislorod toʻliq ozonga aylantirildi. Qancha hajm ozon olindi? Massa qanday oʻzgardi?",
"30 L of oxygen was completely converted into ozone. What volume of ozone was obtained? How did the mass change?"
],
"V(O₂) = 30 л": [
"V(O₂) = 30 l",
"V(O₂) = 30 L"
],
"по уравнению объёмы газов относятся как коэффициенты": [
"tenglama boʻyicha gazlar hajmlari koeffitsiyentlar kabi nisbatda",
"according to the equation, gas volumes are in the ratio of the coefficients"
],
"V(O₃) = 30 · {2|3} = 20 л": [
"V(O₃) = 30 · {2|3} = 20 l",
"V(O₃) = 30 · {2|3} = 20 L"
],
"масса сохраняется (атомы те же)": [
"massa saqlanadi (atomlar oʻsha)",
"mass is conserved (the atoms are the same)"
],
"96 г O₂ → 96 г O₃": [
"96 g O₂ → 96 g O₃",
"96 g O₂ → 96 g O₃"
],
"20 л озона; масса не меняется": [
"20 l ozon; massa oʻzgarmaydi",
"20 L of ozone; the mass does not change"
],
"Элемент или простое вещество": [
"Element yoki oddiy modda",
"Element or elementary substance"
],
"Где речь об элементе, а где о простом веществе: «железо входит в гемоглобин», «гвоздь из железа», «в воде 11% водорода», «водород легче воздуха»?": [
"Qayerda element, qayerda oddiy modda haqida gap bormoqda: «temir gemoglobin tarkibiga kiradi», «temirdan mix», «suvda 11% vodorod bor», «vodorod havodan yengil»?",
"Where is the element meant and where the elementary substance: “iron is part of haemoglobin”, “a nail made of iron”, “water contains 11% hydrogen”, “hydrogen is lighter than air”?"
],
"четыре высказывания": [
"toʻrtta fikr",
"four statements"
],
"элемент / простое вещество": [
"element / oddiy modda",
"element / elementary substance"
],
"атомы в составе соединения": [
"birikma tarkibidagi atomlar",
"atoms within a compound"
],
"гемоглобин, вода → элемент": [
"gemoglobin, suv → element",
"haemoglobin, water → element"
],
"вещество с собственными свойствами": [
"oʻz xossalariga ega modda",
"a substance with its own properties"
],
"гвоздь (Fe), газ H₂ → простое вещество": [
"mix (Fe), H₂ gazi → oddiy modda",
"the nail (Fe), H₂ gas → elementary substance"
],
"элемент: 1 и 3; простое вещество: 2 и 4": [
"element: 1 va 3; oddiy modda: 2 va 4",
"element: 1 and 3; elementary substance: 2 and 4"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
