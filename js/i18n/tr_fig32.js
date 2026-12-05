/* Переводы (fig32): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Каждые 10 °C — скорость ×γ.": [
"Har 10 °C da — tezlik ×γ.",
"Every 10 °C — the rate ×γ."
],
"обычно 2–4": [
"odatda 2–4",
"usually 2–4"
],
"Температурный коэффициент.": [
"Harorat koeffitsiyenti.",
"Temperature coefficient."
],
"Формула Вант-Гоффа.": [
"Vant-Goff formulasi.",
"The van 't Hoff formula."
],
"красная: t₁": [
"qizil: t₁",
"red: t₁"
],
"зелёная: t₁ + 10": [
"yashil: t₁ + 10",
"green: t₁ + 10"
],
"правее Ea —": [
"Ea dan oʻngda —",
"to the right of Ea —"
],
"больше": [
"koʻproq",
"more"
],
"Нагрев увеличивает долю активных молекул.": [
"Qizdirish aktiv molekulalar ulushini oshiradi.",
"Heating increases the fraction of active molecules."
],
"охлаждение": [
"sovutish",
"cooling"
],
"Охлаждение замедляет реакцию.": [
"Sovutish reaksiyani sekinlashtiradi.",
"Cooling slows the reaction."
],
"Нагрев на 30 °C при γ = 2.": [
"γ = 2 da 30 °C ga qizdirish.",
"Heating by 30 °C with γ = 2."
],
"Охлаждение: отрицательная степень.": [
"Sovutish: manfiy daraja.",
"Cooling: a negative exponent."
],
"80 мин": [
"80 min",
"80 min"
],
"время ÷γ": [
"vaqt ÷γ",
"time ÷γ"
],
"Время реакции уменьшается при нагреве.": [
"Qizdirilganda reaksiya vaqti kamayadi.",
"The reaction time decreases on heating."
],
"Нахождение γ.": [
"γ ni topish.",
"Finding γ."
],
"Нахождение температуры.": [
"Haroratni topish.",
"Finding the temperature."
],
"Нецелое число десятков.": [
"Oʻnliklar soni butun emas.",
"A non-integer number of tens."
],
"Температура и концентрация вместе.": [
"Harorat va konsentratsiya birga.",
"Temperature and concentration together."
],
"ферменты:": [
"fermentlar:",
"enzymes:"
],
"выше ~45 °C": [
"~45 °C dan yuqorida",
"above ~45 °C"
],
"скорость падает": [
"tezlik pasayadi",
"the rate falls"
],
"Границы правила: ферменты.": [
"Qoida chegaralari: fermentlar.",
"Limits of the rule: enzymes."
],
"γ = 3: за 30 °C скорость ×27.": [
"γ = 3: 30 °C da tezlik ×27.",
"γ = 3: over 30 °C the rate ×27."
],
"50 °C: 2 мин": [
"50 °C: 2 min",
"50 °C: 2 min"
],
"20 °C: 16 мин": [
"20 °C: 16 min",
"20 °C: 16 min"
],
"Время при охлаждении.": [
"Sovutishdagi vaqt.",
"Time on cooling."
],
"До какой температуры нагреть.": [
"Qaysi haroratgacha qizdirish kerak.",
"To what temperature to heat."
],
"1884 — правило": [
"1884 — qoida",
"1884 — the rule"
],
"1901 — первая Нобелевская премия по химии": [
"1901 — kimyo boʻyicha birinchi Nobel mukofoti",
"1901 — the first Nobel Prize in Chemistry"
],
"Я. Вант-Гофф": [
"Ya. Vant-Goff",
"J. van 't Hoff"
],
"Якоб Вант-Гофф.": [
"Yakob Vant-Goff.",
"Jacobus van 't Hoff."
],
"обмен веществ": [
"moddalar almashinuvi",
"metabolism"
],
"быстрее": [
"tezroq",
"faster"
],
"Температура тела и скорость реакций.": [
"Tana harorati va reaksiyalar tezligi.",
"Body temperature and reaction rates."
],
"≈ 28 мин": [
"≈ 28 min",
"≈ 28 min"
],
"горы: вода": [
"togʻ: suv",
"mountains: water"
],
"кипит ниже": [
"pastroqda qaynaydi",
"boils at a lower temperature"
],
"Варка яйца в горах дольше.": [
"Togʻda tuxum uzoqroq pishadi.",
"An egg takes longer to cook in the mountains."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
