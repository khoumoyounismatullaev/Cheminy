/* Переводы (t23): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"расчёты по уравнению реакции, избыток, выход, примеси": [
"reaksiya tenglamasi boʻyicha hisoblashlar, ortiqcha, unum, qoʻshimchalar",
"calculations from reaction equations, excess, yield, impurities"
],
"масса веществ, вступивших в реакцию, равна массе веществ, образовавшихся в результате реакции (М. В. Ломоносов 1748, А. Лавуазье 1789).": [
"reaksiyaga kirishgan moddalar massasi reaksiya natijasida hosil boʻlgan moddalar massasiga teng (M. V. Lomonosov 1748, A. Lavuazye 1789).",
"the mass of substances that react equals the mass of substances formed by the reaction (M. V. Lomonosov 1748, A. Lavoisier 1789)."
],
"Уравнение реакции": [
"Reaksiya tenglamasi",
"Reaction equation"
],
"запись реакции формулами с коэффициентами. Коэффициенты подбирают так, чтобы число атомов каждого элемента слева и справа было одинаковым.": [
"reaksiyaning koeffitsientli formulalar bilan yozuvi. Koeffitsientlar har bir element atomlari soni chapda va oʻngda bir xil boʻladigan qilib tanlanadi.",
"a record of a reaction in formulas with coefficients. The coefficients are chosen so that the number of atoms of each element is the same on the left and on the right."
],
"Стехиометрия": [
"Stexiometriya",
"Stoichiometry"
],
"расчёты по уравнению. Коэффициенты показывают отношение количеств веществ: в 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O n(H<sub>2</sub>) : n(O<sub>2</sub>) : n(H<sub>2</sub>O) = 2 : 1 : 2.": [
"tenglama boʻyicha hisoblashlar. Koeffitsientlar modda miqdorlari nisbatini koʻrsatadi: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O da n(H<sub>2</sub>) : n(O<sub>2</sub>) : n(H<sub>2</sub>O) = 2 : 1 : 2.",
"calculations from an equation. The coefficients show the ratio of amounts of substance: in 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, n(H<sub>2</sub>) : n(O<sub>2</sub>) : n(H<sub>2</sub>O) = 2 : 1 : 2."
],
"если даны количества двух реагентов, расчёт ведут по тому, который израсходуется полностью (в недостатке). Второй частично остаётся.": [
"agar ikki reagentning miqdori berilgan boʻlsa, hisob toʻliq sarflanadiganiga (yetishmaganiga) qarab olib boriladi. Ikkinchisi qisman qoladi.",
"if the amounts of two reactants are given, the calculation is based on the one that is used up completely (the limiting one). The other partly remains."
],
"Выход продукта η": [
"Mahsulot unumi η",
"Product yield η"
],
"отношение практически полученной массы (объёма) к теоретической: η = m<sub>практ</sub> / m<sub>теор</sub> · 100%.": [
"amalda olingan massa (hajm)ning nazariyga nisbati: η = m<sub>amaliy</sub> / m<sub>nazariy</sub> · 100%.",
"the ratio of the mass (volume) actually obtained to the theoretical one: η = m<sub>pract</sub> / m<sub>theor</sub> · 100%."
],
"Почему масса сохраняется": [
"Nega massa saqlanadi",
"Why mass is conserved"
],
"При реакции атомы не появляются и не исчезают, а только перегруппировываются. Сколько атомов каждого элемента было, столько и осталось, значит и общая масса та же. 2 г водорода + 16 г кислорода = 18 г воды.": [
"Reaksiyada atomlar paydo boʻlmaydi va yoʻqolmaydi, faqat qayta guruhlanadi. Har bir elementning qancha atomi boʻlgan boʻlsa, shuncha qoladi, demak umumiy massa ham oʻsha. 2 g vodorod + 16 g kislorod = 18 g suv.",
"In a reaction atoms neither appear nor disappear; they only regroup. As many atoms of each element as there were remain, so the total mass is the same. 2 g of hydrogen + 16 g of oxygen = 18 g of water."
],
"Расстановка коэффициентов": [
"Koeffitsientlarni qoʻyish",
"Balancing coefficients"
],
"Начинают с элемента, который встречается реже всего. Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>: кислород 2 и 3, НОК 6: 3O<sub>2</sub> и 2Al<sub>2</sub>O<sub>3</sub>, тогда алюминия 4: 4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>. Водород и кислород обычно уравнивают последними.": [
"Eng kam uchraydigan elementdan boshlanadi. Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>: kislorod 2 va 3, EKUK 6: 3O<sub>2</sub> va 2Al<sub>2</sub>O<sub>3</sub>, unda alyuminiy 4: 4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>. Vodorod va kislorod odatda oxirida tenglashtiriladi.",
"Start with the element that occurs least often. Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>: oxygen 2 and 3, LCM 6: 3O<sub>2</sub> and 2Al<sub>2</sub>O<sub>3</sub>, then aluminium 4: 4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>. Hydrogen and oxygen are usually balanced last."
],
"Алгоритм расчёта по уравнению": [
"Tenglama boʻyicha hisoblash algoritmi",
"Algorithm for calculating from an equation"
],
"1) Запишите уравнение с коэффициентами. 2) Найдите n известного вещества. 3) По коэффициентам найдите n искомого. 4) Переведите в массу, объём или число частиц. Пример: сколько CO<sub>2</sub> даст 10 г CaCO<sub>3</sub>? n = 0,1 моль, CO<sub>2</sub> тоже 0,1 моль: 4,4 г или 2,24 л.": [
"1) Tenglamani koeffitsientlar bilan yozing. 2) Maʼlum moddaning n ini toping. 3) Koeffitsientlar boʻyicha izlanayotgan moddaning n ini toping. 4) Massa, hajm yoki zarrachalar soniga oʻtkazing. Misol: 10 g CaCO<sub>3</sub> qancha CO<sub>2</sub> beradi? n = 0,1 mol, CO<sub>2</sub> ham 0,1 mol: 4,4 g yoki 2,24 l.",
"1) Write the equation with coefficients. 2) Find n of the known substance. 3) From the coefficients find n of the unknown. 4) Convert to mass, volume or number of particles. Example: how much CO<sub>2</sub> do 10 g of CaCO<sub>3</sub> give? n = 0.1 mol, CO<sub>2</sub> is also 0.1 mol: 4.4 g or 2.24 L."
],
"Задачи на избыток": [
"Ortiqchaga oid masalalar",
"Excess problems"
],
"Найдите n обоих реагентов и разделите на их коэффициенты. У кого частное меньше, тот в недостатке. 4 г H<sub>2</sub> (2 моль) и 16 г O<sub>2</sub> (0,5 моль): 2/2 = 1 и 0,5/1 = 0,5 — кислород в недостатке. Воды получится 1 моль = 18 г, водорода останется 1 моль.": [
"Ikkala reagentning n ini topib, koeffitsientlariga boʻling. Boʻlinmasi kichigi yetishmaydi. 4 g H<sub>2</sub> (2 mol) va 16 g O<sub>2</sub> (0,5 mol): 2/2 = 1 va 0,5/1 = 0,5 — kislorod yetishmaydi. 1 mol = 18 g suv hosil boʻladi, 1 mol vodorod qoladi.",
"Find n of both reactants and divide by their coefficients. The one with the smaller quotient is limiting. 4 g H<sub>2</sub> (2 mol) and 16 g O<sub>2</sub> (0.5 mol): 2/2 = 1 and 0.5/1 = 0.5 — oxygen is limiting. 1 mol = 18 g of water forms, and 1 mol of hydrogen remains."
],
"Задачи на выход": [
"Unumga oid masalalar",
"Yield problems"
],
"Сначала считают теоретическое количество продукта, затем умножают на η. Из 10 г CaCO<sub>3</sub> теоретически 5,6 г CaO; при выходе 80% получат 4,48 г. Обратная задача: m<sub>теор</sub> = m<sub>практ</sub> / η.": [
"Avval mahsulotning nazariy miqdori hisoblanadi, soʻngra η ga koʻpaytiriladi. 10 g CaCO<sub>3</sub> dan nazariy 5,6 g CaO; 80% unumda 4,48 g olinadi. Teskari masala: m<sub>nazariy</sub> = m<sub>amaliy</sub> / η.",
"First calculate the theoretical amount of product, then multiply by η. 10 g of CaCO<sub>3</sub> theoretically gives 5.6 g of CaO; at 80% yield 4.48 g is obtained. Reverse problem: m<sub>theor</sub> = m<sub>pract</sub> / η."
],
"Задачи с примесями": [
"Qoʻshimchali masalalar",
"Problems with impurities"
],
"В реакцию вступает только чистое вещество. Если известняк содержит 10% примесей, то в 100 г его чистого CaCO<sub>3</sub> 90 г. Расчёт ведут по 90 г: n = 0,9 моль, CO<sub>2</sub> 20,16 л.": [
"Reaksiyaga faqat toza modda kirishadi. Agar ohaktoshda 10% qoʻshimcha boʻlsa, uning 100 g ida 90 g toza CaCO<sub>3</sub> bor. Hisob 90 g boʻyicha: n = 0,9 mol, CO<sub>2</sub> 20,16 l.",
"Only the pure substance reacts. If limestone contains 10% impurities, 100 g of it contains 90 g of pure CaCO<sub>3</sub>. Calculate from 90 g: n = 0.9 mol, CO<sub>2</sub> 20.16 L."
],
"Масса раствора после реакции": [
"Reaksiyadan keyingi eritma massasi",
"Mass of the solution after the reaction"
],
"По закону сохранения: m(раствора после) = m(веществ до) − m(газа) − m(осадка). Если к 100 г кислоты добавили 10 г мела и выделилось 4,4 г CO<sub>2</sub>, масса раствора 105,6 г.": [
"Saqlanish qonuniga koʻra: m(keyingi eritma) = m(oldingi moddalar) − m(gaz) − m(choʻkma). Agar 100 g kislotaga 10 g boʻr qoʻshilib, 4,4 g CO<sub>2</sub> ajralsa, eritma massasi 105,6 g.",
"By the conservation law: m(solution after) = m(substances before) − m(gas) − m(precipitate). If 10 g of chalk is added to 100 g of acid and 4.4 g of CO<sub>2</sub> is released, the solution weighs 105.6 g."
],
"Многостадийные реакции": [
"Koʻp bosqichli reaksiyalar",
"Multistep reactions"
],
"Если вещество проходит цепочку превращений, связь между началом и концом находят через сохранение атомов. S → SO<sub>2</sub> → SO<sub>3</sub> → H<sub>2</sub>SO<sub>4</sub>: из 1 моль серы получится 1 моль кислоты, промежуточные стадии можно не считать.": [
"Agar modda oʻzgarishlar zanjiridan oʻtsa, boshi va oxiri orasidagi bogʻlanish atomlar saqlanishi orqali topiladi. S → SO<sub>2</sub> → SO<sub>3</sub> → H<sub>2</sub>SO<sub>4</sub>: 1 mol oltingugurtdan 1 mol kislota olinadi, oraliq bosqichlarni hisoblamasa ham boʻladi.",
"If a substance goes through a chain of transformations, the link between the start and the end is found from conservation of atoms. S → SO<sub>2</sub> → SO<sub>3</sub> → H<sub>2</sub>SO<sub>4</sub>: 1 mol of sulfur gives 1 mol of acid; the intermediate stages need not be calculated."
],
"Реакция": [
"Reaksiya",
"Reaction"
],
"Отношение n": [
"n nisbati",
"Ratio of n"
],
"Отношение масс": [
"Massalar nisbati",
"Ratio of masses"
],
"Таблица 1. Масса слева всегда равна массе справа.": [
"1-jadval. Chapdagi massa doimo oʻngdagisiga teng.",
"Table 1. The mass on the left always equals the mass on the right."
],
"Тип задачи": [
"Masala turi",
"Problem type"
],
"Ключевой шаг": [
"Asosiy qadam",
"Key step"
],
"по уравнению": [
"tenglama boʻyicha",
"from the equation"
],
"n(искомого) = n(известного) · k<sub>иск</sub> / k<sub>изв</sub>": [
"n(izlanayotgan) = n(maʼlum) · k<sub>izl</sub> / k<sub>maʼl</sub>",
"n(unknown) = n(known) · k<sub>unk</sub> / k<sub>kn</sub>"
],
"избыток": [
"ortiqcha",
"excess"
],
"считать по веществу с меньшим n / k": [
"n / k kichik boʻlgan modda boʻyicha hisoblash",
"calculate from the substance with the smaller n / k"
],
"примеси": [
"qoʻshimchalar",
"impurities"
],
"Таблица 2. Типы расчётных задач.": [
"2-jadval. Hisoblash masalalari turlari.",
"Table 2. Types of calculation problems."
],
"Масса реагентов равна массе продуктов: атомы только перегруппировываются.": [
"Reagentlar massasi mahsulotlar massasiga teng: atomlar faqat qayta guruhlanadi.",
"The mass of reactants equals the mass of products: atoms only regroup."
],
"Коэффициенты в уравнении — отношение количеств веществ.": [
"Tenglamadagi koeffitsientlar — modda miqdorlari nisbati.",
"The coefficients in an equation are the ratio of amounts of substance."
],
"Расчёт всегда ведётся через n (моль).": [
"Hisob doimo n (mol) orqali olib boriladi.",
"Calculations always go through n (mol)."
],
"При избытке считают по веществу в недостатке.": [
"Ortiqchada yetishmaydigan modda boʻyicha hisoblanadi.",
"With an excess, calculate from the limiting substance."
],
"Выход η = m<sub>практ</sub> / m<sub>теор</sub>; примеси в реакцию не вступают.": [
"Unum η = m<sub>amaliy</sub> / m<sub>nazariy</sub>; qoʻshimchalar reaksiyaga kirishmaydi.",
"Yield η = m<sub>pract</sub> / m<sub>theor</sub>; impurities do not react."
],
"Опыт Ломоносова": [
"Lomonosov tajribasi",
"Lomonosov’s experiment"
],
"В 1756 году Ломоносов прокаливал металлы в запаянных стеклянных сосудах. Металл покрывался окалиной, но масса всего сосуда не менялась. Значит, металл соединяется с частью воздуха, а не с «огненной материей».": [
"1756-yilda Lomonosov metallarni kavsharlangan shisha idishlarda qizdirdi. Metall kuyindi bilan qoplandi, lekin butun idish massasi oʻzgarmadi. Demak, metall «olov materiyasi» bilan emas, havoning bir qismi bilan birikadi.",
"In 1756 Lomonosov heated metals in sealed glass vessels. The metal became coated with scale, but the mass of the whole vessel did not change. So the metal combines with part of the air, not with “fire matter”."
],
"Лавуазье и весы": [
"Lavuazye va tarozi",
"Lavoisier and the balance"
],
"Лавуазье сделал точное взвешивание главным методом химии. Он разложил воду на водород и кислород и снова собрал её, доказав, что масса сохраняется.": [
"Lavuazye aniq tortishni kimyoning asosiy usuliga aylantirdi. U suvni vodorod va kislorodga parchaladi va yana yigʻib, massa saqlanishini isbotladi.",
"Lavoisier made precise weighing the main method of chemistry. He decomposed water into hydrogen and oxygen and put it back together, proving that mass is conserved."
],
"А как же E = mc²?": [
"E = mc² nima boʻladi?",
"What about E = mc²?"
],
"При химических реакциях выделяется энергия, и масса строго говоря уменьшается, но на ничтожную величину: при образовании 18 г воды примерно на 3·10⁻⁹ г. Никакие весы этого не заметят, поэтому для химии закон выполняется.": [
"Kimyoviy reaksiyalarda energiya ajraladi va massa aslida kamayadi, lekin juda arzimas miqdorga: 18 g suv hosil boʻlganda taxminan 3·10⁻⁹ g ga. Hech qanday tarozi buni sezmaydi, shuning uchun kimyo uchun qonun bajariladi.",
"In chemical reactions energy is released and the mass strictly speaking decreases, but by a negligible amount: about 3·10⁻⁹ g when 18 g of water forms. No balance can detect this, so for chemistry the law holds."
],
"Кто открыл закон сохранения массы?": [
"Massaning saqlanish qonunini kim kashf etgan?",
"Who discovered the law of conservation of mass?"
],
"Пруст": [
"Prust",
"Proust"
],
"Ломоносов и Лавуазье": [
"Lomonosov va Lavuazye",
"Lomonosov and Lavoisier"
],
"Ломоносов в 1748, Лавуазье в 1789.": [
"Lomonosov 1748-yilda, Lavuazye 1789-yilda.",
"Lomonosov in 1748, Lavoisier in 1789."
],
"Какой коэффициент перед O<sub>2</sub> в уравнении 4Al + _O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>?": [
"4Al + _O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub> tenglamasida O<sub>2</sub> oldida qanday koeffitsient?",
"What coefficient goes before O<sub>2</sub> in 4Al + _O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>?"
],
"Справа 6 атомов кислорода.": [
"Oʻngda 6 ta kislorod atomi.",
"There are 6 oxygen atoms on the right."
],
"Сколько граммов CO<sub>2</sub> выделится при разложении 10 г CaCO<sub>3</sub>?": [
"10 g CaCO<sub>3</sub> parchalanganda necha gramm CO<sub>2</sub> ajraladi?",
"How many grams of CO<sub>2</sub> are released when 10 g of CaCO<sub>3</sub> decomposes?"
],
"4,4 г": [
"4,4 g",
"4.4 g"
],
"5,6 г": [
"5,6 g",
"5.6 g"
],
"2,2 г": [
"2,2 g",
"2.2 g"
],
"0,1 моль · 44.": [
"0,1 mol · 44.",
"0.1 mol · 44."
],
"Смешали 2 моль H<sub>2</sub> и 2 моль O<sub>2</sub>. Что в избытке?": [
"2 mol H<sub>2</sub> va 2 mol O<sub>2</sub> aralashtirildi. Nima ortiqcha?",
"2 mol H<sub>2</sub> and 2 mol O<sub>2</sub> were mixed. What is in excess?"
],
"ничего": [
"hech narsa",
"nothing"
],
"оба": [
"ikkalasi",
"both"
],
"На 2 моль H<sub>2</sub> нужен 1 моль O<sub>2</sub>.": [
"2 mol H<sub>2</sub> ga 1 mol O<sub>2</sub> kerak.",
"2 mol of H<sub>2</sub> need 1 mol of O<sub>2</sub>."
],
"Теоретически 50 г, получено 40 г. Выход:": [
"Nazariy 50 g, olingani 40 g. Unum:",
"Theoretical 50 g, obtained 40 g. The yield is:"
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
