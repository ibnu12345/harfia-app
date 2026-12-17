export interface TahfidzVerse {
  number: number;
  arabic: string;
  latin?: string;
  translation: string;
  audioUrl?: string;
  words: string[];
}

export interface TahfidzSurah {
  id: string;
  name: string;
  arabicName: string;
  meaning: string;
  xpReward: number;
  badgeName: string;
  fullAudioUrl?: string;
  verses: TahfidzVerse[];
}

export const TAHFIDZ_SURAHS: TahfidzSurah[] = [
  {
    id: "al-ikhlas",
    name: "Al-Ikhlas",
    arabicName: "سُورَةُ الْإِخْلَاصِ",
    meaning: "Memurnikan Keesaan Allah (4 Ayat)",
    xpReward: 50,
    badgeName: "Penghafal Al-Ikhlas",
    verses: [
      {
        number: 1,
        arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ",
        translation: "Katakanlah: Dialah Allah, Yang Maha Esa.",
        words: ["قُلْ", "هُوَ", "اللَّهُ", "أَحَدٌ"],
      },
      {
        number: 2,
        arabic: "اللَّهُ الصَّمَدُ",
        translation: "Allah tempat meminta segala sesuatu.",
        words: ["اللَّهُ", "الصَّمَدُ"],
      },
      {
        number: 3,
        arabic: "لَمْ يَلِدْ وَلَمْ يُولَدْ",
        translation: "Dia tiada beranak dan tidak pula diperanakkan.",
        words: ["لَمْ", "يَلِدْ", "وَلَمْ", "يُولَدْ"],
      },
      {
        number: 4,
        arabic: "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
        translation: "Dan tidak ada seorang pun yang setara dengan Dia.",
        words: ["وَلَمْ", "يَكُنْ", "لَهُ", "كُفُوًا", "أَحَدٌ"],
      },
    ],
  },
  {
    id: "an-nas",
    name: "An-Nas",
    arabicName: "سُورَةُ النَّاسِ",
    meaning: "Manusia — Mohon Perlindungan Allah (6 Ayat)",
    xpReward: 65,
    badgeName: "Penghafal An-Nas",
    verses: [
      {
        number: 1,
        arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
        translation: "Katakanlah: Aku berlindung kepada Tuhan manusia.",
        words: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "النَّاسِ"],
      },
      {
        number: 2,
        arabic: "مَلِكِ النَّاسِ",
        translation: "Raja manusia.",
        words: ["مَلِكِ", "النَّاسِ"],
      },
      {
        number: 3,
        arabic: "إِلَٰهِ النَّاسِ",
        translation: "Sembahan manusia.",
        words: ["إِلَٰهِ", "النَّاسِ"],
      },
      {
        number: 4,
        arabic: "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",
        translation: "Dari kejahatan bisikan setan yang biasa bersembunyi.",
        words: ["مِنْ", "شَرِّ", "الْوَسْوَاسِ", "الْخَنَّاسِ"],
      },
      {
        number: 5,
        arabic: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ",
        translation: "Yang membisikkan ke dalam dada manusia.",
        words: ["الَّذِي", "يُوَسْوِسُ", "فِي", "صُدُورِ", "النَّاسِ"],
      },
      {
        number: 6,
        arabic: "مِنَ الْجِنَّةِ وَالنَّاسِ",
        translation: "Dari golongan jin dan manusia.",
        words: ["مِنَ", "الْجِنَّةِ", "وَالنَّاسِ"],
      },
    ],
  },
  {
    id: "al-falaq",
    name: "Al-Falaq",
    arabicName: "سُورَةُ الْفَلَقِ",
    meaning: "Waktu Subuh (5 Ayat)",
    xpReward: 60,
    badgeName: "Penghafal Al-Falaq",
    verses: [
      {
        number: 1,
        arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ",
        translation: "Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh.",
        words: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "الْفَلَقِ"],
      },
      {
        number: 2,
        arabic: "مِنْ شَرِّ مَا خَلَقَ",
        translation: "Dari kejahatan makhluk-Nya.",
        words: ["مِنْ", "شَرِّ", "مَا", "خَلَقَ"],
      },
      {
        number: 3,
        arabic: "وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ",
        translation: "Dan dari kejahatan malam apabila telah gelap gulita.",
        words: ["وَمِنْ", "شَرِّ", "غَاسِقٍ", "إِذَا", "وَقَبَ"],
      },
      {
        number: 4,
        arabic: "وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ",
        translation: "Dan dari kejahatan wanita-wanita tukang sihir yang menghembus pada buhul-buhul.",
        words: ["وَمِنْ", "شَرِّ", "النَّفَّاثَاتِ", "فِي", "الْعُقَدِ"],
      },
      {
        number: 5,
        arabic: "وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
        translation: "Dan dari kejahatan orang yang dengki apabila ia dengki.",
        words: ["وَمِنْ", "شَرِّ", "حَاسِدٍ", "إِذَا", "حَسَدَ"],
      },
    ],
  },
  {
    id: "al-fatihah",
    name: "Al-Fatihah",
    arabicName: "سُورَةُ الْفَاتِحَةِ",
    meaning: "Pembukaan Al-Qur'an (7 Ayat)",
    xpReward: 75,
    badgeName: "Penghafal Al-Fatihah",
    verses: [
      {
        number: 1,
        arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.",
        words: ["بِسْمِ", "اللَّهِ", "الرَّحْمَٰنِ", "الرَّحِيمِ"],
      },
      {
        number: 2,
        arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
        translation: "Segala puji bagi Allah, Tuhan semesta alam.",
        words: ["الْحَمْدُ", "لِلَّهِ", "رَبِّ", "الْعَالَمِينَ"],
      },
      {
        number: 3,
        arabic: "الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "Maha Pengasih lagi Maha Penyayang.",
        words: ["الرَّحْمَٰنِ", "الرَّحِيمِ"],
      },
      {
        number: 4,
        arabic: "مَالِكِ يَوْمِ الدِّينِ",
        translation: "Yang menguasai hari pembalasan.",
        words: ["مَالِكِ", "يَوْمِ", "الدِّينِ"],
      },
      {
        number: 5,
        arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
        translation: "Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami mohon pertolongan.",
        words: ["إِيَّاكَ", "نَعْبُدُ", "وَإِيَّاكَ", "نَسْتَعِينُ"],
      },
      {
        number: 6,
        arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
        translation: "Tunjukilah kami jalan yang lurus.",
        words: ["اهْدِنَا", "الصِّرَاطَ", "الْمُسْتَقِيمَ"],
      },
      {
        number: 7,
        arabic: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
        translation: "(Yaitu) jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula mereka yang sesat.",
        words: [
          "صِرَاطَ",
          "الَّذِينَ",
          "أَنْعَمْتَ",
          "عَلَيْهِمْ",
          "غَيْرِ",
          "الْمَغْضُوبِ",
          "عَلَيْهِمْ",
          "وَلَا",
          "الضَّالِّينَ",
        ],
      },
    ],
  },
];
