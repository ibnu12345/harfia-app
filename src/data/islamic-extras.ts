export interface AsmaulHusnaItem {
  number: number;
  arabic: string;
  latin: string;
  meaning: string;
}

export interface ShortHadithItem {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  meaning: string;
  lesson: string;
}

export interface WorshipStep {
  step: number;
  title: string;
  arabic?: string;
  latin?: string;
  meaning: string;
}

export const WUDHU_STEPS: WorshipStep[] = [
  {
    step: 1,
    title: "Niat & Membaca Bismillah",
    arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    latin: "Bismillaahir-rahmaanir-rahiim",
    meaning: "Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang, sambil berniat wudhu karena Allah.",
  },
  {
    step: 2,
    title: "Mencuci Kedua Telapak Tangan (3x)",
    meaning: "Basuh kedua telapak tangan hingga sela-sela jari sebanyak 3 kali.",
  },
  {
    step: 3,
    title: "Berkumur & Menghirup Air ke Hidung (3x)",
    meaning: "Berkumur membersihkan mulut lalu menghirup sedikit air ke hidung dan mengeluarkannya.",
  },
  {
    step: 4,
    title: "Membasuh Wajah (3x)",
    meaning: "Basuh seluruh wajah dari batas tumbuh rambut hingga dagu, dan dari telinga kanan ke kiri.",
  },
  {
    step: 5,
    title: "Membasuh Kedua Tangan Sampai Siku (3x)",
    meaning: "Dahulukan tangan kanan lalu tangan kiri hingga melewati siku.",
  },
  {
    step: 6,
    title: "Mengusap Sebagian Kepala & Telinga",
    meaning: "Usap kepala dengan tangan basah lalu bersihkan bagian dalam dan luar telinga.",
  },
  {
    step: 7,
    title: "Membasuh Kedua Kaki Sampai Mata Kaki (3x)",
    meaning: "Basuh kaki kanan terlebih dahulu lalu kaki kiri hingga mata kaki dan sela-sela jari.",
  },
  {
    step: 8,
    title: "Doa Setelah Wudhu",
    arabic: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    latin: "Asyhadu allaa ilaaha illallaahu wahdahu laa syariikalah, wa asyhadu anna Muhammadan 'abduhu wa rasuuluh",
    meaning: "Aku bersaksi tiada Tuhan selain Allah Yang Maha Esa, dan Muhammad adalah hamba serta utusan-Nya.",
  },
];

export const SHOLAT_STEPS: WorshipStep[] = [
  {
    step: 1,
    title: "Berdiri Tegak, Niat & Takbiratul Ihram",
    arabic: "اللَّهُ أَكْبَرُ",
    latin: "Allahu Akbar",
    meaning: "Mengangkat kedua tangan sejajar bahu/telinga sambil mengucapkan Allahu Akbar.",
  },
  {
    step: 2,
    title: "Membaca Al-Fatihah & Surat Pendek",
    arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    latin: "Al-Fatihah (Wajib tiap rakaat)",
    meaning: "Bersedekap dengan tenang, membaca doa Iftitah, Al-Fatihah, lalu surat pendek.",
  },
  {
    step: 3,
    title: "Rukuk dengan Tuma'ninah",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal 'azhiimi wa bihamdih (3x)",
    meaning: "Membungkuk hingga punggung rata, tangan memegang lutut (Maha Suci Tuhanku Yang Maha Agung).",
  },
  {
    step: 4,
    title: "I'tidal (Bangkit dari Rukuk)",
    arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ — رَبَّنَا لَكَ الْحَمْدُ",
    latin: "Sami'allaahu liman hamidah — Rabbanaa lakal hamd",
    meaning: "Berdiri tegak kembali dengan tenang.",
  },
  {
    step: 5,
    title: "Sujud Pertama & Kedua",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَىٰ وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal a'laa wa bihamdih (3x)",
    meaning: "Menempelkan dahi, hidung, kedua telapak tangan, lutut, dan ujung jari kaki ke sajadah.",
  },
  {
    step: 6,
    title: "Duduk di Antara Dua Sujud",
    arabic: "رَبِّ اغْفِرْ لِي وَارْحَمْنِي",
    latin: "Rabbighfirlii warhamnii...",
    meaning: "Duduk iftirasy memohon ampunan dan rahmat Allah.",
  },
  {
    step: 7,
    title: "Tasyahud Akhir & Salam",
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    latin: "Assalaamu'alaikum wa rahmatullaah",
    meaning: "Menoleh ke kanan lalu ke kiri mengucapkan salam untuk menutup sholat.",
  },
];

