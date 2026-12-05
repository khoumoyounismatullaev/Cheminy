/* Переводы (e43): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Тип системы по размеру частиц": [
"Zarrachalar oʻlchami boʻyicha sistema turi",
"Type of system from particle size"
],
"Определите тип системы: частицы 0,5 нм; частицы Fe(OH)₃ 200 нм; раствор белка.": [
"Sistema turini aniqlang: zarrachalar 0,5 nm; Fe(OH)₃ zarrachalari 200 nm; oqsil eritmasi.",
"Identify the type of system: particles of 0.5 nm; Fe(OH)₃ particles of 200 nm; a protein solution."
],
"0,5 нм": [
"0,5 nm",
"0.5 nm"
],
"200 нм": [
"200 nm",
"200 nm"
],
"белок": [
"oqsil",
"protein"
],
"меньше 1 нм": [
"1 nm dan kichik",
"smaller than 1 nm"
],
"истинный раствор": [
"chin eritma",
"true solution"
],
"больше 100 нм": [
"100 nm dan katta",
"larger than 100 nm"
],
"грубодисперсная (суспензия)": [
"dagʻal dispers (suspenziya)",
"coarse dispersion (suspension)"
],
"1–100 нм, макромолекулы белка": [
"1–100 nm, oqsil makromolekulalari",
"1–100 nm, protein macromolecules"
],
"коллоидный раствор": [
"kolloid eritma",
"colloidal solution"
],
"истинный, суспензия, коллоидный": [
"chin, suspenziya, kolloid",
"true, suspension, colloidal"
],
"Заряд гранулы": [
"Granula zaryadi",
"Charge of the granule"
],
"Золь AgI получен при избытке AgNO₃. Каков заряд гранулы и лучший коагулянт?": [
"AgI zoli ortiqcha AgNO₃ da olingan. Granula zaryadi va eng yaxshi koagulyant qanday?",
"An AgI sol was prepared with excess AgNO₃. What is the charge of the granule and the best coagulant?"
],
"AgNO₃ в избытке": [
"AgNO₃ ortiqcha",
"AgNO₃ in excess"
],
"заряд, коагулянт": [
"zaryad, koagulyant",
"charge, coagulant"
],
"на ядре AgI адсорбируются ионы избытка": [
"AgI yadrosida ortiqcha ionlar adsorbsiyalanadi",
"ions of the excess reagent are adsorbed on the AgI core"
],
"гранула": [
"granula",
"granule"
],
"коагулирует ион противоположного знака с наибольшим зарядом": [
"eng katta zaryadli qarama-qarshi ishorali ion koagullaydi",
"the oppositely charged ion with the highest charge coagulates it"
],
"гранула положительная; лучший коагулянт — PO₄³⁻": [
"granula musbat; eng yaxshi koagulyant — PO₄³⁻",
"the granule is positive; the best coagulant is PO₄³⁻"
],
"Дисперсная фаза и среда": [
"Dispers faza va muhit",
"Dispersed phase and medium"
],
"Назовите фазу и среду: туман, дым, молоко, пемза.": [
"Faza va muhitni ayting: tuman, tutun, sut, pemza.",
"Name the phase and the medium: fog, smoke, milk, pumice."
],
"туман": [
"tuman",
"fog"
],
"дым": [
"tutun",
"smoke"
],
"молоко": [
"sut",
"milk"
],
"пемза": [
"pemza",
"pumice"
],
"фаза / среда": [
"faza / muhit",
"phase / medium"
],
"жидкость в газе (аэрозоль)": [
"gazdagi suyuqlik (aerozol)",
"liquid in gas (aerosol)"
],
"твёрдое в газе": [
"gazdagi qattiq modda",
"solid in gas"
],
"жидкость в жидкости (эмульсия)": [
"suyuqlikdagi suyuqlik (emulsiya)",
"liquid in liquid (emulsion)"
],
"газ в твёрдом (твёрдая пена)": [
"qattiq jismdagi gaz (qattiq koʻpik)",
"gas in solid (solid foam)"
],
"туман и дым — аэрозоли, молоко — эмульсия, пемза — твёрдая пена": [
"tuman va tutun — aerozollar, sut — emulsiya, pemza — qattiq koʻpik",
"fog and smoke are aerosols, milk is an emulsion, pumice is a solid foam"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
