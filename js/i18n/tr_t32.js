/* Переводы (t32): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"во сколько раз ускоряется реакция при нагревании": [
"qizdirilganda reaksiya necha marta tezlashadi",
"how many times a reaction speeds up when heated"
],
"при повышении температуры на каждые 10 °C скорость большинства реакций увеличивается в 2–4 раза (Я. Вант-Гофф, 1884).": [
"harorat har 10 °C ga oshirilganda koʻpchilik reaksiyalar tezligi 2–4 marta ortadi (Y. Vant-Goff, 1884).",
"for every 10 °C rise in temperature the rate of most reactions increases 2–4 times (J. van ’t Hoff, 1884)."
],
"Температурный коэффициент γ": [
"Harorat koeffitsienti γ",
"Temperature coefficient γ"
],
"число, показывающее, во сколько раз растёт скорость при нагревании на 10 °C: γ = v<sub>t+10</sub> / v<sub>t</sub>. Обычно γ = 2–4.": [
"10 °C ga qizdirilganda tezlik necha marta ortishini koʻrsatuvchi son: γ = v<sub>t+10</sub> / v<sub>t</sub>. Odatda γ = 2–4.",
"a number showing how many times the rate grows on heating by 10 °C: γ = v<sub>t+10</sub> / v<sub>t</sub>. Usually γ = 2–4."
],
"Формула Вант-Гоффа": [
"Vant-Goff formulasi",
"Van ’t Hoff’s formula"
],
"v<sub>2</sub> = v<sub>1</sub> · γ<sup>(t<sub>2</sub> − t<sub>1</sub>)/10</sup>. Так же меняются константа скорости: k<sub>2</sub> = k<sub>1</sub> · γ<sup>Δt/10</sup>, а время реакции — обратно: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>.": [
"v<sub>2</sub> = v<sub>1</sub> · γ<sup>(t<sub>2</sub> − t<sub>1</sub>)/10</sup>. Tezlik konstantasi ham shunday oʻzgaradi: k<sub>2</sub> = k<sub>1</sub> · γ<sup>Δt/10</sup>, reaksiya vaqti esa teskari: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>.",
"v<sub>2</sub> = v<sub>1</sub> · γ<sup>(t<sub>2</sub> − t<sub>1</sub>)/10</sup>. The rate constant changes in the same way: k<sub>2</sub> = k<sub>1</sub> · γ<sup>Δt/10</sup>, and the reaction time inversely: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>."
],
"Причина ускорения": [
"Tezlashish sababi",
"Reason for the speed-up"
],
"при нагревании растёт доля активных молекул с энергией не ниже E<sub>a</sub>. Само число столкновений растёт слабо (на ~2% на 10 °C), а доля активных — в разы.": [
"qizdirilganda energiyasi E<sub>a</sub> dan past boʻlmagan faol molekulalar ulushi ortadi. Toʻqnashuvlar sonining oʻzi kam ortadi (10 °C da ~2%), faollar ulushi esa bir necha marta.",
"on heating the fraction of active molecules with energy not below E<sub>a</sub> grows. The number of collisions itself increases only slightly (~2% per 10 °C), while the fraction of active ones grows several times."
],
"Охлаждение": [
"Sovutish",
"Cooling"
],
"правило работает и в обратную сторону: при понижении температуры на 10 °C скорость уменьшается в γ раз.": [
"qoida teskari tomonga ham ishlaydi: harorat 10 °C ga pasaytirilganda tezlik γ marta kamayadi.",
"the rule also works in reverse: when the temperature is lowered by 10 °C, the rate decreases γ times."
],
"Как пользоваться формулой": [
"Formuladan qanday foydalanish",
"How to use the formula"
],
"Найдите Δt и разделите на 10 — это показатель степени n. Возведите γ в степень n. γ = 2, нагрели с 20 до 50 °C: n = 3, скорость ×2³ = 8.": [
"Δt ni topib, 10 ga boʻling — bu daraja koʻrsatkichi n. γ ni n darajaga koʻtaring. γ = 2, 20 dan 50 °C gacha qizdirildi: n = 3, tezlik ×2³ = 8.",
"Find Δt and divide by 10 — this is the exponent n. Raise γ to the power n. γ = 2, heated from 20 to 50 °C: n = 3, rate ×2³ = 8."
],
"Охлаждение — отрицательная степень": [
"Sovutish — manfiy daraja",
"Cooling is a negative exponent"
],
"γ = 3, охладили с 60 до 30 °C: n = −3, v ×3⁻³ = 1/27. Реакция замедлилась в 27 раз.": [
"γ = 3, 60 dan 30 °C gacha sovutildi: n = −3, v ×3⁻³ = 1/27. Reaksiya 27 marta sekinlashdi.",
"γ = 3, cooled from 60 to 30 °C: n = −3, v ×3⁻³ = 1/27. The reaction slowed down 27 times."
],
"Время реакции": [
"Reaksiya vaqti",
"Reaction time"
],
"Время обратно пропорционально скорости. При 20 °C реакция идёт 80 мин, γ = 2. При 40 °C: 80 / 2² = 20 мин. При 10 °C: 80 · 2 = 160 мин.": [
"Vaqt tezlikka teskari proporsional. 20 °C da reaksiya 80 min davom etadi, γ = 2. 40 °C da: 80 / 2² = 20 min. 10 °C da: 80 · 2 = 160 min.",
"Time is inversely proportional to rate. At 20 °C the reaction takes 80 min, γ = 2. At 40 °C: 80 / 2² = 20 min. At 10 °C: 80 · 2 = 160 min."
],
"Нахождение γ": [
"γ ni topish",
"Finding γ"
],
"При нагревании на 30 °C скорость выросла в 64 раза: γ³ = 64, γ = 4. При нагревании на 20 °C скорость выросла в 9 раз: γ² = 9, γ = 3.": [
"30 °C ga qizdirilganda tezlik 64 marta ortdi: γ³ = 64, γ = 4. 20 °C ga qizdirilganda tezlik 9 marta ortdi: γ² = 9, γ = 3.",
"Heating by 30 °C increased the rate 64 times: γ³ = 64, γ = 4. Heating by 20 °C increased the rate 9 times: γ² = 9, γ = 3."
],
"Нахождение температуры": [
"Haroratni topish",
"Finding the temperature"
],
"γ = 2, нужно ускорить реакцию в 16 раз: 2<sup>n</sup> = 16, n = 4, нагреть на 40 °C. Если начальная температура 30 °C, конечная 70 °C.": [
"γ = 2, reaksiyani 16 marta tezlashtirish kerak: 2<sup>n</sup> = 16, n = 4, 40 °C ga qizdirish kerak. Boshlangʻich harorat 30 °C boʻlsa, oxirgisi 70 °C.",
"γ = 2, the reaction must be sped up 16 times: 2<sup>n</sup> = 16, n = 4, heat by 40 °C. If the initial temperature is 30 °C, the final one is 70 °C."
],
"Нецелое число десятков": [
"Butun boʻlmagan oʻnliklar soni",
"A non-whole number of tens"
],
"Если Δt = 15 °C, γ = 4: v ×4<sup>1,5</sup> = 8. Δt = 5 °C, γ = 4: v ×4<sup>0,5</sup> = 2. Удобно выбирать задачи, где степень даёт целое число.": [
"Agar Δt = 15 °C, γ = 4 boʻlsa: v ×4<sup>1,5</sup> = 8. Δt = 5 °C, γ = 4: v ×4<sup>0,5</sup> = 2. Darajasi butun son beradigan masalalarni tanlash qulay.",
"If Δt = 15 °C and γ = 4: v ×4<sup>1.5</sup> = 8. Δt = 5 °C, γ = 4: v ×4<sup>0.5</sup> = 2. It is convenient to pick problems where the power gives a whole number."
],
"Вместе с концентрацией": [
"Konsentratsiya bilan birga",
"Together with concentration"
],
"Если меняют и температуру, и концентрацию, множители перемножают. A + B → C: нагрели на 20 °C (γ = 2, ×4) и уменьшили [A] вдвое (÷2): v ×2.": [
"Agar harorat ham, konsentratsiya ham oʻzgartirilsa, koʻpaytuvchilar koʻpaytiriladi. A + B → C: 20 °C ga qizdirildi (γ = 2, ×4) va [A] ikki baravar kamaytirildi (÷2): v ×2.",
"If both temperature and concentration are changed, the factors multiply. A + B → C: heated by 20 °C (γ = 2, ×4) and [A] halved (÷2): v ×2."
],
"Границы правила": [
"Qoida chegaralari",
"Limits of the rule"
],
"Правило приближённое и работает в узком интервале около комнатной температуры. Точнее зависимость описывает уравнение Аррениуса. У ферментов при нагревании выше ~45 °C скорость, наоборот, падает: белок разрушается.": [
"Qoida taxminiy va xona harorati atrofidagi tor oraliqda ishlaydi. Bogʻlanishni Arrenius tenglamasi aniqroq tasvirlaydi. Fermentlarda ~45 °C dan yuqori qizdirilganda tezlik, aksincha, tushadi: oqsil buziladi.",
"The rule is approximate and works in a narrow range near room temperature. The Arrhenius equation describes the dependence more accurately. For enzymes, heating above ~45 °C makes the rate fall instead: the protein is destroyed."
],
"Таблица 1. Изменение скорости при нагревании и охлаждении.": [
"1-jadval. Qizdirish va sovutishda tezlikning oʻzgarishi.",
"Table 1. Change in rate on heating and cooling."
],
"Формула": [
"Formula",
"Formula"
],
"Таблица 2. Формулы правила Вант-Гоффа.": [
"2-jadval. Vant-Goff qoidasi formulalari.",
"Table 2. Formulas of Van ’t Hoff’s rule."
],
"Время реакции меняется обратно: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>.": [
"Reaksiya vaqti teskari oʻzgaradi: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>.",
"The reaction time changes inversely: τ<sub>2</sub> = τ<sub>1</sub> / γ<sup>Δt/10</sup>."
],
"При охлаждении показатель степени отрицательный.": [
"Sovutishda daraja koʻrsatkichi manfiy.",
"On cooling the exponent is negative."
],
"Причина — рост доли активных молекул.": [
"Sababi — faol molekulalar ulushining ortishi.",
"The reason is the growth in the fraction of active molecules."
],
"Якоб Вант-Гофф": [
"Yakob Vant-Goff",
"Jacobus van ’t Hoff"
],
"Голландский химик сформулировал правило в 1884 году, а в 1901 году стал первым лауреатом Нобелевской премии по химии — за законы химической динамики и осмотического давления растворов.": [
"Gollandiyalik kimyogar qoidani 1884-yilda taʼriflagan, 1901-yilda esa kimyo boʻyicha birinchi Nobel mukofoti laureati boʻlgan — kimyoviy dinamika qonunlari va eritmalarning osmotik bosimi uchun.",
"The Dutch chemist formulated the rule in 1884 and in 1901 became the first Nobel laureate in chemistry — for the laws of chemical dynamics and the osmotic pressure of solutions."
],
"Температура тела": [
"Tana harorati",
"Body temperature"
],
"Биохимические реакции в организме ускоряются при жаре. При температуре 39 °C обмен веществ идёт заметно быстрее, чем при 36,6 °C, поэтому при лихорадке учащаются пульс и дыхание.": [
"Organizmdagi biokimyoviy reaksiyalar isitmada tezlashadi. 39 °C da modda almashinuvi 36,6 °C dagidan sezilarli tez boradi, shuning uchun isitmada puls va nafas tezlashadi.",
"Biochemical reactions in the body speed up with fever. At 39 °C metabolism runs noticeably faster than at 36.6 °C, so with a fever the pulse and breathing quicken."
],
"Кулинария": [
"Oshpazlik",
"Cooking"
],
"Варёное яйцо при 100 °C готово за 10 минут. В горах, где вода кипит при 85 °C, понадобится в несколько раз больше времени — это видно и по правилу Вант-Гоффа.": [
"100 °C da qaynatilgan tuxum 10 daqiqada tayyor. Suv 85 °C da qaynaydigan togʻlarda bir necha marta koʻp vaqt kerak boʻladi — buni Vant-Goff qoidasi ham koʻrsatadi.",
"An egg boiled at 100 °C is ready in 10 minutes. In the mountains, where water boils at 85 °C, it takes several times longer — Van ’t Hoff’s rule shows this too."
],
"γ = 2, температуру повысили на 30 °C. Скорость:": [
"γ = 2, harorat 30 °C ga oshirildi. Tezlik:",
"γ = 2, the temperature was raised by 30 °C. The rate:"
],
"γ = 3, температуру понизили на 20 °C. Скорость:": [
"γ = 3, harorat 20 °C ga pasaytirildi. Tezlik:",
"γ = 3, the temperature was lowered by 20 °C. The rate:"
],
"При нагревании на 20 °C скорость выросла в 16 раз. γ:": [
"20 °C ga qizdirilganda tezlik 16 marta ortdi. γ:",
"Heating by 20 °C increased the rate 16 times. γ:"
],
"При 20 °C реакция длится 80 мин, γ = 2. При 40 °C:": [
"20 °C da reaksiya 80 min davom etadi, γ = 2. 40 °C da:",
"At 20 °C the reaction takes 80 min, γ = 2. At 40 °C:"
],
"40 мин": [
"40 min",
"40 min"
],
"20 мин": [
"20 min",
"20 min"
],
"160 мин": [
"160 min",
"160 min"
],
"10 мин": [
"10 min",
"10 min"
],
"Почему скорость растёт при нагревании?": [
"Nega qizdirilganda tezlik ortadi?",
"Why does the rate increase on heating?"
],
"растёт доля активных молекул": [
"faol molekulalar ulushi ortadi",
"the fraction of active molecules grows"
],
"снижается Ea": [
"Ea kamayadi",
"Ea decreases"
],
"меняется ΔH": [
"ΔH oʻzgaradi",
"ΔH changes"
],
"растёт концентрация": [
"konsentratsiya ortadi",
"the concentration grows"
],
"Больше молекул с E ≥ Ea.": [
"E ≥ Ea boʻlgan molekulalar koʻproq.",
"More molecules with E ≥ Ea."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
