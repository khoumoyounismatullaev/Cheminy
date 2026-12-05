/* Переводы (fig46): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"катион — только H⁺": [
"kation — faqat H⁺",
"cation — only H⁺"
],
"Кислота: из катионов только H⁺.": [
"Kislota: kationlardan faqat H⁺.",
"Acid: the only cation is H⁺."
],
"анион — только OH⁻": [
"anion — faqat OH⁻",
"anion — only OH⁻"
],
"Основание: из анионов только OH⁻.": [
"Asos: anionlardan faqat OH⁻.",
"Base: the only anion is OH⁻."
],
"3 иона": [
"3 ion",
"3 ions"
],
"Соль: катионы металла и анионы кислотного остатка.": [
"Tuz: metall kationlari va kislota qoldigʻi anionlari.",
"Salt: metal cations and acid-residue anions."
],
"Основность кислот.": [
"Kislotalar negizliligi.",
"Basicity of acids."
],
"как основание": [
"asos sifatida",
"as a base"
],
"как кислота": [
"kislota sifatida",
"as an acid"
],
"Амфотерный гидроксид диссоциирует двумя путями.": [
"Amfoter gidroksid ikki yoʻl bilan dissotsilanadi.",
"An amphoteric hydroxide dissociates in two ways."
],
"Ступенчатая диссоциация серной кислоты.": [
"Sulfat kislotaning bosqichli dissotsilanishi.",
"Stepwise dissociation of sulfuric acid."
],
"Ступенчатая диссоциация гидроксида бария.": [
"Bariy gidroksidning bosqichli dissotsilanishi.",
"Stepwise dissociation of barium hydroxide."
],
"Средняя соль: 5 ионов из Al₂(SO₄)₃.": [
"Oʻrta tuz: Al₂(SO₄)₃ dan 5 ion.",
"Normal salt: 5 ions from Al₂(SO₄)₃."
],
"Кислая соль: сначала металл.": [
"Nordon tuz: avval metall.",
"Acid salt: the metal first."
],
"Основная соль: сначала кислотный остаток.": [
"Asosli tuz: avval kislota qoldigʻi.",
"Basic salt: the acid residue first."
],
"Двойная и комплексная соли.": [
"Qoʻsh va kompleks tuzlar.",
"Double and complex salts."
],
"ионов AlCl₃": [
"AlCl₃ ionlari",
"AlCl₃ ions"
],
"для 0,02 М": [
"0,02 M uchun",
"for 0.02 M"
],
"и 0,1 М": [
"va 0,1 M",
"and 0.1 M"
],
"Концентрации ионов сильных электролитов.": [
"Kuchli elektrolitlar ionlari konsentratsiyalari.",
"Ion concentrations of strong electrolytes."
],
"Подсчёт ионов в смеси.": [
"Aralashmadagi ionlarni sanash.",
"Counting ions in a mixture."
],
"много": [
"koʻp",
"many"
],
"мало": [
"kam",
"few"
],
"очень мало": [
"juda kam",
"very few"
],
"Частицы в растворе ортофосфорной кислоты (качественно).": [
"Ortofosfat kislota eritmasidagi zarrachalar (sifat jihatdan).",
"Particles in a phosphoric acid solution (qualitatively)."
],
"Дигидрофосфат-ион на первой ступени.": [
"Birinchi bosqichdagi digidrofosfat ioni.",
"The dihydrogen phosphate ion in the first step."
],
"Аррениус: H⁺ / OH⁻": [
"Arrenius: H⁺ / OH⁻",
"Arrhenius: H⁺ / OH⁻"
],
"Брёнстед: донор / акцептор H⁺": [
"Brensted: H⁺ donori / akseptori",
"Brønsted: H⁺ donor / acceptor"
],
"Две теории кислот и оснований.": [
"Kislota va asoslarning ikki nazariyasi.",
"Two theories of acids and bases."
],
"CN⁻ не освобождается": [
"CN⁻ ajralmaydi",
"CN⁻ is not released"
],
"Прочный комплексный ион.": [
"Mustahkam kompleks ion.",
"A stable complex ion."
],
"Хлорная известь — смешанная соль.": [
"Xlorli ohak — aralash tuz.",
"Bleaching powder is a mixed salt."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
