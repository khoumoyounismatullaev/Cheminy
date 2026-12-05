/* Переводы (fig47): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"[H⁺] = [OH⁻] = 10⁻⁷ моль/л": [
"[H⁺] = [OH⁻] = 10⁻⁷ mol/l",
"[H⁺] = [OH⁻] = 10⁻⁷ mol/L"
],
"1 молекула из 555 000 000": [
"555 000 000 dan 1 molekula",
"1 molecule in 555,000,000"
],
"Диссоциация воды.": [
"Suvning dissotsilanishi.",
"Dissociation of water."
],
"Ионное произведение воды постоянно.": [
"Suvning ion koʻpaytmasi doimiy.",
"The ionic product of water is constant."
],
"нейтрально": [
"neytral",
"neutral"
],
"Шкала pH.": [
"pH shkalasi.",
"The pH scale."
],
"Кислая, нейтральная и щелочная среда.": [
"Kislotali, neytral va ishqoriy muhit.",
"Acidic, neutral and alkaline media."
],
"кисл.": [
"kisl.",
"acid."
],
"нейтр.": [
"neytr.",
"neutr."
],
"щел.": [
"ishq.",
"alk."
],
"ф/ф": [
"f/f",
"phph"
],
"м/о": [
"m/o",
"m/o"
],
"Окраска индикаторов.": [
"Indikatorlar rangi.",
"Indicator colours."
],
"0,05 М H₂SO₄": [
"0,05 M H₂SO₄",
"0.05 M H₂SO₄"
],
"pH сильной кислоты.": [
"Kuchli kislotaning pH i.",
"pH of a strong acid."
],
"0,005 М NaOH": [
"0,005 M NaOH",
"0.005 M NaOH"
],
"pH щёлочи через pOH.": [
"pOH orqali ishqorning pH i.",
"pH of an alkali via pOH."
],
"HCl 0,1 М": [
"HCl 0,1 M",
"HCl 0.1 M"
],
"CH₃COOH 0,1 М": [
"CH₃COOH 0,1 M",
"CH₃COOH 0.1 M"
],
"Слабая кислота той же концентрации имеет больший pH.": [
"Xuddi shu konsentratsiyadagi kuchsiz kislotaning pH i kattaroq.",
"A weak acid of the same concentration has a higher pH."
],
"Разбавление сильной кислоты в 10 раз повышает pH на 1.": [
"Kuchli kislotani 10 marta suyultirish pH ni 1 ga oshiradi.",
"Diluting a strong acid 10 times raises the pH by 1."
],
"0,02 моль H⁺": [
"0,02 mol H⁺",
"0.02 mol H⁺"
],
"− 0,01 моль OH⁻": [
"− 0,01 mol OH⁻",
"− 0.01 mol OH⁻"
],
"0,01 моль / 0,2 л": [
"0,01 mol / 0,2 l",
"0.01 mol / 0.2 L"
],
"Смешивание кислоты и щёлочи.": [
"Kislota va ishqorni aralashtirish.",
"Mixing an acid and an alkali."
],
"желудок": [
"oshqozon",
"stomach"
],
"лимон": [
"limon",
"lemon"
],
"кофе": [
"qahva",
"coffee"
],
"дождь": [
"yomgʻir",
"rain"
],
"кровь": [
"qon",
"blood"
],
"мыло": [
"sovun",
"soap"
],
"нашатырь": [
"novshadil spirti",
"household ammonia"
],
"pH знакомых жидкостей.": [
"Tanish suyuqliklarning pH i.",
"pH of familiar liquids."
],
"Сравнение pH растворов.": [
"Eritmalar pH ini solishtirish.",
"Comparing the pH of solutions."
],
"100 мл, pH 1": [
"100 ml, pH 1",
"100 mL, pH 1"
],
"+ 900 мл": [
"+ 900 ml",
"+ 900 mL"
],
"1 л, pH 2": [
"1 l, pH 2",
"1 L, pH 2"
],
"Разбавление в 10 раз: pH с 1 до 2.": [
"10 marta suyultirish: pH 1 dan 2 ga.",
"Diluting 10 times: pH from 1 to 2."
],
"1 М HCl": [
"1 M HCl",
"1 M HCl"
],
"1 М NaOH": [
"1 M NaOH",
"1 M NaOH"
],
"Крайние значения pH.": [
"pH ning chekka qiymatlari.",
"Extreme pH values."
],
"кровь: узкий коридор pH": [
"qon: tor pH yoʻlagi",
"blood: a narrow pH corridor"
],
"pH крови.": [
"Qon pH i.",
"Blood pH."
],
"Кислотные дожди.": [
"Kislotali yomgʻirlar.",
"Acid rain."
],
"кислая почва": [
"kislotali tuproq",
"acidic soil"
],
"щелочная почва": [
"ishqoriy tuproq",
"alkaline soil"
],
"Гортензии меняют цвет от pH почвы.": [
"Gortenziyalar tuproq pH iga qarab rangini oʻzgartiradi.",
"Hydrangeas change colour with soil pH."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
