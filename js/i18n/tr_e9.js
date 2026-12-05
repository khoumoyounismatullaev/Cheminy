/* Переводы (e9): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Образование оксида магния": [
"Magniy oksidining hosil boʻlishi",
"Formation of magnesium oxide"
],
"Покажите образование ионной связи в MgO.": [
"MgO da ionli bogʻ hosil boʻlishini koʻrsating.",
"Show the formation of the ionic bond in MgO."
],
"схема": [
"sxema",
"scheme"
],
"магний отдаёт два электрона": [
"magniy ikki elektron beradi",
"magnesium gives up two electrons"
],
"кислород принимает два": [
"kislorod ikkitasini qabul qiladi",
"oxygen accepts two"
],
"ионы притягиваются": [
"ionlar tortishadi",
"the ions attract each other"
],
"MgO — ионное соединение; заряды 2+ и 2− делают его очень тугоплавким": [
"MgO — ionli birikma; 2+ va 2− zaryadlar uni juda qiyin suyuqlanuvchan qiladi",
"MgO is an ionic compound; the 2+ and 2− charges give it a very high melting point"
],
"Ионная или ковалентная": [
"Ionli yoki kovalent",
"Ionic or covalent"
],
"Определите тип связи в KF и HF по разности ЭО.": [
"KF va HF dagi bogʻ turini EM farqi boʻyicha aniqlang.",
"Determine the bond type in KF and HF from the difference in EN."
],
"ЭО(F) = 4,0": [
"EM(F) = 4,0",
"EN(F) = 4.0"
],
"ЭО(K) = 0,8": [
"EM(K) = 0,8",
"EN(K) = 0.8"
],
"ЭО(H) = 2,1": [
"EM(H) = 2,1",
"EN(H) = 2.1"
],
"тип связи": [
"bogʻ turi",
"bond type"
],
"ΔЭО = 4,0 − 0,8 = 3,2 ≥ 1,7 → ионная": [
"ΔEM = 4,0 − 0,8 = 3,2 ≥ 1,7 → ionli",
"ΔEN = 4.0 − 0.8 = 3.2 ≥ 1.7 → ionic"
],
"ΔЭО = 4,0 − 2,1 = 1,9": [
"ΔEM = 4,0 − 2,1 = 1,9",
"ΔEN = 4.0 − 2.1 = 1.9"
],
"H — неметалл, HF — молекулярное вещество (газ)": [
"H — nometall, HF — molekulyar modda (gaz)",
"H is a non-metal; HF is a molecular substance (gas)"
],
"ковалентная сильно полярная": [
"kovalent kuchli qutbli",
"strongly polar covalent"
],
"KF — ионная; HF — ковалентная полярная": [
"KF — ionli; HF — kovalent qutbli",
"KF is ionic; HF is polar covalent"
],
"Сколько электронов в ионах": [
"Ionlarda nechta elektron bor",
"How many electrons are in the ions"
],
"Сколько электронов в ионах Na₂O и какой ион меньше?": [
"Na₂O ionlarida nechta elektron bor va qaysi ion kichikroq?",
"How many electrons are in the ions of Na₂O, and which ion is smaller?"
],
"ē, размер ионов": [
"ē, ionlar oʻlchami",
"ē, size of the ions"
],
"изоэлектронные ионы: меньше тот, у кого больше Z": [
"izoelektron ionlar: Z i kattarogʻi kichikroq",
"isoelectronic ions: the one with the larger Z is smaller"
],
"все ионы по 10 ē (как у Ne); Na⁺ меньше O²⁻": [
"barcha ionlarda 10 tadan ē (Ne dagidek); Na⁺ O²⁻ dan kichik",
"all ions have 10 ē (like Ne); Na⁺ is smaller than O²⁻"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
