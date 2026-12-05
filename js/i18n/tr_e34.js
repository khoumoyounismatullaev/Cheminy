/* Переводы (e34): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Как повысить выход SO₃": [
"SO₃ unumini qanday oshirish",
"How to increase the yield of SO₃"
],
"2SO₂ + O₂ ⇄ 2SO₃ + Q. Как сместить равновесие вправо?": [
"2SO₂ + O₂ ⇄ 2SO₃ + Q. Muvozanatni oʻngga qanday siljitish mumkin?",
"2SO₂ + O₂ ⇄ 2SO₃ + Q. How can the equilibrium be shifted to the right?"
],
"3 моль газов → 2 моль": [
"3 mol gaz → 2 mol",
"3 mol of gas → 2 mol"
],
"реакция экзотермическая": [
"reaksiya ekzotermik",
"the reaction is exothermic"
],
"давление: справа меньше молей газа": [
"bosim: oʻngda gaz mollari kamroq",
"pressure: fewer moles of gas on the right"
],
"повысить p": [
"p ni oshirish",
"raise p"
],
"температура: прямая реакция идёт с выделением теплоты": [
"harorat: toʻgʻri reaksiya issiqlik ajralishi bilan boradi",
"temperature: the forward reaction releases heat"
],
"понизить t": [
"t ni pasaytirish",
"lower t"
],
"добавить O₂, отводить SO₃": [
"O₂ qoʻshish, SO₃ ni chiqarib turish",
"add O₂, remove SO₃"
],
"катализатор V₂O₅": [
"V₂O₅ katalizatori",
"V₂O₅ catalyst"
],
"только ускоряет, равновесие не сдвигает": [
"faqat tezlashtiradi, muvozanatni siljitmaydi",
"only speeds it up, does not shift the equilibrium"
],
"повысить давление, понизить температуру, добавить O₂, выводить SO₃": [
"bosimni oshirish, haroratni pasaytirish, O₂ qoʻshish, SO₃ ni chiqarish",
"raise the pressure, lower the temperature, add O₂, remove SO₃"
],
"Разложение известняка": [
"Ohaktoshning parchalanishi",
"Decomposition of limestone"
],
"CaCO₃ ⇄ CaO + CO₂ − Q. Что способствует разложению?": [
"CaCO₃ ⇄ CaO + CO₂ − Q. Parchalanishga nima yordam beradi?",
"CaCO₃ ⇄ CaO + CO₂ − Q. What favours decomposition?"
],
"эндотермическая": [
"endotermik",
"endothermic"
],
"газ только справа": [
"gaz faqat oʻngda",
"gas only on the right"
],
"поглощение теплоты": [
"issiqlik yutilishi",
"heat is absorbed"
],
"нагревание сдвигает вправо": [
"qizdirish oʻngga siljitadi",
"heating shifts it to the right"
],
"справа газ": [
"oʻngda gaz",
"gas on the right"
],
"понижение давления и удаление CO₂ — вправо": [
"bosimni pasaytirish va CO₂ ni chiqarish — oʻngga",
"lowering the pressure and removing CO₂ — to the right"
],
"твёрдые CaCO₃ и CaO": [
"qattiq CaCO₃ va CaO",
"solid CaCO₃ and CaO"
],
"их добавление не влияет": [
"ularni qoʻshish taʼsir qilmaydi",
"adding them has no effect"
],
"нагрев, низкое давление, удаление CO₂": [
"qizdirish, past bosim, CO₂ ni chiqarish",
"heating, low pressure, removing CO₂"
],
"Как меняется окраска смеси при нагревании и при сжатии?": [
"Qizdirilganda va siqilganda aralashma rangi qanday oʻzgaradi?",
"How does the colour of the mixture change on heating and on compression?"
],
"NO₂ бурый": [
"NO₂ qoʻngʻir",
"NO₂ is brown"
],
"N₂O₄ бесцветный": [
"N₂O₄ rangsiz",
"N₂O₄ is colourless"
],
"экзотермическая": [
"ekzotermik",
"exothermic"
],
"окраска": [
"rang",
"colour"
],
"нагревание — сдвиг в сторону эндотермической (влево)": [
"qizdirish — endotermik tomonga (chapga) siljish",
"heating — shift towards the endothermic side (left)"
],
"больше NO₂ → темнеет": [
"NO₂ koʻproq → qorayadi",
"more NO₂ → darker"
],
"сжатие: справа меньше молей газа": [
"siqish: oʻngda gaz mollari kamroq",
"compression: fewer moles of gas on the right"
],
"сначала темнеет (растёт [NO₂]), затем светлеет — сдвиг вправо": [
"avval qorayadi ([NO₂] ortadi), keyin ochiladi — oʻngga siljish",
"first darkens ([NO₂] increases), then lightens — shift to the right"
],
"при нагревании темнеет; при сжатии сначала темнеет, потом светлеет": [
"qizdirilganda qorayadi; siqilganda avval qorayadi, keyin ochiladi",
"darkens on heating; on compression it first darkens, then lightens"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
