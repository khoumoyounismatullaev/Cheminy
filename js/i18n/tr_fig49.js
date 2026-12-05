/* Переводы (fig49): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"слабый": [
"kuchsiz",
"weak"
],
"электролит +": [
"elektrolit +",
"electrolyte +"
],
"смена среды": [
"muhit oʻzgarishi",
"change of medium"
],
"Гидролиз — взаимодействие ионов соли с водой.": [
"Gidroliz — tuz ionlarining suv bilan oʻzaro taʼsiri.",
"Hydrolysis is the interaction of salt ions with water."
],
"Гидролиз по катиону: кислая среда.": [
"Kation boʻyicha gidroliz: kislotali muhit.",
"Hydrolysis by cation: acidic medium."
],
"ф/ф": [
"f/f",
"phph"
],
"Гидролиз по аниону: щелочная среда.": [
"Anion boʻyicha gidroliz: ishqoriy muhit.",
"Hydrolysis by anion: alkaline medium."
],
"Соли сильных кислот и оснований не гидролизуются.": [
"Kuchli kislota va asos tuzlari gidrolizlanmaydi.",
"Salts of strong acids and bases do not hydrolyse."
],
"Необратимый гидролиз: осадок и газ.": [
"Qaytmas gidroliz: choʻkma va gaz.",
"Irreversible hydrolysis: a precipitate and a gas."
],
"основание?": [
"asos?",
"base?"
],
"кислота?": [
"kislota?",
"acid?"
],
"слабое → по катиону": [
"kuchsiz → kation boʻyicha",
"weak → by cation"
],
"слабая → по аниону": [
"kuchsiz → anion boʻyicha",
"weak → by anion"
],
"Разложите соль на основание и кислоту.": [
"Tuzni asos va kislotaga ajrating.",
"Split the salt into a base and an acid."
],
"обычно идёт только I ступень": [
"odatda faqat I bosqich boradi",
"usually only step I occurs"
],
"Ступенчатый гидролиз карбоната натрия.": [
"Natriy karbonatning bosqichli gidrolizi.",
"Stepwise hydrolysis of sodium carbonate."
],
"Совместный гидролиз.": [
"Birgalikdagi gidroliz.",
"Mutual hydrolysis."
],
"одноимённый продукт ↓": [
"bir nomli mahsulot ↓",
"common product ↓"
],
"смещение равновесия гидролиза": [
"gidroliz muvozanatining siljishi",
"shift of the hydrolysis equilibrium"
],
"Факторы, влияющие на гидролиз.": [
"Gidrolizga taʼsir qiluvchi omillar.",
"Factors affecting hydrolysis."
],
"газы": [
"gazlar",
"gases"
],
"Бинарные соединения разлагаются водой.": [
"Binar birikmalar suv bilan parchalanadi.",
"Binary compounds are decomposed by water."
],
"Гидролиз сложного эфира.": [
"Murakkab efir gidrolizi.",
"Hydrolysis of an ester."
],
"Среда растворов солей.": [
"Tuz eritmalari muhiti.",
"The medium of salt solutions."
],
"15 г Al₂S₃": [
"15 g Al₂S₃",
"15 g Al₂S₃"
],
"Al(OH)₃ 15,6 г": [
"Al(OH)₃ 15,6 g",
"Al(OH)₃ 15.6 g"
],
"H₂S 6,72 л": [
"H₂S 6,72 l",
"H₂S 6.72 L"
],
"Гидролиз сульфида алюминия.": [
"Alyuminiy sulfid gidrolizi.",
"Hydrolysis of aluminium sulfide."
],
"Газы из смеси карбидов.": [
"Karbidlar aralashmasidan gazlar.",
"Gases from a mixture of carbides."
],
"сода": [
"soda",
"soda"
],
"омыляет жиры": [
"yogʻlarni sovunlaydi",
"saponifies fats"
],
"Щелочная среда раствора соды.": [
"Soda eritmasining ishqoriy muhiti.",
"The alkaline medium of a soda solution."
],
"хлопья Al(OH)₃": [
"Al(OH)₃ parchalari",
"flakes of Al(OH)₃"
],
"Очистка воды солями алюминия.": [
"Alyuminiy tuzlari bilan suvni tozalash.",
"Water treatment with aluminium salts."
],
"C₂H₂ — яркое пламя": [
"C₂H₂ — yorqin alanga",
"C₂H₂ — a bright flame"
],
"Карбидная лампа.": [
"Karbid chirogʻi.",
"A carbide lamp."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