export const SHORT_HADITHS: ShortHadithItem[] = [
  {
    id: "h1",
    title: "Senyum Itu Sedekah",
    arabic: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ",
    latin: "Tabassumuka fii wajhi akhiika laka shadaqah",
    meaning: "Senyummu di hadapan saudaramu adalah sedekah bagimu.",
    lesson: "Yuk selalu ramah dan murah senyum kepada keluarga dan teman!",
  },
  {
    id: "h2",
    title: "Kebersihan Sebagian dari Iman",
    arabic: "الطُّهُورُ شَطْرُ الْإِيمَانِ",
    latin: "Ath-thuhuru syathrul iimaan",
    meaning: "Kebersihan (kesucian) itu sebagian dari iman.",
    lesson: "Menjaga kebersihan badan, baju, dan tempat belajar sangat disukai Allah.",
  },
  {
    id: "h3",
    title: "Sebaik-baik Kalian yang Belajar Al-Qur'an",
    arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    latin: "Khairukum man ta'allamal Qur'aana wa 'allamah",
    meaning: "Sebaik-baik kalian adalah yang belajar Al-Qur'an dan mengajarkannya.",
    lesson: "Semangat terus mengaji setiap hari di Harfia ya!",
  },
  {
    id: "h4",
    title: "Berkata Baik atau Diam",
    arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
    latin: "Falyaqul khairan au liyashmut",
    meaning: "Barang siapa beriman kepada Allah dan hari akhir, hendaklah berkata baik atau diam.",
    lesson: "Selalu gunakan kata-kata yang lembut dan sopan saat mengobrol.",
  },
];

