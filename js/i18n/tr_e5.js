/* Переводы (e5): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Квантовые числа электронов 3d": [
"3d elektronlarining kvant sonlari",
"Quantum numbers of 3d electrons"
],
"Какие квантовые числа у электронов подуровня 3d и сколько их там помещается?": [
"3d pogʻonacha elektronlarining kvant sonlari qanday va unda nechta elektron sigʻadi?",
"What are the quantum numbers of electrons in the 3d subshell, and how many electrons can it hold?"
],
"подуровень 3d": [
"3d pogʻonacha",
"the 3d subshell"
],
"номер уровня": [
"qavat raqami",
"shell number"
],
"d-подуровень": [
"d-pogʻonacha",
"d-subshell"
],
"магнитное число от −l до +l": [
"magnit son −l dan +l gacha",
"magnetic number from −l to +l"
],
"m<sub>l</sub> = −2, −1, 0, +1, +2 (5 орбиталей)": [
"m<sub>l</sub> = −2, −1, 0, +1, +2 (5 ta orbital)",
"m<sub>l</sub> = −2, −1, 0, +1, +2 (5 orbitals)"
],
"на каждой орбитали 2 электрона": [
"har bir orbitalda 2 ta elektron",
"2 electrons in each orbital"
],
"n = 3, l = 2, 5 орбиталей, до 10 электронов": [
"n = 3, l = 2, 5 ta orbital, 10 tagacha elektron",
"n = 3, l = 2, 5 orbitals, up to 10 electrons"
],
"Найдите число орбиталей и электронов на уровне n = 3.": [
"n = 3 qavatdagi orbitallar va elektronlar sonini toping.",
"Find the number of orbitals and electrons in the shell n = 3."
],
"орбитали, N<sub>max</sub>": [
"orbitallar, N<sub>max</sub>",
"orbitals, N<sub>max</sub>"
],
"подуровни 3s, 3p, 3d": [
"3s, 3p, 3d pogʻonachalar",
"subshells 3s, 3p, 3d"
],
"1 + 3 + 5 = 9 орбиталей": [
"1 + 3 + 5 = 9 ta orbital",
"1 + 3 + 5 = 9 orbitals"
],
"проверка формулой": [
"formula bilan tekshirish",
"check with the formula"
],
"электронов": [
"elektronlar",
"electrons"
],
"9 орбиталей, 18 электронов": [
"9 ta orbital, 18 ta elektron",
"9 orbitals, 18 electrons"
],
"Какой набор невозможен": [
"Qaysi toʻplam mumkin emas",
"Which set is impossible"
],
"Возможны ли наборы: а) n = 2, l = 2; б) n = 3, l = 1, m<sub>l</sub> = 2?": [
"Quyidagi toʻplamlar mumkinmi: a) n = 2, l = 2; b) n = 3, l = 1, m<sub>l</sub> = 2?",
"Are these sets possible: a) n = 2, l = 2; b) n = 3, l = 1, m<sub>l</sub> = 2?"
],
"а) n = 2, l = 2": [
"a) n = 2, l = 2",
"a) n = 2, l = 2"
],
"б) n = 3, l = 1, m<sub>l</sub> = 2": [
"b) n = 3, l = 1, m<sub>l</sub> = 2",
"b) n = 3, l = 1, m<sub>l</sub> = 2"
],
"возможен ли набор": [
"toʻplam mumkinmi",
"is the set possible"
],
"правило для l": [
"l uchun qoida",
"rule for l"
],
"набор а": [
"a toʻplam",
"set a"
],
"n = 2 → l ≤ 1, а дано l = 2 — нельзя": [
"n = 2 → l ≤ 1, berilgan esa l = 2 — mumkin emas",
"n = 2 → l ≤ 1, but l = 2 is given — impossible"
],
"правило для m<sub>l</sub>": [
"m<sub>l</sub> uchun qoida",
"rule for m<sub>l</sub>"
],
"набор б": [
"b toʻplam",
"set b"
],
"l = 1 → m<sub>l</sub> ∈ {−1; 0; +1}, а дано 2 — нельзя": [
"l = 1 → m<sub>l</sub> ∈ {−1; 0; +1}, berilgan esa 2 — mumkin emas",
"l = 1 → m<sub>l</sub> ∈ {−1; 0; +1}, but 2 is given — impossible"
],
"оба набора невозможны": [
"ikkala toʻplam ham mumkin emas",
"both sets are impossible"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
