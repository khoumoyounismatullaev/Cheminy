/* Переводы (fig12): ключ — русская строка, значение — [uz, en]. Собрано src/i18n/trbuild.py */
(function () {
  var T = {
"донор: пара": [
"donor: juft",
"donor: a pair"
],
"акцептор: пустая орбиталь": [
"akseptor: boʻsh orbital",
"acceptor: an empty orbital"
],
"Донор отдаёт пару, акцептор принимает её на свободную орбиталь.": [
"Donor juftni beradi, akseptor uni boʻsh orbitaliga qabul qiladi.",
"The donor gives a pair; the acceptor takes it into a vacant orbital."
],
"у каждого есть неподелённая пара": [
"har birida boʻlinmagan juft bor",
"each has a lone pair"
],
"Типичные доноры.": [
"Odatiy donorlar.",
"Typical donors."
],
"у каждого есть свободная орбиталь": [
"har birida boʻsh orbital bor",
"each has a vacant orbital"
],
"Типичные акцепторы.": [
"Odatiy akseptorlar.",
"Typical acceptors."
],
"Комплексный ион: лиганды отдают пары центральному иону.": [
"Kompleks ion: ligandlar juftlarni markaziy ionga beradi.",
"A complex ion: the ligands give pairs to the central ion."
],
"Обменный": [
"Almashinish",
"Exchange"
],
"Донорно-акцепторный": [
"Donor-akseptor",
"Donor–acceptor"
],
"по 1 электрону": [
"1 tadan elektron",
"1 electron each"
],
"пара от одного": [
"juft bittasidan",
"the pair from one"
],
"Два механизма образования ковалентной связи.": [
"Kovalent bogʻ hosil boʻlishining ikki mexanizmi.",
"Two mechanisms of covalent bond formation."
],
"[NH₄]⁺ — тетраэдр, 4 одинаковые связи": [
"[NH₄]⁺ — tetraedr, 4 ta bir xil bogʻ",
"[NH₄]⁺ is a tetrahedron with 4 identical bonds"
],
"Образование иона аммония.": [
"Ammoniy ionining hosil boʻlishi.",
"Formation of the ammonium ion."
],
"H₃O⁺ — гидроксоний": [
"H₃O⁺ — gidroksoniy",
"H₃O⁺ — hydronium"
],
"Вода присоединяет протон.": [
"Suv proton biriktiradi.",
"Water adds a proton."
],
"Д-А": [
"D-A",
"D-A"
],
"CO: 2 обменных + 1 Д-А": [
"CO: 2 ta almashinish + 1 ta D-A",
"CO: 2 exchange + 1 D-A"
],
"HNO₃: N +5, валентность IV": [
"HNO₃: N +5, valentlik IV",
"HNO₃: N +5, valence IV"
],
"Донорно-акцепторная связь в CO и HNO₃.": [
"CO va HNO₃ dagi donor-akseptor bogʻ.",
"Donor–acceptor bond in CO and HNO₃."
],
"Бор принимает пару иона фтора.": [
"Bor ftor ionining juftini qabul qiladi.",
"Boron accepts the pair of the fluoride ion."
],
"координационное число 4; раствор ярко-синий": [
"koordinatsion son 4; eritma yorqin koʻk",
"coordination number 4; the solution is deep blue"
],
"Образование комплексного иона меди.": [
"Misning kompleks ioni hosil boʻlishi.",
"Formation of a complex copper ion."
],
"атом образует больше связей, чем у него неспаренных электронов": [
"atom juftlashmagan elektronlaridan koʻproq bogʻ hosil qiladi",
"the atom forms more bonds than it has unpaired electrons"
],
"Частицы с донорно-акцепторной связью.": [
"Donor-akseptor bogʻli zarrachalar.",
"Particles with a donor–acceptor bond."
],
"4 ковалентных": [
"4 ta kovalent",
"4 covalent"
],
"(1 из них Д-А)": [
"(ulardan 1 tasi D-A)",
"(1 of them D-A)"
],
"Связи в хлориде аммония.": [
"Ammoniy xloriddagi bogʻlar.",
"Bonds in ammonium chloride."
],
"связей у N: 4 → валентность IV": [
"N da bogʻlar: 4 → valentlik IV",
"bonds on N: 4 → valence IV"
],
"у азота нет d-орбиталей": [
"azotda d-orbitallar yoʻq",
"nitrogen has no d-orbitals"
],
"Степень окисления +5, валентность IV.": [
"Oksidlanish darajasi +5, valentlik IV.",
"Oxidation state +5, valence IV."
],
"внутренняя сфера | внешняя сфера": [
"ichki sfera | tashqi sfera",
"inner sphere | outer sphere"
],
"Cu²⁺ — акцептор, NH₃ — доноры": [
"Cu²⁺ — akseptor, NH₃ — donorlar",
"Cu²⁺ is the acceptor, NH₃ the donors"
],
"Строение комплекса меди.": [
"Mis kompleksining tuzilishi.",
"Structure of the copper complex."
],
"гемоглобин": [
"gemoglobin",
"haemoglobin"
],
"CO связывается с железом прочнее O₂": [
"CO temir bilan O₂ ga qaraganda mustahkamroq bogʻlanadi",
"CO binds to iron more strongly than O₂"
],
"Угарный газ блокирует гемоглобин.": [
"Is gazi gemoglobinni bloklaydi.",
"Carbon monoxide blocks haemoglobin."
],
"Ион гексацианоферрата: шесть доноров вокруг железа.": [
"Geksasianoferrat ioni: temir atrofida oltita donor.",
"The hexacyanoferrate ion: six donors around iron."
],
"холод": [
"sovuq",
"cold"
],
"Нашатырь разлагается и снова образуется.": [
"Novshadil parchalanadi va yana hosil boʻladi.",
"Sal ammoniac decomposes and forms again."
]
};
  var k = Object.keys(T);
  I18N.add("uz", k, k.map(function (x) { return T[x][0]; }));
  I18N.add("en", k, k.map(function (x) { return T[x][1]; }));
})();
