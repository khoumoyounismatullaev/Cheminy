/* Переводы (e4): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Запишите электронную формулу углерода и найдите число валентных электронов.": [
"Uglerodning elektron formulasini yozing va valent elektronlar sonini toping.",
"Write the electron configuration of carbon and find the number of valence electrons."
],
"формула, валентные ē": [
"formula, valent ē",
"formula, valence ē"
],
"заполняем по порядку 1s → 2s → 2p": [
"tartib bilan toʻldiramiz 1s → 2s → 2p",
"fill in order 1s → 2s → 2p"
],
"проверка числа электронов": [
"elektronlar sonini tekshirish",
"check the number of electrons"
],
"внешний (второй) уровень": [
"tashqi (ikkinchi) qavat",
"the outer (second) shell"
],
"1s² 2s² 2p²; 4 валентных электрона": [
"1s² 2s² 2p²; 4 ta valent elektron",
"1s² 2s² 2p²; 4 valence electrons"
],
"Запишите электронную формулу хлора.": [
"Xlorning elektron formulasini yozing.",
"Write the electron configuration of chlorine."
],
"заполняем подуровни": [
"pogʻonachalarni toʻldiramiz",
"fill the subshells"
],
"проверка": [
"tekshirish",
"check"
],
"сокращённо, через неон": [
"qisqartirilgan, neon orqali",
"abbreviated, via neon"
],
"[Ne] 3s² 3p⁵ → 7 валентных ē": [
"[Ne] 3s² 3p⁵ → 7 ta valent ē",
"[Ne] 3s² 3p⁵ → 7 valence ē"
],
"Ион кальция Ca²⁺": [
"Kalsiy ioni Ca²⁺",
"The calcium ion Ca²⁺"
],
"Запишите электронную формулу иона Ca²⁺.": [
"Ca²⁺ ionining elektron formulasini yozing.",
"Write the electron configuration of the Ca²⁺ ion."
],
"заряд +2": [
"zaryad +2",
"charge +2"
],
"формула иона": [
"ion formulasi",
"configuration of the ion"
],
"атом кальция": [
"kalsiy atomi",
"calcium atom"
],
"ион отдаёт 2 электрона с внешнего 4s": [
"ion tashqi 4s dan 2 ta elektron beradi",
"the ion gives up 2 electrons from the outer 4s"
],
"1s² 2s² 2p⁶ 3s² 3p⁶ — как у аргона": [
"1s² 2s² 2p⁶ 3s² 3p⁶ — argondagidek",
"1s² 2s² 2p⁶ 3s² 3p⁶ — like argon"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
