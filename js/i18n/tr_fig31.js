/* Переводы (fig31): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"«удельная скорость»": [
"«solishtirma tezlik»",
"“specific rate”"
],
"природа": [
"tabiat",
"nature"
],
"меняют k": [
"k ni oʻzgartiradi",
"change k"
],
"концентрация, давление — нет": [
"konsentratsiya, bosim — yoʻq",
"concentration, pressure — no"
],
"От чего зависит k.": [
"k nimaga bogʻliq.",
"What k depends on."
],
"1-й: с⁻¹": [
"1-tartib: s⁻¹",
"1st order: s⁻¹"
],
"2-й: л/(моль·с)": [
"2-tartib: l/(mol·s)",
"2nd order: L/(mol·s)"
],
"3-й: л²/(моль²·с)": [
"3-tartib: l²/(mol²·s)",
"3rd order: L²/(mol²·s)"
],
"Размерность k зависит от порядка.": [
"k ning oʻlchami tartibga bogʻliq.",
"The units of k depend on the order."
],
"экспонента": [
"eksponenta",
"exponential"
],
"Уравнение Аррениуса: k быстро растёт с T.": [
"Arrenius tenglamasi: k T bilan tez ortadi.",
"The Arrhenius equation: k rises rapidly with T."
],
"Период полураспада.": [
"Yarim yemirilish davri.",
"Half-life."
],
"реакция 1": [
"reaksiya 1",
"reaction 1"
],
"реакция 2": [
"reaksiya 2",
"reaction 2"
],
"при равных c": [
"teng c larda",
"at equal c"
],
"быстрее та,": [
"k i katta",
"the one with the larger k"
],
"где k больше": [
"boʻlgani tezroq",
"is faster"
],
"Сравнение реакций по k.": [
"Reaksiyalarni k boʻyicha solishtirish.",
"Comparing reactions by k."
],
"Нахождение k по опыту.": [
"Tajriba boʻyicha k ni topish.",
"Finding k from an experiment."
],
"k та же": [
"k oʻsha",
"k unchanged"
],
"Концентрация меняет v, но не k.": [
"Konsentratsiya v ni oʻzgartiradi, lekin k ni emas.",
"Concentration changes v but not k."
],
"k растёт с температурой.": [
"k harorat bilan ortadi.",
"k increases with temperature."
],
"Ниже Ea — больше k.": [
"Ea past — k katta.",
"Lower Ea — larger k."
],
"опыт 1: 0,1 | 0,1 | 0,002": [
"tajriba 1: 0,1 | 0,1 | 0,002",
"exp. 1: 0.1 | 0.1 | 0.002"
],
"опыт 2: 0,2 | 0,1 | 0,008": [
"tajriba 2: 0,2 | 0,1 | 0,008",
"exp. 2: 0.2 | 0.1 | 0.008"
],
"опыт 3: 0,1 | 0,2 | 0,004": [
"tajriba 3: 0,1 | 0,2 | 0,004",
"exp. 3: 0.1 | 0.2 | 0.004"
],
"Метод начальных скоростей.": [
"Boshlangʻich tezliklar usuli.",
"The method of initial rates."
],
"= моль/(л·с) : (моль/л)³": [
"= mol/(l·s) : (mol/l)³",
"= mol/(L·s) : (mol/L)³"
],
"= л²/(моль²·с)": [
"= l²/(mol²·s)",
"= L²/(mol²·s)"
],
"Проверка размерности.": [
"Oʻlchamni tekshirish.",
"Checking the units."
],
"0 с": [
"0 s",
"0 s"
],
"10 с": [
"10 s",
"10 s"
],
"30 с": [
"30 s",
"30 s"
],
"Первый порядок: каждые t½ остаётся половина.": [
"Birinchi tartib: har t½ da yarmi qoladi.",
"First order: half remains after each t½."
],
"k для 2NO + O₂.": [
"2NO + O₂ uchun k.",
"k for 2NO + O₂."
],
"порядок A: 2": [
"A boʻyicha tartib: 2",
"order in A: 2"
],
"порядок B: 1": [
"B boʻyicha tartib: 1",
"order in B: 1"
],
"Порядок и k по таблице опытов.": [
"Tajribalar jadvali boʻyicha tartib va k.",
"Order and k from a table of experiments."
],
"5 дн.": [
"5 kun",
"5 days"
],
"Три периода полураспада.": [
"Uchta yarim yemirilish davri.",
"Three half-lives."
],
"С. Аррениус: k = A·e^(−Ea/RT)": [
"S. Arrenius: k = A·e^(−Ea/RT)",
"S. Arrhenius: k = A·e^(−Ea/RT)"
],
"Нобелевская премия 1903": [
"Nobel mukofoti 1903",
"Nobel Prize 1903"
],
"Сванте Аррениус.": [
"Svante Arrenius.",
"Svante Arrhenius."
],
"тыс. лет": [
"ming yil",
"thousand years"
],
"t½ ≈ 5730 лет": [
"t½ ≈ 5730 yil",
"t½ ≈ 5730 years"
],
"Радиоуглеродное датирование.": [
"Radiouglerod usulida yoshni aniqlash.",
"Radiocarbon dating."
],
"c лекарства": [
"dori c si",
"c of the drug"
],
"приём каждые t½": [
"har t½ da qabul",
"a dose every t½"
],
"Режим приёма лекарства.": [
"Dori qabul qilish rejimi.",
"Dosing schedule for a medicine."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
