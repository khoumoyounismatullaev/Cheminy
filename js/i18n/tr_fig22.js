/* Переводы (fig22): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"H₂ + O₂ (горение)": [
"H₂ + O₂ (yonish)",
"H₂ + O₂ (combustion)"
],
"всегда": [
"doimo",
"always"
],
"Способ получения разный, состав один.": [
"Olish usuli turlicha, tarkibi bitta.",
"Different preparation, one composition."
],
"Массовая доля кислорода в воде.": [
"Suvdagi kislorodning massa ulushi.",
"Mass fraction of oxygen in water."
],
"Массовое отношение элементов в воде.": [
"Suvdagi elementlarning massa nisbati.",
"Mass ratio of the elements in water."
],
"разные вещества,": [
"turli moddalar,",
"different substances,"
],
"одна простейшая": [
"eng oddiy formula bitta",
"one simplest formula"
],
"Простейшая формула.": [
"Eng oddiy formula.",
"The simplest formula."
],
"От простейшей к истинной формуле.": [
"Eng oddiydan haqiqiy formulaga.",
"From the simplest to the true formula."
],
"сумма долей = 100%": [
"ulushlar yigʻindisi = 100%",
"sum of fractions = 100%"
],
"Массовые доли элементов в H₂SO₄.": [
"H₂SO₄ dagi elementlarning massa ulushlari.",
"Mass fractions of the elements in H₂SO₄."
],
"в 10 г Fe₂O₃: 7 г Fe и 3 г O": [
"10 g Fe₂O₃ da: 7 g Fe va 3 g O",
"in 10 g Fe₂O₃: 7 g Fe and 3 g O"
],
"Массовое отношение в Fe₂O₃.": [
"Fe₂O₃ dagi massa nisbati.",
"Mass ratio in Fe₂O₃."
],
"Вывод формулы по массовым долям.": [
"Massa ulushlari boʻyicha formula chiqarish.",
"Deriving a formula from mass fractions."
],
"Дробные отношения приводят к целым.": [
"Kasr nisbatlar butun sonlarga keltiriladi.",
"Fractional ratios are converted to whole numbers."
],
"Истинная формула глюкозы.": [
"Glyukozaning haqiqiy formulasi.",
"The true formula of glucose."
],
"ЭO₂: ω(O) = 50%": [
"ЭO₂: ω(O) = 50%",
"EO₂: ω(O) = 50%"
],
"Элемент по массовой доле кислорода.": [
"Kislorod massa ulushi boʻyicha element.",
"An element from the mass fraction of oxygen."
],
"Формула по продуктам сгорания.": [
"Yonish mahsulotlari boʻyicha formula.",
"Formula from combustion products."
],
"Формула кристаллогидрата.": [
"Kristallogidrat formulasi.",
"Formula of a crystal hydrate."
],
"Массовая доля азота в удобрениях.": [
"Oʻgʻitlardagi azotning massa ulushi.",
"Mass fraction of nitrogen in fertilisers."
],
"Оксид азота по массовому отношению.": [
"Massa nisbati boʻyicha azot oksidi.",
"A nitrogen oxide from the mass ratio."
],
"Углеводород по составу и плотности.": [
"Tarkib va zichlik boʻyicha uglevodorod.",
"A hydrocarbon from composition and density."
],
"Пруст: постоянен": [
"Prust: doimiy",
"Proust: constant"
],
"Бертолле: переменен": [
"Bertolle: oʻzgaruvchan",
"Berthollet: variable"
],
"Спор о составе веществ.": [
"Moddalar tarkibi haqidagi bahs.",
"The dispute over the composition of substances."
],
"дальтониды": [
"daltonidlar",
"daltonides"
],
"бертоллиды": [
"bertollidlar",
"berthollides"
],
"Fe₀,₉₅O, сплавы": [
"Fe₀,₉₅O, qotishmalar",
"Fe₀.₉₅O, alloys"
],
"Вещества постоянного и переменного состава.": [
"Doimiy va oʻzgaruvchan tarkibli moddalar.",
"Substances of constant and variable composition."
],
"анализатор": [
"analizator",
"analyser"
],
"1–2 мг": [
"1–2 mg",
"1–2 mg"
],
"Элементный анализ сегодня.": [
"Bugungi element tahlili.",
"Elemental analysis today."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
