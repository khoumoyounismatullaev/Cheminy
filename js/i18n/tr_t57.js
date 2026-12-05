/* Переводы (t57): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"технические вещества, руды и минералы; чистое вещество и примеси": [
"texnik moddalar, rudalar va minerallar; toza modda va aralashmalar",
"technical substances, ores and minerals; the pure substance and impurities"
],
"Техническое вещество": [
"Texnik modda",
"Technical-grade substance"
],
"вещество, содержащее примеси. В реакции участвует только чистое (основное) вещество, а примеси — нет (если в условии не сказано иное). Например, известняк — это CaCO₃ с примесями глины и песка.": [
"aralashmalari bor modda. Reaksiyada faqat toza (asosiy) modda qatnashadi, aralashmalar esa qatnashmaydi (agar shartda boshqacha aytilmagan boʻlsa). Masalan, ohaktosh — loy va qum aralashmali CaCO₃.",
"a substance that contains impurities. Only the pure (main) substance takes part in the reaction, not the impurities (unless the problem says otherwise). For example, limestone is CaCO₃ with impurities of clay and sand."
],
"Массовая доля примесей": [
"Aralashmalar massa ulushi",
"Mass fraction of impurities"
],
"ω(прим.) = m(примесей) / m(технического вещества). Тогда ω(чист.) = 1 − ω(прим.), m(чист.) = m(техн.) · ω(чист.). 200 г CaCO₃ с 15% примесей содержат 170 г CaCO₃.": [
"ω(aral.) = m(aralashmalar) / m(texnik modda). Unda ω(toza) = 1 − ω(aral.), m(toza) = m(texn.) · ω(toza). 15% aralashmali 200 g CaCO₃ da 170 g CaCO₃ bor.",
"ω(imp.) = m(impurities) / m(technical substance). Then ω(pure) = 1 − ω(imp.) and m(pure) = m(tech.) · ω(pure). 200 g of CaCO₃ with 15% impurities contains 170 g of CaCO₃."
],
"Прямая задача": [
"Toʻgʻri masala",
"Direct problem"
],
"по массе технического вещества и доле примесей найти продукт. 25 г CaC₂ с 15% примесей: чистого 21,25 г = 0,332 моль → C₂H₂ 7,44 л.": [
"texnik modda massasi va aralashmalar ulushi boʻyicha mahsulotni topish. 15% aralashmali 25 g CaC₂: tozasi 21,25 g = 0,332 mol → C₂H₂ 7,44 l.",
"find the product from the mass of the technical substance and the fraction of impurities. 25 g of CaC₂ with 15% impurities: pure 21.25 g = 0.332 mol → C₂H₂ 7.44 L."
],
"Обратная задача": [
"Teskari masala",
"Reverse problem"
],
"по продукту найти долю примесей. Из 10 г технического CaC₂ получено 3 л C₂H₂: чистого CaC₂ 0,134 моль = 8,57 г, примесей 14,3%.": [
"mahsulot boʻyicha aralashmalar ulushini topish. 10 g texnik CaC₂ dan 3 l C₂H₂ olindi: toza CaC₂ 0,134 mol = 8,57 g, aralashmalar 14,3%.",
"find the fraction of impurities from the product. 10 g of technical CaC₂ gave 3 L of C₂H₂: pure CaC₂ 0.134 mol = 8.57 g, impurities 14.3%."
],
"Алгоритм прямой задачи": [
"Toʻgʻri masala algoritmi",
"Algorithm for the direct problem"
],
"1) m(чист.) = m(техн.) · (1 − ω(прим.)). 2) n(чист.). 3) По уравнению — n продукта. 4) Масса или объём продукта. Из 10 т известняка с 75% CaCO₃ получают 7,5 · 56 / 100 = 4,2 т CaO.": [
"1) m(toza) = m(texn.) · (1 − ω(aral.)). 2) n(toza). 3) Tenglama boʻyicha — mahsulot n i. 4) Mahsulot massasi yoki hajmi. 75% CaCO₃ li 10 t ohaktoshdan 7,5 · 56 / 100 = 4,2 t CaO olinadi.",
"1) m(pure) = m(tech.) · (1 − ω(imp.)). 2) n(pure). 3) From the equation, n of the product. 4) Mass or volume of the product. 10 t of limestone with 75% CaCO₃ gives 7.5 · 56 / 100 = 4.2 t of CaO."
],
"Алгоритм обратной задачи": [
"Teskari masala algoritmi",
"Algorithm for the reverse problem"
],
"1) n продукта. 2) n и m чистого вещества по уравнению. 3) ω(чист.) = m(чист.) / m(техн.); ω(прим.) = 1 − ω(чист.). Технический Al 20 г дал 20 л H₂ (NaOH): Al 0,595 моль = 16,07 г, примесей 19,6%.": [
"1) Mahsulot n i. 2) Tenglama boʻyicha toza moddaning n va m i. 3) ω(toza) = m(toza) / m(texn.); ω(aral.) = 1 − ω(toza). 20 g texnik Al 20 l H₂ berdi (NaOH): Al 0,595 mol = 16,07 g, aralashmalar 19,6%.",
"1) n of the product. 2) n and m of the pure substance from the equation. 3) ω(pure) = m(pure) / m(tech.); ω(imp.) = 1 − ω(pure). 20 g of technical Al gave 20 L of H₂ (with NaOH): Al 0.595 mol = 16.07 g, impurities 19.6%."
],
"Доля элемента в минерале": [
"Mineraldagi element ulushi",
"Fraction of an element in a mineral"
],
"500 г минерала дали при обжиге 324 г ZnO (4 моль): цинка 260 г, ω(Zn) = 52%. Образец с 40% Fe: если железо входит в FeCO₃ (48,3% Fe), ω(FeCO₃) = 0,40 / 0,483 = 82,9%.": [
"500 g mineral kuydirilganda 324 g ZnO (4 mol) berdi: rux 260 g, ω(Zn) = 52%. 40% Fe li namuna: agar temir FeCO₃ tarkibida boʻlsa (48,3% Fe), ω(FeCO₃) = 0,40 / 0,483 = 82,9%.",
"500 g of a mineral gave 324 g of ZnO (4 mol) on roasting: zinc 260 g, ω(Zn) = 52%. A sample with 40% Fe: if the iron is present as FeCO₃ (48.3% Fe), ω(FeCO₃) = 0.40 / 0.483 = 82.9%."
],
"Нужная масса технического реагента": [
"Texnik reagentning kerakli massasi",
"Required mass of a technical reagent"
],
"Сколько 96%-го KMnO₄ нужно для 5 л O₂? 2KMnO₄ → K₂MnO₄ + MnO₂ + O₂: KMnO₄ 0,446 моль = 70,5 г, технического 70,5 / 0,96 = 73,5 г.": [
"5 l O₂ uchun qancha 96% li KMnO₄ kerak? 2KMnO₄ → K₂MnO₄ + MnO₂ + O₂: KMnO₄ 0,446 mol = 70,5 g, texnigi 70,5 / 0,96 = 73,5 g.",
"How much 96% KMnO₄ is needed for 5 L of O₂? 2KMnO₄ → K₂MnO₄ + MnO₂ + O₂: KMnO₄ 0.446 mol = 70.5 g, technical 70.5 / 0.96 = 73.5 g."
],
"Примеси и выход вместе": [
"Aralashmalar va unum birgalikda",
"Impurities and yield together"
],
"1 кг пирита с 20% примесей (800 г FeS₂ = 6,67 моль) при выходе 90%: SO₂ 13,33 · 0,9 = 12 моль = 268,8 л. Сначала учитывают примеси, потом выход.": [
"20% aralashmali 1 kg pirit (800 g FeS₂ = 6,67 mol), unum 90%: SO₂ 13,33 · 0,9 = 12 mol = 268,8 l. Avval aralashmalar, keyin unum hisobga olinadi.",
"1 kg of pyrite with 20% impurities (800 g FeS₂ = 6.67 mol) at 90% yield: SO₂ 13.33 · 0.9 = 12 mol = 268.8 L. Impurities are taken into account first, then the yield."
],
"Частичное разложение": [
"Qisman parchalanish",
"Partial decomposition"
],
"25 г CaCO₃ после прокаливания весят 17,3 г: ушло 7,7 г CO₂ = 0,175 моль. Разложилось 17,5 г CaCO₃ — 70%. Остаток: 9,8 г CaO и 7,5 г CaCO₃.": [
"25 g CaCO₃ qizdirilgandan keyin 17,3 g chiqdi: 7,7 g CO₂ = 0,175 mol chiqib ketdi. 17,5 g CaCO₃ parchalangan — 70%. Qoldiq: 9,8 g CaO va 7,5 g CaCO₃.",
"25 g of CaCO₃ weighed 17.3 g after heating: 7.7 g of CO₂ = 0.175 mol was lost. 17.5 g of CaCO₃ decomposed — 70%. Residue: 9.8 g of CaO and 7.5 g of CaCO₃."
],
"Основное вещество": [
"Asosiy modda",
"Main substance"
],
"Примеси": [
"Aralashmalar",
"Impurities"
],
"известняк, мрамор, мел": [
"ohaktosh, marmar, boʻr",
"limestone, marble, chalk"
],
"глина, песок, MgCO₃": [
"loy, qum, MgCO₃",
"clay, sand, MgCO₃"
],
"пирит": [
"pirit",
"pyrite"
],
"пустая порода": [
"puch jins",
"gangue"
],
"технический карбид": [
"texnik karbid",
"technical carbide"
],
"боксит": [
"boksit",
"bauxite"
],
"поваренная соль": [
"osh tuzi",
"table salt"
],
"Таблица 1. Технические вещества и их примеси.": [
"1-jadval. Texnik moddalar va ularning aralashmalari.",
"Table 1. Technical substances and their impurities."
],
"Формула": [
"Formula",
"Formula"
],
"m(техн.), ω(прим.)": [
"m(texn.), ω(aral.)",
"m(tech.), ω(imp.)"
],
"m(чист.)": [
"m(toza)",
"m(pure)"
],
"m(чист.), m(техн.)": [
"m(toza), m(texn.)",
"m(pure), m(tech.)"
],
"ω(прим.)": [
"ω(aral.)",
"ω(imp.)"
],
"m(чист.), ω(чист.)": [
"m(toza), ω(toza)",
"m(pure), ω(pure)"
],
"m(техн.)": [
"m(texn.)",
"m(tech.)"
],
"Таблица 2. Основные формулы.": [
"2-jadval. Asosiy formulalar.",
"Table 2. Main formulas."
],
"В реакции участвует только чистое вещество.": [
"Reaksiyada faqat toza modda qatnashadi.",
"Only the pure substance takes part in the reaction."
],
"m(чист.) = m(техн.) · (1 − ω(прим.)).": [
"m(toza) = m(texn.) · (1 − ω(aral.)).",
"m(pure) = m(tech.) · (1 − ω(imp.))."
],
"m(техн.) = m(чист.) / ω(чист.).": [
"m(texn.) = m(toza) / ω(toza).",
"m(tech.) = m(pure) / ω(pure)."
],
"Доля примесей = 1 − доля основного вещества.": [
"Aralashmalar ulushi = 1 − asosiy modda ulushi.",
"Fraction of impurities = 1 − fraction of the main substance."
],
"При наличии выхода сначала учитывают примеси, затем выход.": [
"Unum boʻlsa, avval aralashmalar, keyin unum hisobga olinadi.",
"When there is a yield, impurities are taken into account first, then the yield."
],
"Квалификация реактивов": [
"Reaktivlar malakasi",
"Reagent grades"
],
"Степени чистоты: «технический» (т.), «чистый» (ч.), «чистый для анализа» (ч.д.а.), «химически чистый» (х.ч.), «особо чистый» (о.с.ч.). Для полупроводников кремний очищают до 99,9999999%.": [
"Tozalik darajalari: «texnik» (t.), «toza» (ch.), «tahlil uchun toza» (ch.d.a.), «kimyoviy toza» (x.ch.), «oʻta toza» (o.s.ch.). Yarimoʻtkazgichlar uchun kremniy 99,9999999% gacha tozalanadi.",
"Purity grades: “technical”, “pure”, “analytical grade”, “chemically pure”, “ultra-pure”. For semiconductors, silicon is purified to 99.9999999%."
],
"Пустая порода": [
"Puch jins",
"Gangue"
],
"В железной руде основное вещество — оксиды железа, а пустая порода — SiO₂, глина. В доменной печи её связывают флюсом (известняком) в шлак: CaO + SiO₂ → CaSiO₃.": [
"Temir rudasida asosiy modda — temir oksidlari, puch jins esa — SiO₂, loy. Domna pechida u flyus (ohaktosh) bilan shlakka bogʻlanadi: CaO + SiO₂ → CaSiO₃.",
"In iron ore the main substance is iron oxides and the gangue is SiO₂ and clay. In a blast furnace the gangue is bound into slag by a flux (limestone): CaO + SiO₂ → CaSiO₃."
],
"Запах карбида": [
"Karbid hidi",
"The smell of carbide"
],
"Технический CaC₂ пахнет чесноком из-за примеси фосфида кальция: с водой он даёт ядовитый фосфин PH₃. Чистый ацетилен запаха почти не имеет.": [
"Texnik CaC₂ kalsiy fosfid aralashmasi tufayli sarimsoq hidli: suv bilan u zaharli fosfin PH₃ beradi. Toza asetilen deyarli hidsiz.",
"Technical CaC₂ smells of garlic because of a calcium phosphide impurity: with water it gives poisonous phosphine PH₃. Pure acetylene has almost no smell."
],
"200 г CaCO₃ с 15% примесей. Масса чистого CaCO₃:": [
"15% aralashmali 200 g CaCO₃. Toza CaCO₃ massasi:",
"200 g of CaCO₃ with 15% impurities. Mass of pure CaCO₃:"
],
"Из 10 т известняка с 75% CaCO₃ получают CaO:": [
"75% CaCO₃ li 10 t ohaktoshdan olinadigan CaO:",
"CaO obtained from 10 t of limestone with 75% CaCO₃:"
],
"Сколько 96%-го KMnO₄ нужно для 5 л O₂ (≈)?": [
"5 l O₂ uchun qancha 96% li KMnO₄ kerak (≈)?",
"How much 96% KMnO₄ is needed for 5 L of O₂ (≈)?"
],
"16 г Al₄C₃ с 10% примесей. V(CH₄):": [
"10% aralashmali 16 g Al₄C₃. V(CH₄):",
"16 g of Al₄C₃ with 10% impurities. V(CH₄):"
],
"0,1 моль Al₄C₃ → 0,3 моль CH₄.": [
"0,1 mol Al₄C₃ → 0,3 mol CH₄.",
"0.1 mol Al₄C₃ → 0.3 mol CH₄."
],
"В реакции участвует:": [
"Reaksiyada qatnashadi:",
"What takes part in the reaction:"
],
"техническое вещество целиком": [
"texnik modda butunligicha",
"the whole technical substance"
],
"только чистое вещество": [
"faqat toza modda",
"only the pure substance"
],
"только примеси": [
"faqat aralashmalar",
"only the impurities"
],
"вода": [
"suv",
"water"
],
"Примеси инертны.": [
"Aralashmalar inert.",
"Impurities are inert."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
