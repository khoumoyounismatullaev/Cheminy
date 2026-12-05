/* Переводы (e18): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Определите тип решётки": [
"Panjara turini aniqlang",
"Identify the lattice type"
],
"Определите тип кристаллической решётки: KCl, I₂, SiO₂, Cu, C₁₂H₂₂O₁₁.": [
"Kristall panjara turini aniqlang: KCl, I₂, SiO₂, Cu, C₁₂H₂₂O₁₁.",
"Identify the type of crystal lattice: KCl, I₂, SiO₂, Cu, C₁₂H₂₂O₁₁."
],
"тип решётки": [
"panjara turi",
"lattice type"
],
"KCl — ионная": [
"KCl — ionli",
"KCl — ionic"
],
"простое вещество неметалла, возгоняется": [
"nometallning oddiy moddasi, sublimatsiyalanadi",
"an elemental non-metal, sublimes"
],
"I₂ — молекулярная": [
"I₂ — molekulyar",
"I₂ — molecular"
],
"кварц, очень твёрдый": [
"kvars, juda qattiq",
"quartz, very hard"
],
"SiO₂ — атомная": [
"SiO₂ — atomli",
"SiO₂ — atomic (covalent network)"
],
"Cu — металлическая": [
"Cu — metall",
"Cu — metallic"
],
"органическое, легко плавится": [
"organik, oson suyuqlanadi",
"organic, melts easily"
],
"сахар — молекулярная": [
"shakar — molekulyar",
"sugar — molecular"
],
"ионная, молекулярная, атомная, металлическая, молекулярная": [
"ionli, molekulyar, atomli, metall, molekulyar",
"ionic, molecular, atomic, metallic, molecular"
],
"Почему CO₂ газ, а SiO₂ твёрдый": [
"Nega CO₂ gaz, SiO₂ esa qattiq",
"Why CO₂ is a gas but SiO₂ is a solid"
],
"Почему CO₂ при обычных условиях газ, а SiO₂ — твёрдое вещество?": [
"Nega oddiy sharoitda CO₂ gaz, SiO₂ esa qattiq modda?",
"Why is CO₂ a gas under ordinary conditions while SiO₂ is a solid?"
],
"CO₂: отдельные молекулы O=C=O": [
"CO₂: alohida O=C=O molekulalari",
"CO₂: separate O=C=O molecules"
],
"молекулярная решётка, слабые межмолекулярные силы": [
"molekulyar panjara, kuchsiz molekulalararo kuchlar",
"molecular lattice, weak intermolecular forces"
],
"SiO₂: каждый Si связан с 4 O, все атомы в одной сетке": [
"SiO₂: har bir Si 4 ta O bilan bogʻlangan, barcha atomlar bitta toʻrda",
"SiO₂: each Si is bonded to 4 O, all atoms in one network"
],
"атомная решётка": [
"atomli panjara",
"atomic lattice"
],
"чтобы расплавить кварц": [
"kvarsni suyuqlantirish uchun",
"to melt quartz"
],
"нужно рвать ковалентные связи": [
"kovalent bogʻlarni uzish kerak",
"covalent bonds must be broken"
],
"разные решётки: молекулярная у CO₂, атомная у SiO₂": [
"panjaralar turlicha: CO₂ da molekulyar, SiO₂ da atomli",
"different lattices: molecular in CO₂, atomic in SiO₂"
],
"Вещество по описанию": [
"Tavsif boʻyicha modda",
"A substance from its description"
],
"Вещество белое, плавится при 801 °C, растворяется в воде, раствор проводит ток, кристалл — нет. Какая решётка?": [
"Modda oq, 801 °C da suyuqlanadi, suvda eriydi, eritmasi tok oʻtkazadi, kristali — yoʻq. Panjara qanday?",
"A substance is white, melts at 801 °C, dissolves in water; its solution conducts current but the crystal does not. What is the lattice?"
],
"t<sub>пл</sub> = 801 °C": [
"t<sub>suyuq</sub> = 801 °C",
"t<sub>m</sub> = 801 °C"
],
"растворимо": [
"eriydi",
"soluble"
],
"раствор проводит ток": [
"eritma tok oʻtkazadi",
"the solution conducts current"
],
"высокая t<sub>пл</sub>, растворимость в воде": [
"yuqori t<sub>suyuq</sub>, suvda eruvchanlik",
"high t<sub>m</sub>, solubility in water"
],
"признаки ионного кристалла": [
"ionli kristall belgilari",
"signs of an ionic crystal"
],
"ток проводят только раствор и расплав": [
"tokni faqat eritma va suyuqlanma oʻtkazadi",
"only the solution and the melt conduct current"
],
"ионы подвижны лишь в растворе": [
"ionlar faqat eritmada harakatchan",
"ions are mobile only in solution"
],
"ионная решётка (например, NaCl)": [
"ionli panjara (masalan, NaCl)",
"ionic lattice (e.g. NaCl)"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
