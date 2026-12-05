/* Переводы (e46): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Сколько ионов дают соли": [
"Tuzlar nechta ion beradi",
"How many ions salts give"
],
"Сколько ионов дают 1 формульная единица (NH₄)₂Cr₂O₇ и 3 — Bi(NO₃)₃?": [
"1 formula birligi (NH₄)₂Cr₂O₇ va 3 ta Bi(NO₃)₃ nechta ion beradi?",
"How many ions do 1 formula unit of (NH₄)₂Cr₂O₇ and 3 of Bi(NO₃)₃ give?"
],
"дихромат аммония": [
"ammoniy dixromat",
"ammonium dichromate"
],
"→ 2NH₄⁺ + Cr₂O₇²⁻ = 3 иона": [
"→ 2NH₄⁺ + Cr₂O₇²⁻ = 3 ion",
"→ 2NH₄⁺ + Cr₂O₇²⁻ = 3 ions"
],
"нитрат висмута": [
"vismut nitrat",
"bismuth nitrate"
],
"→ Bi³⁺ + 3NO₃⁻ = 4 иона, ×3 = 12": [
"→ Bi³⁺ + 3NO₃⁻ = 4 ion, ×3 = 12",
"→ Bi³⁺ + 3NO₃⁻ = 4 ions, ×3 = 12"
],
"15 ионов": [
"15 ion",
"15 ions"
],
"Частицы в растворе H₃PO₄": [
"H₃PO₄ eritmasidagi zarrachalar",
"Particles in a H₃PO₄ solution"
],
"Какие частицы есть в растворе фосфорной кислоты и каких больше?": [
"Fosfat kislota eritmasida qanday zarrachalar bor va qaysilari koʻproq?",
"What particles are in a phosphoric acid solution, and which are most abundant?"
],
"H₃PO₄ — кислота средней силы, три ступени": [
"H₃PO₄ — oʻrtacha kuchli kislota, uch bosqich",
"H₃PO₄ is a medium-strength acid with three steps"
],
"частицы": [
"zarrachalar",
"particles"
],
"ступень 1 (заметная)": [
"1-bosqich (sezilarli)",
"step 1 (noticeable)"
],
"ступени 2 и 3 (слабые)": [
"2- va 3-bosqichlar (kuchsiz)",
"steps 2 and 3 (weak)"
],
"больше всего молекул H₃PO₄, из ионов — H⁺ и H₂PO₄⁻": [
"eng koʻpi H₃PO₄ molekulalari, ionlardan — H⁺ va H₂PO₄⁻",
"H₃PO₄ molecules are the most abundant; of the ions, H⁺ and H₂PO₄⁻"
],
"меньше всего PO₄³⁻": [
"eng kami PO₄³⁻",
"PO₄³⁻ is the least abundant"
],
"H₃PO₄, H⁺, H₂PO₄⁻, HPO₄²⁻, PO₄³⁻; меньше всего PO₄³⁻": [
"H₃PO₄, H⁺, H₂PO₄⁻, HPO₄²⁻, PO₄³⁻; eng kami PO₄³⁻",
"H₃PO₄, H⁺, H₂PO₄⁻, HPO₄²⁻, PO₄³⁻; PO₄³⁻ is the least"
],
"Ион H₂PO₄⁻": [
"H₂PO₄⁻ ioni",
"The H₂PO₄⁻ ion"
],
"Где ион H₂PO₄⁻ образуется на первой ступени диссоциации?": [
"H₂PO₄⁻ ioni qayerda dissotsilanishning birinchi bosqichida hosil boʻladi?",
"Where does the H₂PO₄⁻ ion form in the first step of dissociation?"
],
"кислая соль, сильная первая ступень": [
"nordon tuz, kuchli birinchi bosqich",
"an acid salt, strong first step"
],
"у H₃PO₄ и у NaH₂PO₄": [
"H₃PO₄ da va NaH₂PO₄ da",
"in H₃PO₄ and in NaH₂PO₄"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
