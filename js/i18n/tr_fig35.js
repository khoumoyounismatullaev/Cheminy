/* Переводы (fig35): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"Константа равновесия.": [
"Muvozanat konstantasi.",
"The equilibrium constant."
],
"vпр = k₁[A]ᵃ[B]ᵇ": [
"vtoʻgʻri = k₁[A]ᵃ[B]ᵇ",
"vfwd = k₁[A]ᵃ[B]ᵇ"
],
"vобр = k₂[C]ᶜ[D]ᵈ": [
"vteskari = k₂[C]ᶜ[D]ᵈ",
"vrev = k₂[C]ᶜ[D]ᵈ"
],
"K как отношение констант скорости.": [
"K tezlik konstantalari nisbati sifatida.",
"K as the ratio of rate constants."
],
"смесь": [
"aralashma",
"mixture"
],
"Что показывает величина K.": [
"K qiymati nimani koʻrsatadi.",
"What the value of K shows."
],
"меняет K": [
"K ni oʻzgartiradi",
"changes K"
],
"c, p, катализатор": [
"c, p, katalizator",
"c, p, catalyst"
],
"K не меняют": [
"K ni oʻzgartirmaydi",
"do not change K"
],
"меняются равновесные концентрации, но не их отношение": [
"muvozanat konsentratsiyalari oʻzgaradi, lekin ularning nisbati emas",
"the equilibrium concentrations change, but not their ratio"
],
"От чего зависит K.": [
"K nimaga bogʻliq.",
"What K depends on."
],
"твёрдые не пишут": [
"qattiqlar yozilmaydi",
"solids are not written"
],
"Гетерогенное равновесие.": [
"Geterogen muvozanat.",
"Heterogeneous equilibrium."
],
"C(тв) + CO₂ ⇄ 2CO": [
"C(q) + CO₂ ⇄ 2CO",
"C(s) + CO₂ ⇄ 2CO"
],
"Запись выражения K.": [
"K ifodasini yozish.",
"Writing the expression for K."
],
"Подстановка равновесных концентраций.": [
"Muvozanat konsentratsiyalarini qoʻyish.",
"Substituting the equilibrium concentrations."
],
"Сначала таблица, потом K.": [
"Avval jadval, keyin K.",
"First the table, then K."
],
"обратная реакция: K′ = 1/K": [
"teskari reaksiya: K′ = 1/K",
"reverse reaction: K′ = 1/K"
],
"Константа обратной реакции.": [
"Teskari reaksiya konstantasi.",
"Constant of the reverse reaction."
],
"Равновесные концентрации по K.": [
"K boʻyicha muvozanat konsentratsiyalari.",
"Equilibrium concentrations from K."
],
"Извлекаем квадратный корень.": [
"Kvadrat ildiz chiqaramiz.",
"Take the square root."
],
"зелёная: эндо": [
"yashil: endo",
"green: endo"
],
"красная: экзо": [
"qizil: ekzo",
"red: exo"
],
"Как K меняется с температурой.": [
"K harorat bilan qanday oʻzgaradi.",
"How K changes with temperature."
],
"K → вправо": [
"K → oʻngga",
"K → right"
],
"Q = K: равновесие": [
"Q = K: muvozanat",
"Q = K: equilibrium"
],
"K → влево": [
"K → chapga",
"K → left"
],
"Q — та же формула, но с текущими концентрациями": [
"Q — xuddi shu formula, lekin hozirgi konsentratsiyalar bilan",
"Q is the same formula but with the current concentrations"
],
"Направление реакции по Q.": [
"Q boʻyicha reaksiya yoʻnalishi.",
"Direction of the reaction from Q."
],
"K синтеза аммиака.": [
"Ammiak sintezi K si.",
"K for ammonia synthesis."
],
"K для 2SO₂ + O₂ ⇄ 2SO₃.": [
"2SO₂ + O₂ ⇄ 2SO₃ uchun K.",
"K for 2SO₂ + O₂ ⇄ 2SO₃."
],
"← влево": [
"← chapga",
"← to the left"
],
"Куда пойдёт реакция.": [
"Reaksiya qaysi tomonga boradi.",
"Which way the reaction will go."
],
"практически": [
"amalda",
"practically"
],
"необратима": [
"qaytmas",
"irreversible"
],
"Огромная K: реакция «до конца».": [
"Juda katta K: reaksiya «oxirigacha».",
"A huge K: the reaction goes “to completion”."
],
"K = k₁ / k₂ — то же": [
"K = k₁ / k₂ — oʻsha",
"K = k₁ / k₂ — unchanged"
],
"Катализатор не меняет K.": [
"Katalizator K ni oʻzgartirmaydi.",
"A catalyst does not change K."
],
"кислотность крови держится равновесием": [
"qon kislotaliligi muvozanat bilan ushlab turiladi",
"the acidity of blood is held by equilibrium"
],
"Равновесие в крови.": [
"Qondagi muvozanat.",
"Equilibrium in the blood."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
