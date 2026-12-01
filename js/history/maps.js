/* Карты для раздела «История» (как школьная историческая карта).
   Весь регион всегда виден: три ханства и все соседи — Российская империя и земли казахских жузов,
   Иран, Афганистан, Восточный Туркестан (Китай); горы, пустыни, реки, города.
   Границы рисуются ломаными линиями с мелкими зубцами, как на настоящей карте.
   Цвета карты постоянные (бумажная карта) и светлые, чтобы тёмный текст читался на любом экране. */
(function () {
  var COL = {
    paper: '#f3ecd6', russia: '#c8e3a0', iran: '#efe1bd', afghan: '#ead6b0', china: '#efe3cf',
    bukhara: '#ffe17a', khiva: '#ffb4a4', khivaDep: '#ffd6c8', kokand: '#dcc1ef', contested: '#ffc2c2',
    sea: '#acd8f5', seaEdge: '#3d8fd6', river: '#2f86d6', border: '#4a4036', ink: '#1d1f24', mute: '#4b4f57',
    red: '#e0242f', blue: '#1d6fc2', green: '#3c8a2e', title: '#163a5f', mount: '#a48d73'
  };
  /* ---------- география (долгота, широта) ---------- */
  var G = {
    caspian: [[46.6, 44.2], [47.4, 45.6], [48.6, 46.6], [49.6, 46.9], [51.2, 47.2], [52.6, 46.9], [53.2, 46.2], [52.4, 45.4], [51.4, 45.0], [50.4, 44.6], [50.9, 44.2], [51.4, 43.5], [51.8, 42.9], [52.6, 42.2], [52.9, 41.4], [53.9, 41.6], [54.3, 41.2], [53.4, 40.8], [52.9, 40.1], [53.5, 39.7], [53.2, 39.2], [53.9, 38.8], [53.9, 37.5], [53.3, 36.9], [51.6, 36.7], [50.2, 37.1], [49.0, 37.6], [48.8, 38.6], [49.2, 39.6], [49.5, 40.4], [50.3, 40.4], [49.6, 41.0], [48.6, 41.9], [47.6, 42.9]],
    aral: [[58.5, 45.6], [59.3, 46.3], [60.2, 46.75], [61.2, 46.7], [61.75, 46.2], [61.95, 45.4], [61.45, 44.6], [60.5, 43.8], [59.6, 43.55], [58.75, 43.9], [58.2, 44.6], [58.25, 45.2]],
    balkhash: [[73.4, 46.2], [74.6, 46.5], [76.2, 46.6], [77.6, 46.4], [79.0, 46.6], [79.2, 46.2], [77.6, 45.9], [76.0, 46.0], [74.6, 45.8], [73.6, 45.6]],
    issyk: [[76.2, 42.5], [77.0, 42.75], [78.1, 42.68], [78.45, 42.35], [77.7, 42.15], [76.6, 42.22]],
    rivers: {
      amu: [[73.6, 37.0], [72.0, 37.3], [70.5, 37.25], [69.2, 37.2], [68.0, 37.05], [67.3, 37.2], [66.2, 37.4], [65.2, 37.85], [64.3, 38.5], [63.6, 39.1], [62.5, 40.1], [61.6, 40.9], [61.1, 41.35], [60.6, 41.75], [59.9, 42.15], [59.45, 42.6], [59.2, 43.15], [59.4, 43.65]],
      syr: [[74.0, 41.2], [72.9, 40.95], [71.7, 40.95], [70.8, 40.6], [69.6, 40.3], [69.0, 40.9], [68.6, 41.8], [68.3, 42.7], [67.8, 43.5], [66.8, 44.2], [65.5, 44.85], [64.0, 45.3], [62.7, 45.65], [61.75, 46.05]],
      naryn: [[76.2, 41.5], [75.0, 41.4], [74.0, 41.2]],
      kara: [[73.6, 40.5], [72.8, 40.7], [72.1, 40.85], [71.7, 40.95]],
      zar: [[68.6, 39.35], [67.6, 39.5], [66.95, 39.62], [66.25, 39.9], [65.4, 40.1], [64.6, 39.85], [64.0, 39.55]],
      kashka: [[67.3, 38.9], [66.5, 38.95], [65.8, 38.85], [65.2, 39.0]],
      chirchik: [[70.4, 41.9], [69.9, 41.6], [69.4, 41.2], [69.0, 40.95]],
      murgab: [[63.2, 35.6], [62.8, 36.4], [62.0, 37.3], [61.9, 37.9]],
      tejen: [[61.0, 35.4], [60.7, 36.6], [60.5, 37.4]],
      chu: [[75.6, 42.6], [74.6, 43.0], [73.2, 44.1], [71.4, 45.0], [70.0, 45.4]],
      ili: [[81.0, 43.9], [79.0, 43.8], [77.6, 44.2], [76.0, 45.0], [75.0, 45.8]],
      ural: [[58.8, 51.6], [56.6, 51.8], [55.1, 51.8], [53.2, 51.4], [51.4, 51.0], [51.6, 49.6], [52.0, 48.0], [51.9, 47.0]]
    },
    /* Государства середины XIX века (приблизительно, по карте учебника, с. 9) */
    iran: [[46, 34], [46, 38.7], [48.6, 38.6], [49.5, 37.3], [51.5, 36.7], [53.9, 37.0], [54.8, 37.45], [55.8, 37.95], [57.0, 38.2], [58.2, 37.8], [59.3, 37.4], [60.3, 36.7], [61.2, 36.6], [61.1, 35.6], [61.3, 34]],
    afghan: [[61.3, 34], [61.1, 35.6], [62.4, 35.3], [63.6, 36.6], [64.6, 37.4], [66.0, 37.05], [67.6, 37.0], [69.2, 37.05], [70.6, 37.6], [71.6, 37.1], [72.9, 37.2], [74.8, 37.1], [74.8, 34]],
    china: [[74.8, 34], [74.8, 37.1], [75.0, 38.4], [75.6, 39.4], [76.4, 40.3], [77.6, 40.9], [78.8, 41.4], [80.0, 42.1], [80.6, 43.0], [82.5, 43.3], [82.5, 34]],
    khivaDep: [[50.4, 45.4], [53.4, 45.9], [55.6, 45.5], [57.5, 44.5], [57.1, 43.6], [57.3, 42.4], [57.9, 41.4], [58.9, 40.6], [60.0, 40.25], [61.2, 40.45], [61.9, 39.4], [62.6, 38.7], [63.1, 37.7], [62.9, 36.3], [62.4, 35.3], [61.1, 35.6], [61.2, 36.6], [60.3, 36.7], [59.3, 37.4], [58.2, 37.8], [57.0, 38.2], [55.8, 37.95], [54.8, 37.45], [53.9, 37.0], [53.6, 38.4], [53.2, 39.9], [53.0, 41.6], [51.8, 43.0], [50.9, 44.2]],
    khiva: [[57.5, 44.5], [58.3, 44.3], [59.0, 43.9], [60.2, 43.6], [61.2, 43.2], [62.0, 42.6], [62.4, 41.6], [62.0, 40.9], [61.2, 40.45], [60.0, 40.25], [58.9, 40.6], [57.9, 41.4], [57.3, 42.4], [57.1, 43.6]],
    bukhara: [[61.4, 44.6], [62.6, 44.25], [63.2, 44.2], [64.0, 43.65], [65.6, 43.05], [66.6, 42.3], [67.6, 41.4], [68.2, 40.5], [68.5, 39.8], [69.4, 39.5], [70.4, 39.3], [71.6, 39.4], [72.6, 39.2], [73.6, 38.6], [74.5, 37.9], [74.8, 37.1], [72.9, 37.2], [71.6, 37.1], [70.6, 37.6], [69.2, 37.05], [67.6, 37.0], [66.0, 37.05], [64.6, 37.4], [63.6, 37.9], [62.6, 38.7], [61.9, 39.4], [61.2, 40.45], [62.0, 40.9], [62.4, 41.6], [62.0, 42.6], [61.2, 43.2], [60.9, 43.9]],
    kokand: [[63.0, 45.0], [63.4, 45.9], [64.6, 46.2], [66.0, 46.1], [67.0, 45.8], [69.0, 45.2], [71.0, 44.7], [73.5, 44.1], [76.0, 43.9], [78.6, 43.5], [80.6, 43.0], [80.0, 42.1], [78.8, 41.4], [77.6, 40.9], [76.4, 40.3], [75.6, 39.4], [74.6, 39.2], [73.2, 39.45], [72.6, 39.2], [71.6, 39.4], [70.4, 39.3], [69.4, 39.5], [68.5, 39.8], [68.2, 40.5], [67.6, 41.4], [66.6, 42.3], [65.6, 43.05], [64.0, 43.65], [63.2, 44.2]],
    contested: [[69.4, 39.5], [70.4, 39.3], [71.6, 39.4], [72.6, 39.2], [72.8, 38.2], [72.4, 37.25], [71.6, 37.1], [70.6, 37.6], [69.6, 37.6], [69.2, 38.4]],
    /* рельеф */
    mountains: [
      [[66.8, 39.2], [68.5, 39.6], [70.5, 39.6], [72.5, 39.5], [74.0, 39.6], [75.5, 39.7], [76.6, 40.4], [78.5, 41.2], [80.5, 42.2], [81.5, 43.2], [80.0, 43.4], [78.0, 43.0], [76.0, 42.9], [74.0, 42.7], [72.2, 42.3], [70.6, 41.9], [70.2, 41.3], [71.6, 41.5], [73.2, 41.6], [74.0, 41.0], [73.4, 40.25], [72.0, 39.95], [70.5, 39.95], [69.0, 39.9], [67.6, 39.75]],
      [[69.4, 38.5], [71.0, 38.9], [72.5, 38.9], [74.0, 38.6], [75.3, 38.4], [75.2, 37.0], [74.0, 36.6], [72.4, 36.6], [71.0, 36.9], [70.0, 37.6]],
      [[66.0, 35.2], [68.0, 35.6], [70.0, 35.9], [71.6, 36.2], [73.0, 35.6], [71.0, 35.2], [69.0, 34.8], [67.0, 34.5]],
      [[54.0, 38.2], [55.8, 38.4], [57.5, 38.4], [59.2, 37.7], [60.6, 36.9], [59.6, 36.6], [57.8, 37.2], [56.0, 37.5], [54.6, 37.6]],
      [[81.5, 41.8], [78.0, 40.4], [76.6, 39.9], [78.5, 39.6], [82.5, 40.6]]
    ],
    deserts: {
      kyzylkum: [[61.8, 43.4], [63.8, 43.3], [65.6, 42.4], [66.5, 41.2], [65.5, 40.5], [63.5, 40.8], [62.4, 41.6]],
      karakum: [[56.0, 40.8], [58.0, 40.4], [60.5, 39.6], [61.4, 38.6], [60.0, 38.1], [57.6, 38.7], [55.8, 39.6]],
      ustyurt: [[54.8, 45.0], [56.8, 44.9], [57.4, 43.6], [57.2, 42.4], [55.8, 42.0], [54.6, 43.0]]
    },
    fergana: [[70.5, 40.1], [71.2, 39.9], [72.2, 40.1], [73.2, 40.4], [73.5, 40.8], [72.8, 41.2], [71.8, 41.3], [70.9, 41.1], [70.3, 40.7]],
    zarValley: [[64.0, 39.4], [65.3, 39.75], [66.3, 39.55], [67.2, 39.4], [68.3, 39.2], [68.3, 39.6], [67.0, 39.9], [66.1, 40.15], [65.0, 40.25], [64.0, 40.0]],
    khorezm: [[59.1, 43.2], [59.8, 42.9], [60.6, 42.1], [61.2, 41.6], [61.4, 41.1], [60.9, 41.0], [60.2, 41.4], [59.6, 41.9], [59.0, 42.5]]
  };
  var CITY = {
    'Бухара': [64.42, 39.77], 'Самарканд': [66.96, 39.65], 'Хива': [60.36, 41.38], 'Кят': [60.86, 41.72], 'Янги Ургенч': [60.63, 41.55],
    'Хазарасп': [61.07, 41.32], 'Кунград': [58.9, 43.07], 'Ходжейли': [59.45, 42.4], 'Гурлен': [60.4, 41.85], 'Коканд': [70.94, 40.53], 'Ташкент': [69.24, 41.3],
    'Маргилан': [71.72, 40.47], 'Риштан': [71.28, 40.36], 'Шахрихан': [72.06, 40.71], 'Чуст': [71.24, 41.0], 'Андижан': [72.34, 40.78], 'Наманган': [71.67, 41.0],
    'Ходжент': [69.63, 40.28], 'Ура-Тюбе': [69.0, 39.92], 'Джизак': [67.84, 40.12], 'Карши': [65.8, 38.86], 'Шахрисабз': [66.83, 39.06], 'Термез': [67.28, 37.22],
    'Мерв': [61.83, 37.6], 'Туркестан': [68.25, 43.3], 'Чимкент': [69.6, 42.32], 'Аулие-Ата': [71.37, 42.9], 'Ак-Мечеть': [65.5, 44.85], 'Казалинск': [62.1, 45.76],
    'Оренбург': [55.1, 51.77], 'Раим': [61.85, 46.02], 'Красноводск': [52.97, 40.02], 'Кашгар': [75.99, 39.47], 'Мешхед': [59.6, 36.3], 'Герат': [62.2, 34.35],
    'Балх': [66.9, 36.76], 'Кабул': [69.18, 34.53], 'Верный': [76.9, 43.25], 'Катта-Курган': [66.26, 39.9]
  };
  var CDEF = { 'Бухара': { dx: -9, a: 'end' }, 'Хива': { dy: 20 }, 'Коканд': { dy: 22 } };
  var NAME = { bukhara: 'БУХАРСКИЙ\nЭМИРАТ', khiva: 'ХИВИНСКОЕ\nХАНСТВО', kokand: 'КОКАНДСКОЕ\nХАНСТВО' };
  var NAMEAT = { bukhara: [66.6, 38.35], khiva: [59.3, 42.65], kokand: [74.6, 42.85] };

  /* ---------- новые города (темы 2–31) ---------- */
  [['Пишпек', 74.6, 42.87], ['Токмак', 75.3, 42.84], ['Ош', 72.8, 40.53], ['Скобелев', 71.78, 40.39], ['Нукус', 59.6, 42.46], ['Турткуль', 61.0, 41.55],
   ['Петро-Александровск', 61.0, 41.55], ['Чарджуй', 63.6, 39.1], ['Керки', 65.2, 37.83], ['Кушка', 62.35, 35.28], ['Геок-Тепе', 57.96, 38.15], ['Ашхабад', 58.38, 37.95],
   ['Кзыл-Арват', 56.27, 39.0], ['Пенджикент', 67.6, 39.5], ['Байсун', 67.2, 38.2], ['Гузар', 66.25, 38.62], ['Денау', 67.9, 38.27], ['Душанбе', 68.78, 38.56],
   ['Куляб', 69.78, 37.91], ['Гарм', 70.3, 39.0], ['Хорог', 71.55, 37.49], ['Пскент', 69.35, 40.9], ['Чиназ', 68.77, 40.94], ['Кермине', 65.03, 40.13], ['Нурата', 65.69, 40.56],
   ['Фергана', 71.78, 40.39], ['Ургенч', 60.63, 41.55], ['Чимбай', 59.8, 42.94], ['Чирчик', 69.58, 41.47], ['Ангрен', 70.14, 41.0], ['Алмалык', 69.6, 40.85], ['Бекабад', 69.27, 40.22],
   ['Навои', 65.38, 40.1], ['Газли', 63.45, 40.13], ['Зарафшан', 64.2, 41.57], ['Учкудук', 63.55, 42.15], ['Мубарек', 65.15, 39.25], ['Муйнак', 59.0, 43.77], ['Гулистан', 68.78, 40.49],
   ['Янгиер', 68.82, 40.27], ['Кызыл-Орда', 65.5, 44.85], ['Перовск', 65.5, 44.85], ['Красноводск', 52.97, 40.02], ['Мары', 61.83, 37.6], ['Алма-Ата', 76.9, 43.25], ['Фрунзе', 74.6, 42.87],
   ['Сталинабад', 68.78, 38.56], ['Ленинабад', 69.63, 40.28], ['Шахрисабз', 66.83, 39.06], ['Китаб', 66.87, 39.12], ['Каракуль', 63.85, 39.5], ['Гиждуван', 64.68, 40.1], ['Зарабулак', 66.4, 39.85],
   ['Дарваз', 70.95, 38.45], ['Каратегин', 70.3, 39.0], ['Хисар', 68.55, 38.52], ['Байрам-Али', 62.17, 37.6], ['Тахта-Базар', 62.9, 35.95], ['Кунградская', 58.9, 43.07], ['Ходжаабад', 72.45, 40.67],
   ['Кувасай', 71.98, 40.3], ['Асака', 72.24, 40.64], ['Бухара (Каган)', 64.55, 39.72], ['Каган', 64.55, 39.72], ['Самарканд ', 66.96, 39.65], ['Ура-Тюбе ', 69.0, 39.92], ['Уральск', 51.37, 51.23], ['Актюбинск', 57.2, 50.28],
   ['Иргиз', 61.27, 48.62], ['Семипалатинск', 80.25, 50.41], ['Ниязбек', 69.5, 41.47], ['Сергиополь', 80.6, 47.6], ['Копал', 79.06, 45.1], ['Тургай', 63.5, 49.63], ['Верный ', 76.9, 43.25], ['Талас', 72.24, 42.52], ['Джалал-Абад', 73.0, 40.93], ['Узген', 73.3, 40.77], ['Исфара', 70.63, 40.13], ['Канибадам', 70.43, 40.29]
  ].forEach(function (c) { if (!CITY[c[0]]) CITY[c[0]] = [c[1], c[2]]; });
  /* земли, которые меняли хозяина (для карт после 1865 года) */
  var TER = {
    kokandRest: [[70.1, 40.1], [70.2, 41.0], [70.9, 41.6], [71.8, 41.9], [72.9, 41.9], [73.8, 41.6], [74.5, 41.0], [74.2, 40.2], [73.4, 39.5], [72.6, 39.2], [71.6, 39.4], [70.8, 39.5], [70.2, 39.7]],
    bukLost66: [[67.0, 41.1], [67.6, 41.4], [68.2, 40.5], [68.5, 39.8], [69.4, 39.5], [69.9, 39.5], [69.7, 39.2], [68.6, 39.4], [67.9, 39.75], [67.3, 40.05], [66.9, 40.6]],
    bukLost68: [[65.9, 40.25], [66.6, 40.35], [67.4, 40.35], [68.0, 39.95], [68.4, 39.55], [67.6, 39.3], [66.8, 39.3], [66.0, 39.55], [65.75, 39.9]],
    khivaR: [[59.4, 43.7], [60.2, 43.6], [61.2, 43.2], [62.0, 42.6], [62.4, 41.6], [62.0, 40.9], [61.6, 40.9], [61.1, 41.35], [60.6, 41.75], [59.9, 42.15], [59.45, 42.6], [59.2, 43.15]]
  };
  /* республики советского времени (приблизительно) */
  var S = {
    uz: [[56.0, 45.0], [57.2, 45.25], [58.6, 45.55], [59.8, 45.15], [60.6, 44.75], [61.1, 44.3], [62.1, 43.55], [63.3, 43.6], [64.6, 43.7], [65.3, 43.45], [66.0, 42.95], [66.2, 42.45], [66.9, 41.85], [67.6, 41.3], [68.15, 40.95], [68.55, 40.7], [68.8, 40.95], [69.05, 41.3], [69.4, 41.55], [69.9, 42.05], [70.45, 42.15], [70.95, 42.25], [71.05, 41.85], [70.55, 41.55], [71.2, 41.45], [71.7, 41.55], [72.15, 41.15], [72.65, 41.05], [73.15, 40.85], [72.95, 40.6], [72.5, 40.45], [71.95, 40.3], [71.4, 40.3], [70.95, 40.25], [70.55, 40.4], [70.4, 40.75], [70.0, 40.95], [69.6, 40.75], [69.35, 40.45], [69.25, 40.15], [68.7, 40.05], [68.55, 39.65], [67.65, 39.55], [67.4, 39.3], [67.8, 39.05], [68.0, 38.85], [68.1, 38.4], [68.35, 38.05], [68.0, 37.6], [67.8, 37.15], [67.3, 37.2], [66.55, 37.35], [66.6, 37.85], [66.1, 38.15], [65.6, 38.3], [64.95, 38.65], [64.3, 39.0], [63.75, 39.35], [63.1, 39.85], [62.4, 40.3], [61.85, 40.95], [61.25, 41.2], [60.7, 41.2], [60.1, 41.25], [59.95, 41.55], [60.15, 41.95], [59.75, 42.2], [59.1, 42.35], [58.3, 42.6], [57.7, 42.3], [57.2, 41.75], [56.95, 41.3], [56.0, 41.3]],
    tm: [[52.6, 42.0], [54.2, 42.35], [55.3, 41.9], [55.6, 41.3], [56.0, 41.3], [56.95, 41.3], [57.2, 41.75], [57.7, 42.3], [58.3, 42.6], [59.1, 42.35], [59.75, 42.2], [60.15, 41.95], [59.95, 41.55], [60.1, 41.25], [60.7, 41.2], [61.25, 41.2], [61.85, 40.95], [62.4, 40.3], [63.1, 39.85], [63.75, 39.35], [64.3, 39.0], [64.95, 38.65], [65.6, 38.3], [66.1, 38.15], [66.6, 37.85], [66.55, 37.35], [66.0, 37.05], [64.6, 37.4], [63.6, 36.6], [62.4, 35.3], [61.1, 35.6], [61.2, 36.6], [60.3, 36.7], [59.3, 37.4], [58.2, 37.8], [57.0, 38.2], [55.8, 37.95], [54.8, 37.45], [53.9, 37.0], [52.8, 37.0], [52.4, 40.0]],
    kg: [[70.95, 42.25], [71.6, 42.75], [72.8, 42.55], [73.5, 42.45], [74.4, 42.85], [75.7, 42.85], [77.2, 42.95], [78.6, 42.85], [79.8, 42.45], [80.25, 42.1], [79.1, 41.65], [78.1, 41.05], [76.7, 40.35], [75.6, 40.6], [74.85, 40.4], [73.95, 39.6], [72.3, 39.35], [71.2, 39.55], [70.6, 39.6], [69.55, 39.95], [69.6, 40.15], [70.5, 40.1], [70.95, 40.25], [71.4, 40.3], [71.95, 40.3], [72.5, 40.45], [72.95, 40.6], [73.15, 40.85], [72.65, 41.05], [72.15, 41.15], [71.7, 41.55], [71.2, 41.45], [70.55, 41.55], [71.05, 41.85]],
    tjN: [[69.25, 40.15], [69.35, 40.45], [69.6, 40.75], [70.0, 40.95], [70.4, 40.75], [70.55, 40.4], [70.95, 40.25], [70.5, 40.1], [69.6, 40.15], [69.55, 39.95], [69.0, 39.75], [68.7, 40.05]],
    tj: [[68.7, 40.05], [69.0, 39.75], [69.55, 39.95], [70.6, 39.6], [71.2, 39.55], [72.3, 39.35], [73.95, 39.6], [74.85, 38.9], [75.1, 38.4], [74.9, 37.4], [74.8, 37.1], [72.9, 37.2], [71.6, 37.1], [70.6, 37.6], [69.2, 37.05], [67.8, 37.15], [68.0, 37.6], [68.35, 38.05], [68.1, 38.4], [68.0, 38.85], [67.8, 39.05], [67.4, 39.3], [67.65, 39.55], [68.55, 39.65]],
    kz: [[48.5, 46.9], [48.5, 49.8], [50.6, 51.6], [52.6, 51.6], [54.6, 50.6], [56.4, 50.9], [58.6, 50.8], [59.9, 50.6], [61.5, 50.8], [61.6, 53.5], [84, 53.5], [84, 47.5], [82.5, 45.3], [80.5, 44.2], [80.6, 43.1], [80.25, 42.1], [79.8, 42.45], [78.6, 42.85], [77.2, 42.95], [75.7, 42.85], [74.4, 42.85], [73.5, 42.45], [72.8, 42.55], [71.6, 42.75], [70.95, 42.25], [70.45, 42.15], [69.9, 42.05], [69.4, 41.55], [69.05, 41.3], [68.8, 40.95], [68.55, 40.7], [68.15, 40.95], [67.6, 41.3], [66.9, 41.85], [66.2, 42.45], [66.0, 42.95], [65.3, 43.45], [64.6, 43.7], [63.3, 43.6], [62.1, 43.55], [61.1, 44.3], [60.6, 44.75], [59.8, 45.15], [58.6, 45.55], [57.2, 45.25], [56.0, 45.0], [56.0, 41.3], [55.6, 41.3], [55.3, 41.9], [54.2, 42.35], [52.6, 42.0], [50.8, 44.2], [49.2, 45.9]],
    kk: [[56.0, 45.0], [57.2, 45.25], [58.6, 45.55], [59.8, 45.15], [60.6, 44.75], [61.1, 44.3], [62.1, 43.55], [63.3, 43.6], [64.6, 43.7], [64.3, 43.0], [62.8, 42.2], [61.9, 41.75], [61.4, 41.35], [61.0, 41.45], [60.7, 41.75], [60.5, 42.0], [60.15, 41.95], [59.75, 42.2], [59.1, 42.35], [58.3, 42.6], [57.7, 42.3], [57.2, 41.75], [56.95, 41.3], [56.0, 41.3]],
    cn: [[74.8, 34], [74.9, 37.4], [75.1, 38.4], [74.85, 38.9], [73.95, 39.6], [74.85, 40.4], [75.6, 40.6], [76.7, 40.35], [78.1, 41.05], [79.1, 41.65], [80.25, 42.1], [80.6, 43.1], [80.5, 44.2], [82.5, 45.3], [84, 47.5], [84, 34]],
    aral1990: [[58.6, 45.4], [59.4, 45.9], [60.6, 46.3], [61.4, 46.1], [61.2, 45.3], [60.4, 44.6], [59.4, 44.3], [58.7, 44.6]],
    aral2010: [[58.55, 45.2], [58.9, 45.6], [59.25, 45.4], [59.0, 44.7], [58.6, 44.6], [58.45, 44.9]]
  };
  var SCOL = { uz: '#ffe17a', tm: '#ffcdb8', kg: '#cfe9d6', tj: '#dcc1ef', kz: '#e9efc4', kk: '#ffc98a' };
  /* какие земли закрашиваются цветом России в каждом году */
  var ERA = {
    e1865: { ru: ['kokand'], kok: true },
    e1866: { ru: ['kokand', 'bukLost66'], kok: true },
    e1868: { ru: ['kokand', 'bukLost66', 'bukLost68'], kok: true },
    e1873: { ru: ['kokand', 'bukLost66', 'bukLost68', 'khivaR'], kok: true },
    e1876: { ru: ['kokand', 'bukLost66', 'bukLost68', 'khivaR'], bukEast: true },
    e1885: { ru: ['kokand', 'bukLost66', 'bukLost68', 'khivaR', 'khivaDep'], bukEast: true }
  };

  /* ---------- проекция и рисование ---------- */
  function F(x) { return (+x).toFixed(1); }
  function frame(v) {
    var lon0 = v[0], lon1 = v[1], lat0 = v[2], lat1 = v[3], W = v[4] || 960, c = Math.cos((lat0 + lat1) / 2 * Math.PI / 180), k = W / ((lon1 - lon0) * c);
    return { W: W, H: Math.round((lat1 - lat0) * k), k: k, p: function (lon, lat) { return [(lon - lon0) * c * k, (lat1 - lat) * k]; } };
  }
  /* ломаная граница: каждый отрезок разбивается на мелкие шаги со смещением — получаются «зубцы» */
  function rnd(seed) { var r = seed; return function () { r = (r * 9301 + 49297) % 233280; return r / 233280; }; }
  function jag(pts, closed, step, amp, seed) {
    var R = rnd(seed || 7), out = [], n = pts.length, last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.max(1, Math.round(len / step));
      out.push(a);
      for (var j = 1; j < m; j++) { var t = j / m, off = (R() - .5) * 2 * amp; out.push([a[0] + dx * t - dy / len * off, a[1] + dy * t + dx / len * off]); }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  function poly(fr, pts, closed, step, amp, seed) {
    var q = jag(pts, closed, step, amp, seed).map(function (p) { return fr.p(p[0], p[1]); });
    return 'M' + q.map(function (p) { return F(p[0]) + ' ' + F(p[1]); }).join(' L') + (closed ? 'Z' : '');
  }
  function tr(s) { return typeof window.__ === 'function' ? window.__(String(s)) : String(s); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function txt(x, y, s, o) {
    o = o || {};
    var fs = o.s || 15, lines = tr(s).split('\n'), lh = fs * 1.15;
    var st = 'fill:' + (o.c || COL.ink) + ';font-size:' + F(fs) + 'px;font-weight:' + (o.w || 700) + (o.i ? ';font-style:italic' : '') + (o.ls ? ';letter-spacing:' + o.ls + 'px' : '') + ';font-family:Manrope,Inter,system-ui,sans-serif';
    return lines.map(function (ln, i) {
      var yy = y + (i - (lines.length - 1) / 2) * lh;
      return '<text x="' + F(x) + '" y="' + F(yy) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || COL.ink) + '" style="' + st + '"' + (o.rot ? ' transform="rotate(' + o.rot + ' ' + F(x) + ' ' + F(y) + ')"' : '') +
        (o.halo === false ? '' : ' stroke="' + (o.hc || 'rgba(255,255,255,.9)') + '" stroke-width="' + F(o.hw || fs * .26) + '" paint-order="stroke" stroke-linejoin="round"') + '>' + esc(ln) + '</text>';
    }).join('');
  }
  function wrap(s, max) { var out = [], cur = ''; tr(s).split(' ').forEach(function (w) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); if (window.__wrapped) out.forEach(function (l) { window.__wrapped.add(l); }); return out; }

  var uid = 0;
  /* opts:
     title, view [lon0, lon1, lat0, lat1, W], fs (масштаб шрифта), focus: ['bukhara'...],
     cities: ['Бухара', {n, dx, dy, a, big}], labels: [{t, lon, lat, s, c, i, rot, w}],
     arrows: [{from:[lon,lat], to:[lon,lat], t, c, bend, dash}], callouts: [{t, lon, lat, dx, dy}],
     marks: [{lon, lat, t, c}], areas: [{pts, fill, hatch, stroke}],
     hide: {contested, khivaDep}, fergana, zarValley, khorezm, legend: [[цвет, текст, тип]], info: {h, items: ['…']}
  */
  function map(o) {
    var fr = frame(o.view || [48.5, 82, 34.6, 52.2, 960]), W = fr.W, H = fr.H, id = 'hm' + (++uid), K = o.fs || 1, s = '';
    var step = 3.4 / fr.k, amp = 1.3 / fr.k;          // зубцы ~3 px при любом масштабе
    var T = function (x, y, t, op) { op = op || {}; var q = {}; for (var k in op) q[k] = op[k]; q.s = (op.s || 15) * K; return txt(x, y, t, q); };
    var focus = o.focus || [];
    var isF = function (k) { return focus.indexOf(k) >= 0; };
    s += '<defs>' +
      '<pattern id="' + id + 'hd" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="' + COL.khivaDep + '"/><rect width="3.5" height="10" fill="#ffa894"/></pattern>' +
      '<pattern id="' + id + 'hc" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="9" height="9" fill="#ffe8a8"/><rect width="3.5" height="9" fill="#ff9a9a"/></pattern>' +
      '<pattern id="' + id + 'mt" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M2 16 L9 5 L16 16 M12 16 L18 8 L24 16" fill="none" stroke="' + COL.mount + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 5 L11 9 L8 9 Z M18 8 L19.5 11 L17 11 Z" fill="#fff" opacity=".85"/></pattern>' +
      '<pattern id="' + id + 'ds" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.1" fill="#c9a86a"/><circle cx="10" cy="10" r="1.1" fill="#c9a86a"/><path d="M5 12 q2 -2 4 0" fill="none" stroke="#c9a86a" stroke-width="1"/></pattern>' +
      '<pattern id="' + id + 'hu" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="' + SCOL.uz + '"/><rect width="3" height="10" fill="#c9a6ef"/></pattern>' +
      '<marker id="' + id + 'ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + COL.red + '"/></marker>' +
      '<marker id="' + id + 'ab" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + COL.blue + '"/></marker>' +
      '<marker id="' + id + 'ag" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + COL.green + '"/></marker>' +
      '<clipPath id="' + id + 'cl"><rect width="' + W + '" height="' + H + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + 'cl)"><rect width="' + W + '" height="' + H + '" fill="' + COL.russia + '"/>';
    var sq = Math.sqrt(K);
    var bline = function (k) { return ' stroke="' + COL.border + '" stroke-width="' + F(1.7 * sq) + '" stroke-dasharray="' + F(7 * sq) + ' ' + F(4.5 * sq) + '" stroke-linejoin="round"'; };
    var era = o.era && ERA[o.era], sov = o.sov, paths = {};
    if (sov) {
      /* советское время: республики */
      var rep = sov === '1924' ? ['kz', 'tm', 'kg', 'uz', 'tj'] : ['kz', 'tm', 'kg', 'uz', 'tj'];
      rep.forEach(function (k, i) {
        var pts = k === 'uz' && sov !== '1924' ? S.uz : S[k];
        paths[k] = poly(fr, pts, true, step, amp, 101 + i);
        s += '<path d="' + paths[k] + '" fill="' + SCOL[k] + '"' + bline() + '/>';
      });
      paths.tjN = poly(fr, S.tjN, true, step, amp, 111);
      s += '<path d="' + paths.tjN + '" fill="' + (sov === '1924' ? SCOL.uz : SCOL.tj) + '"' + bline() + '/>';
      if (sov === '1924') s += '<path d="' + paths.tj + '" fill="url(#' + id + 'hu)" stroke="' + COL.border + '" stroke-width="' + F(1.4 * sq) + '" stroke-dasharray="3 3"/>';
      paths.kk = poly(fr, S.kk, true, step, amp, 113);
      s += '<path d="' + paths.kk + '" fill="' + (sov === '1924' ? SCOL.kz : SCOL.kk) + '" stroke="' + COL.border + '" stroke-width="' + F(1.4 * sq) + '" stroke-dasharray="3 3"/>';
      s += '<path d="' + poly(fr, G.iran, true, step, amp, 11) + '" fill="' + COL.iran + '"' + bline() + '/>';
      s += '<path d="' + poly(fr, G.afghan, true, step, amp, 13) + '" fill="' + COL.afghan + '"' + bline() + '/>';
      s += '<path d="' + poly(fr, S.cn, true, step, amp, 17) + '" fill="' + COL.china + '"' + bline() + '/>';
    } else {
    s += '<path d="' + poly(fr, G.iran, true, step, amp, 11) + '" fill="' + COL.iran + '"' + bline() + '/>';
    s += '<path d="' + poly(fr, G.afghan, true, step, amp, 13) + '" fill="' + COL.afghan + '"' + bline() + '/>';
    s += '<path d="' + poly(fr, G.china, true, step, amp, 17) + '" fill="' + COL.china + '"' + bline() + '/>';
    if (!(o.hide && o.hide.khivaDep)) s += '<path d="' + poly(fr, G.khivaDep, true, step, amp, 19) + '" fill="url(#' + id + 'hd)"' + bline() + '/>';
    ['bukhara', 'kokand', 'khiva'].forEach(function (k, i) { paths[k] = poly(fr, G[k], true, step, amp, 23 + i * 6); s += '<path d="' + paths[k] + '" fill="' + COL[k] + '"' + bline() + '/>'; });
    if (era && era.bukEast) s += '<path d="' + poly(fr, G.contested, true, step, amp, 41) + '" fill="' + COL.bukhara + '" stroke="none"/>';
    else if (!(o.hide && o.hide.contested)) s += '<path d="' + poly(fr, G.contested, true, step, amp, 41) + '" fill="url(#' + id + 'hc)" stroke="' + COL.red + '" stroke-width="' + F(2 * sq) + '" stroke-dasharray="5 4"/>';
    if (era) {
      /* завоёванные земли — цветом Российской империи */
      era.ru.forEach(function (k, i) { var pts = G[k] || TER[k]; paths['ru_' + k] = poly(fr, pts, true, step, amp, k === 'kokand' ? 29 : k === 'khivaDep' ? 19 : 121 + i); s += '<path d="' + paths['ru_' + k] + '" fill="' + COL.russia + '"' + bline() + '/>'; });
      if (era.kok) { paths.kokand = poly(fr, TER.kokandRest, true, step, amp, 131); s += '<path d="' + paths.kokand + '" fill="' + COL.kokand + '"' + bline() + '/>'; }
    }
    }
    Object.keys(G.deserts).forEach(function (k, i) { s += '<path d="' + poly(fr, G.deserts[k], true, step * 2, amp, 51 + i) + '" fill="url(#' + id + 'ds)" opacity=".8"/>'; });
    G.mountains.forEach(function (m, i) { s += '<path d="' + poly(fr, m, true, step * 2, amp * 1.5, 61 + i) + '" fill="url(#' + id + 'mt)" opacity=".9"/>'; });
    if (o.fergana) s += '<path d="' + poly(fr, G.fergana, true, step, amp * .7, 43) + '" fill="#9fdc8a" stroke="' + COL.green + '" stroke-width="2.4"/>';
    if (o.zarValley) s += '<path d="' + poly(fr, G.zarValley, true, step, amp * .7, 47) + '" fill="#9fdc8a" stroke="' + COL.green + '" stroke-width="2.4"/>';
    if (o.khorezm) s += '<path d="' + poly(fr, G.khorezm, true, step, amp * .7, 49) + '" fill="#9fdc8a" stroke="' + COL.green + '" stroke-width="2.4"/>';
    (o.areas || []).forEach(function (a, i) { s += '<path d="' + poly(fr, a.pts, true, step, amp, 71 + i) + '" fill="' + (a.hatch ? 'url(#' + id + 'hc)' : a.fill) + '" stroke="' + (a.stroke || COL.red) + '" stroke-width="' + F(2.6 * sq) + '" stroke-dasharray="' + (a.dash || '7 4') + '"/>'; });
    // выделенное государство: толстая красная граница поверх
    focus.forEach(function (k) { if (paths[k]) s += '<path d="' + paths[k] + '" fill="none" stroke="' + COL.red + '" stroke-width="' + F(4 * sq) + '" stroke-linejoin="round"/>'; });
    // воды
    s += '<path d="' + poly(fr, G.caspian, true, step, amp * .8, 81) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.8"/>';
    if (o.aralShrink) s += '<path d="' + poly(fr, G.aral, true, step, amp * .8, 83) + '" fill="#efe4c8" stroke="' + COL.seaEdge + '" stroke-width="1.6" stroke-dasharray="6 4"/><path d="' + poly(fr, S['aral' + o.aralShrink], true, step, amp * .6, 84) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.8"/>';
    else s += '<path d="' + poly(fr, G.aral, true, step, amp * .8, 83) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.8"/>';
    s += '<path d="' + poly(fr, G.balkhash, true, step, amp * .6, 85) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.5"/>';
    s += '<path d="' + poly(fr, G.issyk, true, step, amp * .6, 87) + '" fill="' + COL.sea + '" stroke="' + COL.seaEdge + '" stroke-width="1.5"/>';
    Object.keys(G.rivers).forEach(function (k, i) {
      var big = k === 'amu' || k === 'syr';
      s += '<path d="' + poly(fr, G.rivers[k], false, step * 1.4, amp * .9, 91 + i) + '" fill="none" stroke="' + COL.river + '" stroke-width="' + F((big ? 3 : 1.8) * sq) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    if (o.under) s += o.under(fr, id, T);
    var L = function (t, lon, lat, op) { var q = fr.p(lon, lat); return T(q[0], q[1], t, op); };
    if (o.nature !== false) {
      s += L('Каспийское\nморе', 51.0, 41.2, { c: '#0d4f8a', i: 1, s: 16 }) + L('Аральское\nморе', 60.15, 45.25, { c: '#0d4f8a', i: 1, s: 14 });
      s += L('Амударья', 62.55, 39.75, { c: '#0d4f8a', i: 1, s: 14, rot: -42 }) + L('Сырдарья', 66.2, 44.75, { c: '#0d4f8a', i: 1, s: 14, rot: -26 });
      s += L('Кызылкум', 64.0, 42.15, { c: '#7a4f0e', i: 1, s: 15 }) + L('Каракумы', 58.4, 39.4, { c: '#7a4f0e', i: 1, s: 15 }) + L('Устюрт', 55.4, 44.4, { c: '#7a4f0e', i: 1, s: 14 });
      s += L('Тянь-Шань', 76.4, 41.25, { c: '#4d3a28', i: 1, s: 15 }) + L('Памир', 73.6, 37.75, { c: '#4d3a28', i: 1, s: 15 }) + L('Гиндукуш', 71.6, 35.75, { c: '#4d3a28', i: 1, s: 13 });
      s += L('оз. Балхаш', 76.2, 47.05, { c: '#0d4f8a', i: 1, s: 12 }) + L('Иссык-Куль', 79.6, 42.45, { c: '#0d4f8a', i: 1, s: 12 });
    }
    if (sov && o.states !== false) {
      s += L(sov === '1924' ? 'РСФСР' : 'РСФСР', 54.5, 51.4, { s: 16, w: 800, ls: 1, c: '#24501a' }) + L(sov === '1924' ? 'КАЗАХСКАЯ АССР\n(в составе РСФСР)' : 'КАЗАХСКАЯ ССР', 69.0, 46.6, { s: 16, w: 800, c: '#3d4a12' });
      s += L('ИРАН', 57.0, 35.6, { s: 18, w: 800, ls: 2, c: COL.ink }) + L('АФГАНИСТАН', 65.6, 35.4, { s: 17, w: 800, ls: 1.5, c: COL.ink }) + L('КИТАЙ', 79.0, 38.4, { s: 16, w: 800, c: COL.ink });
      s += L(sov === '1924' ? 'ТУРКМЕНСКАЯ\nССР' : 'ТУРКМЕНСКАЯ\nССР', 58.6, 39.4, { s: 16, w: 800, c: COL.ink }) + L('УЗБЕКСКАЯ ССР', (o.uzAt || [64.4, 41.0])[0], (o.uzAt || [64.4, 41.0])[1], { s: isF('uz') ? 20 : 17, w: 800, c: COL.ink });
      s += L(sov === '1924' ? 'Кара-Киргизская\nавт. область' : sov === '1929' ? 'Киргизская\nАССР' : 'КИРГИЗСКАЯ\nССР', 75.6, 41.5, { s: 15, w: 800, c: COL.ink });
      s += L(sov === '1924' ? 'Таджикская\nАССР' : 'ТАДЖИКСКАЯ\nССР', 71.4, 38.3, { s: 15, w: 800, c: COL.ink });
      s += L(sov === '1924' ? 'Кара-Калпакская\nавт. область' : sov === '1929' ? 'Каракалпакская\nАССР' : 'Каракалпакская\nАССР', 59.0, 43.9, { s: 13, w: 800, c: COL.ink });
    } else if (o.states !== false) {
      s += L('РОССИЙСКАЯ ИМПЕРИЯ', 63.5, 49.7, { s: 21, w: 800, ls: 2, c: '#24501a' }) + (era ? '' : L('Земли казахских жузов', 69.5, 47.6, { s: 15, w: 700, c: '#24501a' }));
      s += L('ИРАН', 57.0, 35.6, { s: 18, w: 800, ls: 2, c: COL.ink }) + L('АФГАНИСТАН', 65.6, 35.4, { s: 17, w: 800, ls: 1.5, c: COL.ink }) + L('ВОСТОЧНЫЙ\nТУРКЕСТАН\n(Китай)', 79.0, 37.9, { s: 15, w: 800, c: COL.ink });
      var NM = o.names || {};
      ['bukhara', 'khiva', 'kokand'].forEach(function (k) {
        if (era && k === 'kokand' && !era.kok) return;
        var at = (o.nameAt && o.nameAt[k]) || (era && k === 'kokand' ? [72.2, 41.15] : NAMEAT[k]);
        s += L(NM[k] || NAME[k], at[0], at[1], { s: isF(k) ? 21 : (era && k === 'kokand' ? 14 : 17), w: 800, c: COL.ink, ls: .5 });
      });
    }
    (o.labels || []).forEach(function (l) { s += L(l.t, l.lon, l.lat, { s: l.s || 14, c: l.c || COL.mute, i: l.i, w: l.w || 700, rot: l.rot }); });
    (o.arrows || []).forEach(function (a) {
      var p1 = fr.p(a.from[0], a.from[1]), p2 = fr.p(a.to[0], a.to[1]), mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, dx = p2[0] - p1[0], dy = p2[1] - p1[1], b = a.bend == null ? .16 : a.bend;
      var c = a.c || COL.red, m = c === COL.blue ? 'ab' : c === COL.green ? 'ag' : 'ar';
      s += '<path d="M' + F(p1[0]) + ' ' + F(p1[1]) + ' Q' + F(mx - dy * b) + ' ' + F(my + dx * b) + ' ' + F(p2[0]) + ' ' + F(p2[1]) + '" fill="none" stroke="' + c + '" stroke-width="' + F((a.w || 3.6) * sq) + '" stroke-linecap="round"' + (a.dash ? ' stroke-dasharray="' + a.dash + '"' : '') + ' marker-end="url(#' + id + m + ')"/>';
      if (a.t) {
        var lt = a.lt == null ? .5 : a.lt, cx0 = mx - dy * b, cy0 = my + dx * b, lx = (1 - lt) * (1 - lt) * p1[0] + 2 * (1 - lt) * lt * cx0 + lt * lt * p2[0], ly = (1 - lt) * (1 - lt) * p1[1] + 2 * (1 - lt) * lt * cy0 + lt * lt * p2[1], fs = 13 * K, tw = tr(a.t).length * fs * .6 + 12;
        s += '<rect x="' + F(lx - tw / 2) + '" y="' + F(ly - fs * .95) + '" width="' + F(tw) + '" height="' + F(fs * 1.5) + '" rx="5" fill="#fff" stroke="' + c + '" stroke-width="1.6"/>' + txt(lx, ly + fs * .2, a.t, { s: fs, c: c, w: 800, halo: false });
      }
    });
    if (o.extra) s += o.extra(fr, id, T);
    var city = function (c, isOwn) {
      var name = c.n || c, ll = CITY[name]; if (!ll) return '';
      var D0 = CDEF[name] || {}; if (typeof c !== 'object') c = { n: name, dx: D0.dx, dy: D0.dy, a: D0.a };
      var q = fr.p(ll[0], ll[1]), big = (typeof c === 'object' && c.big) || (o.big || []).indexOf(name) >= 0, dx = (c.dx == null ? 8 : c.dx) * K, dy = (c.dy == null ? -6 : c.dy) * K, r = (big ? 6 : isOwn ? 4.6 : 3.6) * sq;
      return (big ? '<rect x="' + F(q[0] - r) + '" y="' + F(q[1] - r) + '" width="' + F(2 * r) + '" height="' + F(2 * r) + '" fill="' + COL.red + '" stroke="#fff" stroke-width="2"/>' : '<circle cx="' + F(q[0]) + '" cy="' + F(q[1]) + '" r="' + F(r) + '" fill="' + COL.ink + '" stroke="#fff" stroke-width="1.6"/>') +
        T(q[0] + dx, q[1] + dy, name, { a: c.a || 'start', s: big ? 16 : isOwn ? 14 : 12, w: big ? 800 : 700, c: isOwn || big ? COL.ink : COL.mute });
    };
    var own = (o.cities || []).map(function (c) { return c.n || c; });
    if (o.context) ['Бухара', 'Самарканд', 'Хива', 'Коканд', 'Ташкент', 'Мерв', 'Кашгар', 'Оренбург', 'Мешхед', 'Балх'].forEach(function (n) { if (own.indexOf(n) < 0) s += city(n, false); });
    (o.cities || []).forEach(function (c) { s += city(c, true); });
    (o.marks || []).forEach(function (m) {
      var q = fr.p(m.lon, m.lat), c = m.c || COL.red, fs = 13 * K, tw = tr(m.t).length * fs * .6 + 12, up = (m.up || 22) * K;
      s += '<path d="M' + F(q[0]) + ' ' + F(q[1]) + ' v' + F(-up) + '" stroke="' + c + '" stroke-width="2.4"/><rect x="' + F(q[0] - (m.left ? tw : 0)) + '" y="' + F(q[1] - up - fs * 1.4) + '" width="' + F(tw) + '" height="' + F(fs * 1.5) + '" rx="4" fill="' + c + '"/>' + txt(q[0] + (m.left ? -tw / 2 : tw / 2), q[1] - up - fs * .42, m.t, { s: fs, c: '#fff', w: 800, halo: false });
    });
    (o.callouts || []).forEach(function (c) {
      var q = fr.p(c.lon, c.lat), fs = 13 * K, lines = wrap(c.t, c.max || 24), w = Math.max.apply(null, lines.map(function (l) { return l.length; })) * fs * .57 + 22, h = lines.length * fs * 1.22 + 14;
      var dx = (c.dx == null ? 30 : c.dx) * K, dy = (c.dy == null ? -60 : c.dy) * K, bx = q[0] + dx - (dx < 0 ? w : 0), by = q[1] + dy - h / 2;
      s += '<path d="M' + F(q[0]) + ' ' + F(q[1]) + ' L' + F(dx < 0 ? bx + w : bx) + ' ' + F(by + h / 2) + '" stroke="#3b3f46" stroke-width="1.8"/><rect x="' + F(bx) + '" y="' + F(by) + '" width="' + F(w) + '" height="' + F(h) + '" rx="8" fill="' + (c.bg || '#fffbe6') + '" stroke="#3b3f46" stroke-width="1.5"/>';
      lines.forEach(function (l, i) { s += txt(bx + w / 2, by + 7 + fs + i * fs * 1.22, l, { s: fs, w: 700, halo: false }); });
    });
    if (o.inset) {
      var iw = (o.insetW || 190) * K, full = frame([48.5, 82, 34.6, 52.2, iw]), ih = full.H, ix0 = o.insetLeft ? 10 : W - iw - 10, iy0 = H - ih - 10;
      var ip = function (pts) { return 'M' + pts.map(function (p) { var q = full.p(p[0], p[1]); return F(ix0 + q[0]) + ' ' + F(iy0 + q[1]); }).join(' L') + 'Z'; };
      s += '<rect x="' + F(ix0 - 3) + '" y="' + F(iy0 - 3) + '" width="' + F(iw + 6) + '" height="' + F(ih + 6) + '" fill="#fff" stroke="' + COL.title + '" stroke-width="1.5"/><rect x="' + F(ix0) + '" y="' + F(iy0) + '" width="' + F(iw) + '" height="' + F(ih) + '" fill="' + COL.russia + '"/>';
      [['iran', COL.iran], ['afghan', COL.afghan], ['china', COL.china], ['khivaDep', COL.khivaDep], ['bukhara', COL.bukhara], ['kokand', COL.kokand], ['khiva', COL.khiva], ['caspian', COL.sea], ['aral', COL.sea]].forEach(function (x) { s += '<path d="' + ip(G[x[0]]) + '" fill="' + x[1] + '" stroke="#8a7f70" stroke-width=".6"/>'; });
      var v = o.view, a = full.p(v[0], v[3]), b = full.p(v[1], v[2]);
      s += '<rect x="' + F(ix0 + Math.max(0, a[0])) + '" y="' + F(iy0 + Math.max(0, a[1])) + '" width="' + F(Math.min(iw, b[0]) - Math.max(0, a[0])) + '" height="' + F(Math.min(ih, b[1]) - Math.max(0, a[1])) + '" fill="none" stroke="' + COL.red + '" stroke-width="2.4"/>';
    }
    s += '</g>';
    if (o.title) {
      var tls = tr(o.title).split('\n'), mx = Math.max.apply(null, tls.map(function (x) { return x.length; })), tfs = Math.min(18 * K, (W - 40) / (mx * .55)), th = 14 + tls.length * tfs * 1.2;
      s += '<rect x="0" y="0" width="' + W + '" height="' + F(th) + '" fill="' + COL.title + '"/>' + txt(W / 2, th / 2 + tfs * .35 - (tls.length - 1) * tfs * .0, o.title, { s: tfs, w: 800, c: '#fff', halo: false });
      s += '<g transform="translate(' + F(W - 24 * K) + ' ' + F(th + 36 * K) + ')"><path d="M0 ' + F(-14 * K) + ' L' + F(6 * K) + ' ' + F(8 * K) + ' L0 ' + F(3 * K) + ' L' + F(-6 * K) + ' ' + F(8 * K) + ' Z" fill="' + COL.ink + '"/>' + txt(0, -18 * K, 'С', { s: 12 * K, w: 800 }) + '</g>';
    }
    s += '<rect x="0.75" y="0.75" width="' + (W - 1.5) + '" height="' + (H - 1.5) + '" fill="none" stroke="' + COL.title + '" stroke-width="1.5"/>';
    // нижняя панель: легенда на всю ширину, ниже — полоса «Главное»
    var fsP = 14 * K, rh = 25 * K;
    var leg = (o.legend || []).slice();
    if (o.stdLegend !== false && sov) leg = leg.concat([[SCOL.uz, 'Узбекская ССР'], [SCOL.kz, 'Казахская ' + (sov === '1924' ? 'АССР' : 'ССР')], [SCOL.tm, 'Туркменская ССР'], [SCOL.kg, sov === '1924' ? 'Кара-Киргизская АО' : sov === '1929' ? 'Киргизская АССР' : 'Киргизская ССР'], [SCOL.tj, sov === '1924' ? 'Таджикская АССР' : 'Таджикская ССР'], [COL.russia, 'РСФСР (Россия)'], ['', 'граница республик', 'border']]);
    else if (o.stdLegend !== false && era) leg = leg.concat([[COL.russia, 'Российская империя'], [COL.bukhara, 'Бухарский эмират']].concat(era.kok ? [[COL.kokand, 'Кокандское ханство']] : []).concat([[COL.khiva, 'Хивинское ханство']]).concat(era.ru.indexOf('khivaDep') < 0 ? [['', 'земли, зависимые от Хивы', 'hd']] : []).concat([['', 'граница государства', 'border']]));
    else if (o.stdLegend !== false) leg = leg.concat([[COL.bukhara, 'Бухарский эмират'], [COL.khiva, 'Хивинское ханство'], [COL.kokand, 'Кокандское ханство'], ['', 'земли, зависимые от Хивы', 'hd'], [COL.russia, 'Россия и казахские жузы'], ['', 'граница', 'border']]);
    leg = leg.filter(function (x, i, arr) { for (var j = 0; j < i; j++) if (arr[j][1] === x[1] || (x[0] && arr[j][0] === x[0] && !x[2] && arr[j][2] === 'focus')) return false; return true; });
    var need = Math.max.apply(null, leg.map(function (it) { return 44 * K + tr(it[1]).length * fsP * .54; }).concat([1])), cols = Math.max(1, Math.min(3, Math.floor((W - 20) / need))), rows = Math.ceil(leg.length / cols);
    var legH = 14 + rows * rh + 4, info = o.info, infoLines = [];
    if (info) info.items.forEach(function (it) { wrap(it, Math.floor((W - 50) / (fsP * .54))).forEach(function (l, j) { infoLines.push([l, j === 0]); }); });
    var infoH = info ? 18 + fsP * 1.5 + infoLines.length * fsP * 1.32 : 0, PH = legH + infoH;
    s += '<rect x="0" y="' + H + '" width="' + W + '" height="' + F(legH) + '" fill="#fffdf6" stroke="' + COL.title + '" stroke-width="1.5"/>';
    leg.forEach(function (it, i) {
      var cw = (W - 20) / cols, lx = 12 + (i % cols) * cw, y = H + 11 + Math.floor(i / cols) * rh, sw, sz = 26 * K, hh = 16 * K;
      if (it[2] === 'line') sw = '<path d="M' + F(lx) + ' ' + F(y + hh / 2) + ' h' + F(sz) + '" stroke="' + it[0] + '" stroke-width="3.4" marker-end="url(#' + id + (it[0] === COL.blue ? 'ab' : it[0] === COL.green ? 'ag' : 'ar') + ')"/>';
      else if (it[2] === 'dash') sw = '<path d="M' + F(lx) + ' ' + F(y + hh / 2) + ' h' + F(sz) + '" stroke="' + it[0] + '" stroke-width="3" stroke-dasharray="6 4"/>';
      else if (it[2] === 'border') sw = '<path d="M' + F(lx) + ' ' + F(y + hh / 2) + ' h' + F(sz) + '" stroke="' + COL.border + '" stroke-width="2" stroke-dasharray="7 4.5"/>';
      else if (it[2] === 'focus') sw = '<rect x="' + F(lx) + '" y="' + F(y) + '" width="' + F(sz) + '" height="' + F(hh) + '" rx="3" fill="' + it[0] + '" stroke="' + COL.red + '" stroke-width="3"/>';
      else if (it[2] === 'river') sw = '<path d="M' + F(lx) + ' ' + F(y + hh / 2) + ' q' + F(sz / 4) + ' -6 ' + F(sz / 2) + ' 0 t' + F(sz / 2) + ' 0" fill="none" stroke="' + COL.river + '" stroke-width="3"/>';
      else if (it[2] === 'city') sw = '<rect x="' + F(lx + sz / 2 - 6) + '" y="' + F(y + hh / 2 - 6) + '" width="12" height="12" fill="' + COL.red + '" stroke="#fff" stroke-width="2"/>';
      else if (it[2] === 'dot') sw = '<circle cx="' + F(lx + sz / 2) + '" cy="' + F(y + hh / 2) + '" r="5.5" fill="' + it[0] + '" stroke="#fff" stroke-width="2"/>';
      else sw = '<rect x="' + F(lx) + '" y="' + F(y) + '" width="' + F(sz) + '" height="' + F(hh) + '" rx="3" fill="' + (it[2] ? 'url(#' + id + it[2] + ')' : it[0]) + '" stroke="' + COL.border + '" stroke-width="1"/>';
      s += sw + txt(lx + sz + 8, y + hh / 2 + fsP * .36, it[1], { s: fsP, w: 600, a: 'start', halo: false });
    });
    if (info) {
      var iy = H + legH;
      s += '<rect x="0" y="' + F(iy) + '" width="' + W + '" height="' + F(infoH) + '" fill="#e6f1fc" stroke="' + COL.title + '" stroke-width="1.5"/>';
      s += txt(14, iy + 10 + fsP * 1.05, info.h || 'Главное', { s: fsP * 1.1, w: 800, halo: false, c: COL.title, a: 'start' });
      infoLines.forEach(function (l, i) {
        var yy = iy + 14 + fsP * 1.5 + i * fsP * 1.32 + fsP * .5;
        if (l[1]) s += '<circle cx="' + F(20) + '" cy="' + F(yy - fsP * .33) + '" r="3.4" fill="' + COL.red + '"/>';
        s += txt(32, yy, l[0], { s: fsP, w: 600, a: 'start', halo: false });
      });
    }
    return '<div class="svgfig hmap"><svg viewBox="0 0 ' + W + ' ' + F(H + PH) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(tr(o.title || 'Карта').replace(/\n/g, ' ')) + '">' + s + '</svg></div>';
  }
  window.HMAP = { map: map, COL: COL, CITY: CITY, G: G, T: TER, S: S, SCOL: SCOL, poly: poly, txt: txt, frame: frame };
})();
