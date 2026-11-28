/* Аяты Корана об учёбе и то, как их толкует Джалаладдин Руми в «Маснави».
   Аяты — на арабском, строки Руми — на персидском (на нём написано «Маснави»).
   Персидский текст сверен с ganjoor.net (издание «Маснави» по рукописи Коньи). Переводы — смысловые, сделаны для сайта.
   Q(тексты на трёх языках) переводится через I18N.pick. */
I18N.data(function () {
  var P = I18N.pick;
  window.QUOTES = [
    {
      ref: P({ ru: 'Коран, сура «Аль-Бакара», 2:31', uz: 'Qurʼon, «Baqara» surasi, 2:31', en: 'Qur’an, Surah Al-Baqarah, 2:31' }),
      ar: 'وَعَلَّمَ آدَمَ الْأَسْمَاءَ كُلَّهَا',
      tr: P({ ru: '«И Он научил Адама всем именам».', uz: '«Va U Odamga barcha nomlarni oʻrgatdi».', en: '“And He taught Adam all the names.”' }),
      rumiRef: P({ ru: 'Руми, «Маснави», книга I, раздел 69', uz: 'Rumiy, «Masnaviy», I daftar, 69-boʻlim', en: 'Rumi, Masnavi, Book I, section 69' }),
      fa: ['بوالبشر کو علَّم الاَسْما بگَست', 'صد هزاران علمش اندر هر رگَست'],
      rumi: P({ ru: 'Праотец людей, владыка «научил Он именам», — в каждой его жилке сотни тысяч знаний.', uz: 'Insoniyat otasi — «nomlarni oʻrgatdi» sohibi — uning har bir tomirida yuz minglab ilm bor.', en: 'The father of mankind, lord of “He taught the names”, has a hundred thousand sciences in every vein.' }),
      lesson: P({ ru: 'Способность учиться и давать вещам имена заложена в человеке с самого начала. Химия тоже начинается с имён: название вещества рассказывает, из чего оно состоит.', uz: 'Oʻrganish va narsalarga nom berish qobiliyati insonga boshidanoq berilgan. Kimyo ham nomlardan boshlanadi: modda nomi uning nimadan tashkil topganini aytadi.', en: 'The ability to learn and to name things was given to people from the very start. Chemistry also begins with names: a substance’s name tells you what it is made of.' })
    },
    {
      ref: P({ ru: 'Коран, сура «Аль-Араф», 7:204', uz: 'Qurʼon, «Aʼrof» surasi, 7:204', en: 'Qur’an, Surah Al-A‘raf, 7:204' }),
      ar: 'وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنصِتُوا لَعَلَّكُمْ تُرْحَمُونَ',
      tr: P({ ru: '«Когда читается Коран, слушайте его и храните молчание, — быть может, вас помилуют».', uz: '«Qurʼon oʻqilganda, unga quloq soling va jim turing, shoyad rahm qilinsangiz».', en: '“When the Qur’an is recited, listen to it and be silent, that you may receive mercy.”' }),
      rumiRef: P({ ru: 'Руми, «Маснави», книга I, раздел 88', uz: 'Rumiy, «Masnaviy», I daftar, 88-boʻlim', en: 'Rumi, Masnavi, Book I, section 88' }),
      fa: ['چون تو گوشی او زبان نی جنس تو', 'گوش‌ها را حق بفرمود اَنْصِتوا', 'کودک اوّل چون بزاید شیرنوش', 'مدّتی خامُش بوَد او جمله گوش', 'مدّتی می‌بایدش لب دوختن', 'از سخن، تا او سخن آموختن'],
      rumi: P({ ru: 'Ты — ухо, а он — язык, вы не одного рода: ушам Всевышний повелел «храните молчание». Ребёнок, родившись, сначала только пьёт молоко: долго он молчит и весь обращается в слух. Долго ему надо держать уста сомкнутыми, пока он не научится речи.', uz: 'Sen quloqsan, u esa til — bir jinsdan emassiz: quloqlarga Haq «jim turinglar» deb buyurgan. Bola tugʻilgach, avval faqat sut emadi: uzoq vaqt jim turadi, butunlay quloqqa aylanadi. Soʻzlashni oʻrganguncha, u bir muddat lablarini yumib turishi kerak.', en: 'You are the ear and he is the tongue, not of your kind: to ears God has commanded, “Be silent.” A newborn first only drinks milk; for a long while it is silent, all ears. For a while it must keep its lips sealed, until it has learned to speak.' }),
      lesson: P({ ru: 'Учёба начинается со слушания. Сначала внимательно выслушайте учителя или дочитайте тему до конца, а потом спрашивайте и спорьте.', uz: 'Oʻqish tinglashdan boshlanadi. Avval oʻqituvchini diqqat bilan tinglang yoki mavzuni oxirigacha oʻqing, keyin savol bering va bahslashing.', en: 'Learning begins with listening. First listen to the teacher carefully or read the topic to the end, then ask and argue.' })
    },
    {
      ref: P({ ru: 'Коран, сура «Аль-Джумуа», 62:5 (часть аята)', uz: 'Qurʼon, «Jumʼa» surasi, 62:5 (oyat qismi)', en: 'Qur’an, Surah Al-Jumu‘ah, 62:5 (part of the verse)' }),
      ar: 'كَمَثَلِ الْحِمَارِ يَحْمِلُ أَسْفَارًا',
      tr: P({ ru: '«…подобны ослу, который несёт на себе книги».', uz: '«…kitoblar ortilgan eshakka oʻxshaydi».', en: '“…like a donkey carrying books.”' }),
      rumiRef: P({ ru: 'Руми, «Маснави», книга I, раздел 156', uz: 'Rumiy, «Masnaviy», I daftar, 156-boʻlim', en: 'Rumi, Masnavi, Book I, section 156' }),
      fa: ['علم چون بر دل زند یاری شود', 'علم چون بر تن زند باری شود', 'گفت ایزد یحمل اسفاره', 'بار باشد علم کان نبود ز هو'],
      rumi: P({ ru: 'Знание, коснувшись сердца, становится помощником; знание, коснувшись лишь тела, становится грузом. Сказал Бог: «несёт свои книги»: грузом бывает знание, которое не от Него.', uz: 'Ilm qalbga tegsa, yordamchi boʻladi; ilm faqat tanaga tegsa, yuk boʻladi. Xudo «kitoblarini koʻtarib yuradi» dedi: Undan boʻlmagan ilm yukdir.', en: 'Knowledge that touches the heart becomes a helper; knowledge that touches only the body becomes a burden. God said, “carrying his books”: a burden is knowledge that is not from Him.' }),
      lesson: P({ ru: 'В аяте говорится о тех, кому дали Писание, а они не жили по нему. Руми берёт этот образ: знание, которое не понято и не изменило поступков, — просто груз. Учите не ради оценки, а чтобы понять и применить.', uz: 'Oyatda Kitob berilgan-u, unga amal qilmaganlar haqida aytiladi. Rumiy bu obrazni oladi: tushunilmagan va amalni oʻzgartirmagan ilm shunchaki yuk. Baho uchun emas, tushunish va qoʻllash uchun oʻqing.', en: 'The verse speaks of those who were given Scripture but did not live by it. Rumi takes the image: knowledge that is not understood and does not change what we do is just a load. Learn not for the mark, but to understand and use it.' })
    },
    {
      ref: P({ ru: 'Коран, сура «Аль-Кахф», 18:66', uz: 'Qurʼon, «Kahf» surasi, 18:66', en: 'Qur’an, Surah Al-Kahf, 18:66' }),
      ar: 'قَالَ لَهُ مُوسَىٰ هَلْ أَتَّبِعُكَ عَلَىٰ أَن تُعَلِّمَنِ مِمَّا عُلِّمْتَ رُشْدًا',
      tr: P({ ru: '«Муса сказал ему: „Могу ли я последовать за тобой, чтобы ты научил меня верному пути, которому научен сам?“»', uz: '«Muso unga dedi: „Senga oʻrgatilgan toʻgʻri yoʻldan menga ham oʻrgatishing uchun senga ergashsam boʻladimi?“»', en: '“Moses said to him, ‘May I follow you, so that you teach me some of the right guidance you have been taught?’”' }),
      rumiRef: P({ ru: 'Руми, «Маснави», книга III, раздел 87', uz: 'Rumiy, «Masnaviy», III daftar, 87-boʻlim', en: 'Rumi, Masnavi, Book III, section 87' }),
      fa: ['از کلیم حق بیاموز ای کریم', 'بین چه می‌گوید ز مشتاقی کلیم', 'با چنین جاه و چنین پیغامبری', 'طالب خضرم ز خودبینی بری'],
      rumi: P({ ru: 'Учись у Мусы, собеседника Бога, о благородный: послушай, что он говорит от жажды знания. «При таком сане и таком пророчестве я ищу Хызра, свободный от самолюбования».', uz: 'Ey karim, Haqning suhbatdoshi Musodan oʻrgan: ishtiyoq bilan u nima deyotganiga quloq sol. «Shunday martaba va shunday paygʻambarlik bilan ham men Xizrni izlayman, manmanlikdan xoliman».', en: 'Learn from Moses, who spoke with God, O noble one: hear what he says out of longing. “With such rank and such prophethood, I seek Khidr, free of self-regard.”' }),
      lesson: P({ ru: 'Даже великий пророк искал учителя и не считал это унизительным. Спрашивать и учиться у других — не стыдно, стыдно думать, что ты уже всё знаешь.', uz: 'Hatto buyuk paygʻambar ham ustoz izlagan va buni kamsitish deb bilmagan. Soʻrash va boshqalardan oʻrganish uyat emas, hammasini bilaman deb oʻylash uyat.', en: 'Even a great prophet looked for a teacher and did not find it beneath him. Asking and learning from others is no shame; thinking you already know everything is.' })
    }
  ];
});