export const ASMAUL_HUSNA: AsmaulHusnaItem[] = [
  { number: 1, arabic: "الرَّحْمَٰنُ", latin: "Ar-Rahman", meaning: "Yang Maha Pengasih" },
  { number: 2, arabic: "الرَّحِيمُ", latin: "Ar-Rahim", meaning: "Yang Maha Penyayang" },
  { number: 3, arabic: "الْمَلِكُ", latin: "Al-Malik", meaning: "Yang Maha Merajai" },
  { number: 4, arabic: "الْقُدُّوسُ", latin: "Al-Quddus", meaning: "Yang Maha Suci" },
  { number: 5, arabic: "السَّلَامُ", latin: "As-Salam", meaning: "Yang Maha Memberi Kesejahteraan" },
  { number: 6, arabic: "الْمُؤْمِنُ", latin: "Al-Mu'min", meaning: "Yang Maha Memberi Keamanan" },
  { number: 7, arabic: "الْمُهَيْمِنُ", latin: "Al-Muhaimin", meaning: "Yang Maha Memelihara" },
  { number: 8, arabic: "الْعَزِيزُ", latin: "Al-Aziz", meaning: "Yang Maha Perkasa" },
  { number: 9, arabic: "الْجَبَّارُ", latin: "Al-Jabbar", meaning: "Yang Memiliki Mutlak Kegagahan" },
  { number: 10, arabic: "الْمُتَكَبِّرُ", latin: "Al-Mutakabbir", meaning: "Yang Maha Megah" },
  { number: 11, arabic: "الْخَالِقُ", latin: "Al-Khaliq", meaning: "Yang Maha Pencipta" },
  { number: 12, arabic: "الْبَارِئُ", latin: "Al-Bari'", meaning: "Yang Maha Melepaskan" },
  { number: 13, arabic: "الْمُصَوِّرُ", latin: "Al-Mushawwir", meaning: "Yang Maha Membentuk Rupa" },
  { number: 14, arabic: "الْغَفَّارُ", latin: "Al-Ghaffar", meaning: "Yang Maha Pengampun" },
  { number: 15, arabic: "الْقَهَّارُ", latin: "Al-Qahhar", meaning: "Yang Maha Menundukkan" },
  { number: 16, arabic: "الْوَهَّابُ", latin: "Al-Wahhab", meaning: "Yang Maha Pemberi Karunia" },
  { number: 17, arabic: "الرَّزَّاقُ", latin: "Ar-Razzaq", meaning: "Yang Maha Pemberi Rezeki" },
  { number: 18, arabic: "الْفَتَّاحُ", latin: "Al-Fattah", meaning: "Yang Maha Pembuka Rahmat" },
  { number: 19, arabic: "الْعَلِيمُ", latin: "Al-'Alim", meaning: "Yang Maha Mengetahui" },
  { number: 20, arabic: "الْقَابِضُ", latin: "Al-Qabidh", meaning: "Yang Maha Menyempitkan" },
  { number: 21, arabic: "الْبَاسِطُ", latin: "Al-Basith", meaning: "Yang Maha Melapangkan" },
  { number: 22, arabic: "الْخَافِضُ", latin: "Al-Khafidh", meaning: "Yang Maha Merendahkan" },
  { number: 23, arabic: "الرَّافِعُ", latin: "Ar-Rafi'", meaning: "Yang Maha Meninggikan" },
  { number: 24, arabic: "الْمُعِزُّ", latin: "Al-Mu'izz", meaning: "Yang Maha Memuliakan" },
  { number: 25, arabic: "الْمُذِلُّ", latin: "Al-Mudzill", meaning: "Yang Maha Menghinakan" },
  { number: 26, arabic: "السَّمِيعُ", latin: "As-Sami'", meaning: "Yang Maha Mendengar" },
  { number: 27, arabic: "الْبَصِيرُ", latin: "Al-Bashir", meaning: "Yang Maha Melihat" },
  { number: 28, arabic: "الْحَكَمُ", latin: "Al-Hakam", meaning: "Yang Maha Menetapkan" },
  { number: 29, arabic: "الْعَدْلُ", latin: "Al-'Adl", meaning: "Yang Maha Adil" },
  { number: 30, arabic: "اللَّطِيفُ", latin: "Al-Lathif", meaning: "Yang Maha Lembut" },
  { number: 31, arabic: "الْخَبِيرُ", latin: "Al-Khabir", meaning: "Yang Maha Mengenal" },
  { number: 32, arabic: "الْحَلِيمُ", latin: "Al-Halim", meaning: "Yang Maha Penyantun" },
  { number: 33, arabic: "الْعَظِيمُ", latin: "Al-'Azhim", meaning: "Yang Maha Agung" },
  { number: 34, arabic: "الْغَفُورُ", latin: "Al-Ghafur", meaning: "Yang Maha Pengampun" },
  { number: 35, arabic: "الشَّكُورُ", latin: "Asy-Syakur", meaning: "Yang Maha Pembalas Budi" },
  { number: 36, arabic: "الْعَلِيُّ", latin: "Al-'Aliy", meaning: "Yang Maha Tinggi" },
  { number: 37, arabic: "الْكَبِيرُ", latin: "Al-Kabir", meaning: "Yang Maha Besar" },
  { number: 38, arabic: "الْحَفِيظُ", latin: "Al-Hafizh", meaning: "Yang Maha Memelihara" },
  { number: 39, arabic: "الْمُقِيتُ", latin: "Al-Muqit", meaning: "Yang Maha Pemberi Kecukupan" },
  { number: 40, arabic: "الْحَسِيبُ", latin: "Al-Hasib", meaning: "Yang Maha Membuat Perhitungan" },
  { number: 41, arabic: "الْجَلِيلُ", latin: "Al-Jalil", meaning: "Yang Maha Luhur" },
  { number: 42, arabic: "الْكَرِيمُ", latin: "Al-Karim", meaning: "Yang Maha Pemurah" },
  { number: 43, arabic: "الرَّقِيبُ", latin: "Ar-Raqib", meaning: "Yang Maha Mengawasi" },
  { number: 44, arabic: "الْمُجِيبُ", latin: "Al-Mujib", meaning: "Yang Maha Mengabulkan" },
  { number: 45, arabic: "الْوَاسِعُ", latin: "Al-Wasi'", meaning: "Yang Maha Luas" },
  { number: 46, arabic: "الْحَكِيمُ", latin: "Al-Hakim", meaning: "Yang Maha Bijaksana" },
  { number: 47, arabic: "الْوَدُودُ", latin: "Al-Wadud", meaning: "Yang Maha Mengasihi" },
  { number: 48, arabic: "الْمَجِيدُ", latin: "Al-Majid", meaning: "Yang Maha Mulia" },
  { number: 49, arabic: "الْبَاعِثُ", latin: "Al-Ba'its", meaning: "Yang Maha Membangkitkan" },
  { number: 50, arabic: "الشَّهِيدُ", latin: "Asy-Syahid", meaning: "Yang Maha Menyaksikan" },
  { number: 51, arabic: "الْحَقُّ", latin: "Al-Haqq", meaning: "Yang Maha Benar" },
  { number: 52, arabic: "الْوَكِيلُ", latin: "Al-Wakil", meaning: "Yang Maha Memelihara" },
  { number: 53, arabic: "الْقَوِيُّ", latin: "Al-Qawiy", meaning: "Yang Maha Kuat" },
  { number: 54, arabic: "الْمَتِينُ", latin: "Al-Matin", meaning: "Yang Maha Kokoh" },
  { number: 55, arabic: "الْوَلِيُّ", latin: "Al-Waliy", meaning: "Yang Maha Melindungi" },
  { number: 56, arabic: "الْحَمِيدُ", latin: "Al-Hamid", meaning: "Yang Maha Terpuji" },
  { number: 57, arabic: "الْمُحْصِي", latin: "Al-Muhshi", meaning: "Yang Maha Menghitung" },
  { number: 58, arabic: "الْمُبْدِئُ", latin: "Al-Mubdi'", meaning: "Yang Maha Memulai" },
  { number: 59, arabic: "الْمُعِيدُ", latin: "Al-Mu'id", meaning: "Yang Maha Mengembalikan" },
  { number: 60, arabic: "الْمُحْيِي", latin: "Al-Muhyi", meaning: "Yang Maha Menghidupkan" },
  { number: 61, arabic: "الْمُمِيتُ", latin: "Al-Mumit", meaning: "Yang Maha Mematikan" },
  { number: 62, arabic: "الْحَيُّ", latin: "Al-Hayyu", meaning: "Yang Maha Hidup" },
  { number: 63, arabic: "الْقَيُّومُ", latin: "Al-Qayyum", meaning: "Yang Maha Mandiri" },
  { number: 64, arabic: "الْوَاجِدُ", latin: "Al-Wajid", meaning: "Yang Maha Penemu" },
  { number: 65, arabic: "الْمَاجِدُ", latin: "Al-Majid", meaning: "Yang Maha Mulia" },
  { number: 66, arabic: "الْوَاحِدُ", latin: "Al-Wahid", meaning: "Yang Maha Tunggal" },
  { number: 67, arabic: "الْأَحَدُ", latin: "Al-Ahad", meaning: "Yang Maha Esa" },
  { number: 68, arabic: "الصَّمَدُ", latin: "Ash-Shamad", meaning: "Yang Maha Dibutuhkan" },
  { number: 69, arabic: "الْقَادِرُ", latin: "Al-Qadir", meaning: "Yang Maha Menentukan" },
  { number: 70, arabic: "الْمُقْتَدِرُ", latin: "Al-Muqtadir", meaning: "Yang Maha Berkuasa" },
  { number: 71, arabic: "الْمُقَدِّمُ", latin: "Al-Muqaddim", meaning: "Yang Maha Mendahulukan" },
  { number: 72, arabic: "الْمُؤَخِّرُ", latin: "Al-Mu'akhkhir", meaning: "Yang Maha Mengakhirkan" },
  { number: 73, arabic: "الْأَوَّلُ", latin: "Al-Awwal", meaning: "Yang Maha Awal" },
  { number: 74, arabic: "الْآخِرُ", latin: "Al-Akhir", meaning: "Yang Maha Akhir" },
  { number: 75, arabic: "الظَّاهِرُ", latin: "Azh-Zhahir", meaning: "Yang Maha Nyata" },
  { number: 76, arabic: "الْبَاطِنُ", latin: "Al-Bathin", meaning: "Yang Maha Ghaib" },
  { number: 77, arabic: "الْوَالِي", latin: "Al-Wali", meaning: "Yang Maha Memerintah" },
  { number: 78, arabic: "الْمُتَعَالِي", latin: "Al-Muta'ali", meaning: "Yang Maha Tinggi" },
  { number: 79, arabic: "الْبَرُّ", latin: "Al-Barr", meaning: "Yang Maha Penderma" },
  { number: 80, arabic: "التَّوَّابُ", latin: "At-Tawwab", meaning: "Yang Maha Penerima Tobat" },
  { number: 81, arabic: "الْمُنْتَقِمُ", latin: "Al-Muntaqim", meaning: "Yang Maha Pemberi Balasan" },
  { number: 82, arabic: "الْعَفُوُّ", latin: "Al-'Afuw", meaning: "Yang Maha Pemaaf" },
  { number: 83, arabic: "الرَّؤُوفُ", latin: "Ar-Ra'uf", meaning: "Yang Maha Pengasuh" },
  { number: 84, arabic: "مَالِكُ الْمُلْكِ", latin: "Malikul Mulk", meaning: "Penguasa Kerajaan" },
  { number: 85, arabic: "ذُو الْجَلَالِ وَالْإِكْرَامِ", latin: "Dzul Jalali wal Ikram", meaning: "Pemilik Keagungan dan Kemuliaan" },
  { number: 86, arabic: "الْمُقْسِطُ", latin: "Al-Muqsith", meaning: "Yang Maha Pemberi Keadilan" },
  { number: 87, arabic: "الْجَامِعُ", latin: "Al-Jami'", meaning: "Yang Maha Mengumpulkan" },
  { number: 88, arabic: "الْغَنِيُّ", latin: "Al-Ghaniy", meaning: "Yang Maha Kaya" },
  { number: 89, arabic: "الْمُغْنِي", latin: "Al-Mughni", meaning: "Yang Maha Pemberi Kekayaan" },
  { number: 90, arabic: "الْمَانِعُ", latin: "Al-Mani'", meaning: "Yang Maha Mencegah" },
  { number: 91, arabic: "الضَّارُّ", latin: "Adh-Dharr", meaning: "Yang Maha Penimpa Kemudaratan" },
  { number: 92, arabic: "النَّافِعُ", latin: "An-Nafi'", meaning: "Yang Maha Memberi Manfaat" },
  { number: 93, arabic: "النُّورُ", latin: "An-Nur", meaning: "Yang Maha Bercahaya" },
  { number: 94, arabic: "الْهَادِي", latin: "Al-Hadi", meaning: "Yang Maha Pemberi Petunjuk" },
  { number: 95, arabic: "الْبَدِيعُ", latin: "Al-Badi'", meaning: "Yang Maha Pencipta Indah" },
  { number: 96, arabic: "الْبَاقِي", latin: "Al-Baqi", meaning: "Yang Maha Kekal" },
  { number: 97, arabic: "الْوَارِثُ", latin: "Al-Warits", meaning: "Yang Maha Pewaris" },
  { number: 98, arabic: "الرَّشِيدُ", latin: "Ar-Rasyid", meaning: "Yang Maha Pandai" },
  { number: 99, arabic: "الصَّبُورُ", latin: "Ash-Shabur", meaning: "Yang Maha Sabar" },
];
