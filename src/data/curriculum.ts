export type TajwidColorKey = "ghunnah" | "mad" | "qalqalah" | "ikhfa" | "idgham";

export interface TajwidSegment {
  text: string;
  ruleKey?: TajwidColorKey;
  ruleName?: string;
  howToRead?: string;
}

export interface LetterCardItem {
  id: string;
  arabic: string;
  latin: string;
  group?: string;
  makhrajTitle: string;
  makhrajTip: string;
  compareTip?: string;
  forms?: { initial: string; medial: string; final: string };
  tajwidSegments?: TajwidSegment[];
}

export interface LevelUnit {
  id: number;
  title: string;
  subtitle: string;
  methodSummary: string;
  xpReward: number;
  hasTracing?: boolean;
  hasMakhrajGuide?: boolean;
  items: LetterCardItem[];
}

export interface TreasureChest {
  id: string;
  afterLevelId: number;
  title: string;
  gemsReward: number;
  accessoryUnlock?: {
    key: "glasses" | "lantern";
    label: string;
  };
}

export const TAJWID_COLORS: Record<
  TajwidColorKey,
  { bg: string; text: string; border: string; label: string }
> = {
  ghunnah: {
    bg: "bg-[#FEF5E4]",
    text: "text-[#B9770E]",
    border: "border-[#F5B041]",
    label: "Ghunnah (Dengung 2 harakat)",
  },
  mad: {
    bg: "bg-[#E7F7F3]",
    text: "text-[#2B8270]",
    border: "border-[#48B8A0]",
    label: "Mad (Bacaan Panjang)",
  },
  qalqalah: {
    bg: "bg-[#EEF5FF]",
    text: "text-[#2B5FA8]",
    border: "border-[#7EB2F7]",
    label: "Qalqalah (Pantulan)",
  },
  ikhfa: {
    bg: "bg-[#F5EEFF]",
    text: "text-[#6D3FA8]",
    border: "border-[#B98FF2]",
    label: "Ikhfa (Samar & Dengung)",
  },
  idgham: {
    bg: "bg-[#FDEDEC]",
    text: "text-[#B83B3B]",
    border: "border-[#EF9A9A]",
    label: "Idgham (Melebur)",
  },
};

export const HARFIA_LEVELS: LevelUnit[] = [
  {
    id: 1,
    title: "Level 1: Hijaiyah & Makhraj",
    subtitle: "29 Huruf & Tempat Keluar Suara",
    methodSummary:
      "Kenali bunyi dan tempat keluarnya huruf (tenggorokan, lidah, dua bibir, rongga mulut & hidung) sebelum berlatih menulis.",
    xpReward: 30,
    hasTracing: true,
    hasMakhrajGuide: true,
    items: [
      {
        id: "alif",
        arabic: "ا",
        latin: "Alif",
        group: "Al-Jauf & Al-Halq",
        makhrajTitle: "Rongga Mulut & Tenggorokan Bawah",
        makhrajTip: "Suara keluar lepas dari rongga mulut atau pangkal tenggorokan (Hamzah/أ).",
        compareTip: "Bedakan أ (pangkal tenggorokan, tegas) dengan ع (tengah tenggorokan, lebih dalam).",
        forms: { initial: "ا", medial: "ـا", final: "ـا" },
      },
      {
        id: "ba",
        arabic: "ب",
        latin: "Ba",
        group: "Asy-Syafatan (Dua Bibir)",
        makhrajTitle: "Dua Bibir Dirapatkan",
        makhrajTip: "Rapatkan bibir atas dan bawah dengan ringan lalu lepaskan.",
        forms: { initial: "بـ", medial: "ـبـ", final: "ـب" },
      },
      {
        id: "ta",
        arabic: "ت",
        latin: "Ta",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Pangkal Gigi Seri Atas",
        makhrajTip: "Sentuhkan ujung lidah ke gusi/pangkal gigi seri atas dengan sedikit desis lembut.",
        compareTip: "Bedakan ت (tipis) dengan ط (tebal, pangkal lidah terangkat).",
        forms: { initial: "تـ", medial: "ـتـ", final: "ـت" },
      },
      {
        id: "tsa",
        arabic: "ث",
        latin: "Tsa",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Ujung Gigi Seri Atas",
        makhrajTip: "Keluarkan sedikit ujung lidah menyentuh tepi gigi seri atas dengan lembut.",
        forms: { initial: "ثـ", medial: "ـثـ", final: "ـث" },
      },
      {
        id: "jim",
        arabic: "ج",
        latin: "Jim",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Tengah Lidah & Langit-Langit",
        makhrajTip: "Tempelkan tengah lidah ke langit-langit atas dengan suara jelas (bukan 'c' atau 'z').",
        forms: { initial: "جـ", medial: "ـجـ", final: "ـج" },
      },
      {
        id: "ha-kecil",
        arabic: "ح",
        latin: "Ha",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Tengah Tenggorokan (Bersih)",
        makhrajTip: "Keluarkan napas hangat dan bersih dari tengah tenggorokan seperti mengembun kaca.",
        compareTip: "Bedakan ح (tengah tenggorokan, bersih) dengan هـ (dada/pangkal tenggorokan, seperti 'h' lega).",
        forms: { initial: "حـ", medial: "ـحـ", final: "ـح" },
      },
      {
        id: "kha",
        arabic: "خ",
        latin: "Kha",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Tenggorokan Atas (Sedikit Bergetar)",
        makhrajTip: "Bunyi keluar dari bagian atas tenggorokan dengan getaran ringan.",
        forms: { initial: "خـ", medial: "ـخـ", final: "ـخ" },
      },
      {
        id: "dal",
        arabic: "د",
        latin: "Dal",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Pangkal Gigi Seri Atas",
        makhrajTip: "Mirip tempat Ta, namun tanpa desis angin dan lebih mantap.",
        forms: { initial: "د", medial: "ـد", final: "ـد" },
      },
      {
        id: "dzal",
        arabic: "ذ",
        latin: "Dzal",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Tepi Gigi Seri Atas",
        makhrajTip: "Sentuhkan ujung lidah ke ujung gigi seri atas dengan suara bergetar lembut.",
        forms: { initial: "ذ", medial: "ـذ", final: "ـذ" },
      },
      {
        id: "ra",
        arabic: "ر",
        latin: "Ra",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Punggung Ujung Lidah & Gusi Atas",
        makhrajTip: "Tempelkan ujung lidah ke gusi atas tanpa bergetar berlebihan.",
        forms: { initial: "ر", medial: "ـر", final: "ـر" },
      },
      {
        id: "zai",
        arabic: "ز",
        latin: "Zai",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Gigi Seri Bawah",
        makhrajTip: "Desis kuat bergetar seperti suara lebah.",
        forms: { initial: "ز", medial: "ـز", final: "ـز" },
      },
      {
        id: "sin",
        arabic: "س",
        latin: "Sin",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Gigi Seri Bawah (Tipis)",
        makhrajTip: "Desis tipis dan ringan melalui celah gigi atas dan bawah.",
        compareTip: "Bedakan س (tipis, senyum) dengan ص (tebal, bibir sedikit membulat).",
        forms: { initial: "سـ", medial: "ـسـ", final: "ـس" },
      },
      {
        id: "syin",
        arabic: "ش",
        latin: "Syin",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Tengah Lidah & Langit-Langit",
        makhrajTip: "Sebarkan udara lembut di mulut seperti bunyi 'sy' menyuruh diam.",
        forms: { initial: "شـ", medial: "ـشـ", final: "ـش" },
      },
      {
        id: "shad",
        arabic: "ص",
        latin: "Shad",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Gigi Bawah (Tebal)",
        makhrajTip: "Angkat pangkal lidah agar suara terdengar tebal dan penuh.",
        compareTip: "Bedakan ص (tebal) dengan س (tipis).",
        forms: { initial: "صـ", medial: "ـصـ", final: "ـص" },
      },
      {
        id: "dhad",
        arabic: "ض",
        latin: "Dhad",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Sisi Lidah & Geraham Atas",
        makhrajTip: "Tempelkan sisi kiri/kanan lidah ke gigi geraham atas.",
        forms: { initial: "ضـ", medial: "ـضـ", final: "ـض" },
      },
      {
        id: "tha",
        arabic: "ط",
        latin: "Tha",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Pangkal Gigi Atas (Tebal)",
        makhrajTip: "Seperti Ta namun pangkal lidah naik sehingga bunyinya tebal.",
        forms: { initial: "طـ", medial: "ـطـ", final: "ـط" },
      },
      {
        id: "zha",
        arabic: "ظ",
        latin: "Zha",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Ujung Lidah & Ujung Gigi Atas (Tebal)",
        makhrajTip: "Seperti Dzal namun dengan suara lebih tebal.",
        forms: { initial: "ظـ", medial: "ـظـ", final: "ـظ" },
      },
      {
        id: "ain",
        arabic: "ع",
        latin: "'Ain",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Tengah Tenggorokan (Mengalir)",
        makhrajTip: "Tekan ringan tengah tenggorokan sehingga suara terdengar bulat dan dalam.",
        compareTip: "Bedakan ع (mengalir dari tengah tenggorokan) dengan أ (putus di pangkal tenggorokan).",
        forms: { initial: "عـ", medial: "ـعـ", final: "ـع" },
      },
      {
        id: "ghain",
        arabic: "غ",
        latin: "Ghain",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Tenggorokan Atas (Lunak)",
        makhrajTip: "Mirip posisi Kha, namun lebih lembut dan bersuara.",
        forms: { initial: "غـ", medial: "ـغـ", final: "ـغ" },
      },
      {
        id: "fa",
        arabic: "ف",
        latin: "Fa",
        group: "Asy-Syafatan (Bibir)",
        makhrajTitle: "Perut Bibir Bawah & Ujung Gigi Atas",
        makhrajTip: "Tempelkan ujung gigi seri atas ke bagian dalam bibir bawah.",
        forms: { initial: "فـ", medial: "ـفـ", final: "ـف" },
      },
      {
        id: "qaf",
        arabic: "ق",
        latin: "Qaf",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Pangkal Lidah & Langit-Langit Lunak",
        makhrajTip: "Bunyi tebal dari pangkal lidah paling belakang.",
        compareTip: "Bedakan ق (pangkal lidah paling belakang, tebal) dengan ك (sedikit lebih ke depan, tipis).",
        forms: { initial: "قـ", medial: "ـقـ", final: "ـق" },
      },
      {
        id: "kaf",
        arabic: "ك",
        latin: "Kaf",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Pangkal Lidah & Langit-Langit Keras",
        makhrajTip: "Sedikit lebih maju dari Qaf, bunyi tipis dengan sedikit hams (angin) saat sukun.",
        forms: { initial: "كـ", medial: "ـكـ", final: "ـك" },
      },
      {
        id: "lam",
        arabic: "ل",
        latin: "Lam",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Tepi Ujung Lidah & Gusi Atas",
        makhrajTip: "Tempelkan ujung tepi lidah ke langit-langit gusi atas.",
        forms: { initial: "لـ", medial: "ـلـ", final: "ـل" },
      },
      {
        id: "mim",
        arabic: "م",
        latin: "Mim",
        group: "Asy-Syafatan & Al-Khaisyum",
        makhrajTitle: "Dua Bibir & Rongga Hidung",
        makhrajTip: "Rapatkan kedua bibir dengan lembut disertai dengung ringan dari hidung.",
        forms: { initial: "مـ", medial: "ـمـ", final: "ـم" },
      },
      {
        id: "nun",
        arabic: "ن",
        latin: "Nun",
        group: "Al-Lisan & Al-Khaisyum",
        makhrajTitle: "Ujung Lidah & Rongga Hidung",
        makhrajTip: "Ujung lidah menyentuh gusi atas disertai dengung dari rongga hidung.",
        forms: { initial: "نـ", medial: "ـنـ", final: "ـن" },
      },
      {
        id: "waw",
        arabic: "و",
        latin: "Waw",
        group: "Asy-Syafatan (Dua Bibir)",
        makhrajTitle: "Dua Bibir Dimonyongkan",
        makhrajTip: "Bulatkan kedua bibir ke depan tanpa menempel rapat.",
        forms: { initial: "و", medial: "ـو", final: "ـو" },
      },
      {
        id: "ha-besar",
        arabic: "هـ",
        latin: "Ha Besar",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Pangkal Tenggorokan (Lega)",
        makhrajTip: "Suara ringan dan lega dari pangkal tenggorokan.",
        forms: { initial: "هـ", medial: "ـهـ", final: "ـه" },
      },
      {
        id: "hamzah",
        arabic: "ء",
        latin: "Hamzah",
        group: "Al-Halq (Tenggorokan)",
        makhrajTitle: "Pangkal Tenggorokan (Tegas)",
        makhrajTip: "Bunyi vokal tegas yang keluar dari pangkal tenggorokan.",
        forms: { initial: "أ", medial: "ـئـ", final: "ـء" },
      },
      {
        id: "ya",
        arabic: "ي",
        latin: "Ya",
        group: "Al-Lisan (Lidah)",
        makhrajTitle: "Tengah Lidah",
        makhrajTip: "Angkat tengah lidah ke arah langit-langit tanpa menempel.",
        forms: { initial: "يـ", medial: "ـيـ", final: "ـي" },
      },
    ],
  },
  {
    id: 2,
    title: "Level 2: Harakat & Sambung",
    subtitle: "Fathah, Kasrah, Dhammah & Huruf Sambung",
    methodSummary:
      "Latih kelancaran membaca vokal A-I-U tanpa mengeja, sekaligus mengenali bentuk huruf di awal, tengah, dan akhir kata.",
    xpReward: 35,
    hasTracing: true,
    items: [
      {
        id: "fathah",
        arabic: "بَ تَ ثَ",
        latin: "Ba - Ta - Tsa (Fathah)",
        makhrajTitle: "Garis Miring di Atas (Bunyi 'A')",
        makhrajTip: "Buka mulut secara wajar seperti mengucapkan huruf 'a' pendek (1 ketukan).",
        forms: { initial: "بَـ", medial: "ـبَـ", final: "ـبَ" },
      },
      {
        id: "kasrah",
        arabic: "بِ تِ ثِ",
        latin: "Bi - Ti - Tsi (Kasrah)",
        makhrajTitle: "Garis Miring di Bawah (Bunyi 'I')",
        makhrajTip: "Turunkan rahang sedikit seperti senyum untuk bunyi 'i' yang jelas dan pendek.",
        forms: { initial: "بِـ", medial: "ـبِـ", final: "ـبِ" },
      },
      {
        id: "dhammah",
        arabic: "بُ تُ ثُ",
        latin: "Bu - Tu - Tsu (Dhammah)",
        makhrajTitle: "Tanda Waw Kecil di Atas (Bunyi 'U')",
        makhrajTip: "Bulatkan kedua bibir untuk menghasilkan bunyi 'u' yang rapi dan pendek.",
        forms: { initial: "بُـ", medial: "ـبُـ", final: "ـبُ" },
      },
      {
        id: "sambung-kata",
        arabic: "كَتَبَ",
        latin: "Ka - Ta - Ba",
        makhrajTitle: "Merangkai Awal, Tengah & Akhir",
        makhrajTip: "Perhatikan Kaf di awal (كَـ), Ta di tengah (ـتَـ), dan Ba di akhir (ـبَ).",
        compareTip: "6 huruf tidak bisa menyambung ke kiri: ا د ذ ر ز و.",
      },
      {
        id: "sambung-kata-2",
        arabic: "عَلِمَ",
        latin: "'A - Li - Ma",
        makhrajTitle: "Gabungan Fathah & Kasrah",
        makhrajTip: "Baca langsung mengalir cepat berirama tanpa mengeja.",
      },
    ],
  },
  {
    id: 3,
    title: "Level 3: Tanwin, Sukun & Tasydid",
    subtitle: "An-In-Un, Huruf Mati & Penekanan",
    methodSummary:
      "Kuasai akhiran bunyi -n (tanwin), huruf mati yang berhenti rapi (sukun), serta huruf ganda yang ditekan (tasydid).",
    xpReward: 40,
    items: [
      {
        id: "fathatain",
        arabic: "بًا تًا جًا",
        latin: "Ban - Tan - Jan",
        makhrajTitle: "Fathatain (Garis Dua di Atas)",
        makhrajTip: "Dibaca seperti bunyi akhiran '-an' dengan jelas.",
      },
      {
        id: "kasratain",
        arabic: "بٍ تٍ جٍ",
        latin: "Bin - Tin - Jin",
        makhrajTitle: "Kasratain (Garis Dua di Bawah)",
        makhrajTip: "Dibaca seperti bunyi akhiran '-in' dengan jelas.",
      },
      {
        id: "dhammatain",
        arabic: "بٌ تٌ جٌ",
        latin: "Bun - Tun - Jun",
        makhrajTitle: "Dhammatain (Dhammah Ganda)",
        makhrajTip: "Dibaca seperti bunyi akhiran '-un' dengan bibir membulat.",
      },
      {
        id: "sukun",
        arabic: "أَبْ أَمْ قُلْ",
        latin: "Ab - Am - Qul (Sukun)",
        makhrajTitle: "Tanda Mati (Sukun ْ )",
        makhrajTip: "Huruf bersukun berhenti tepat di makhrajnya tanpa tambahan vokal.",
      },
      {
        id: "tasydid",
        arabic: "رَبَّ إِنَّ",
        latin: "Rabba - Inna (Tasydid)",
        makhrajTitle: "Tanda W Kecil (Syaddah ّ )",
        makhrajTip: "Bunyi huruf ditekan ganda (seperti dua huruf yang digabung).",
      },
    ],
  },
  {
    id: 4,
    title: "Level 4: Hukum Mad (Panjang)",
    subtitle: "Mad Thabi'i & Mad Far'i Lengkap",
    methodSummary:
      "Pelajari panjang bacaan Al-Qur'an agar ritme bacaan tepat: 2 ketukan untuk Mad Thabi'i dan 4–6 ketukan untuk Mad Far'i.",
    xpReward: 45,
    items: [
      {
        id: "mad-thabii",
        arabic: "قَالَ يَقُولُ قِيلَ",
        latin: "Qaala - Yaquulu - Qiila",
        makhrajTitle: "Mad Thabi'i (2 Harakat)",
        makhrajTip: "Alif setelah fathah, Waw sukun setelah dhammah, atau Ya sukun setelah kasrah.",
      },
      {
        id: "mad-wajib",
        arabic: "جَاءَ السَّمَاءُ",
        latin: "Jaa-a / As-Samaa-u",
        makhrajTitle: "Mad Wajib Muttashil (4–5 Harakat)",
        makhrajTip: "Mad Thabi'i bertemu Hamzah dalam satu kata yang sama.",
      },
      {
        id: "mad-jaiz",
        arabic: "يَا أَيُّهَا",
        latin: "Yaa ayyuhaa",
        makhrajTitle: "Mad Jaiz Munfashil (4–5 Harakat)",
        makhrajTip: "Mad Thabi'i bertemu Hamzah di kata berikutnya.",
      },
      {
        id: "mad-aridh",
        arabic: "الْعَالَمِينَ",
        latin: "Al-'aalamiin (Waqaf)",
        makhrajTitle: "Mad Aridh Lissukun (2/4/6 Harakat)",
        makhrajTip: "Mad Thabi'i sebelum huruf terakhir yang dimatikan saat berhenti (waqaf).",
      },
      {
        id: "mad-lazim",
        arabic: "الضَّالِّينَ",
        latin: "Adh-Dhaalliin",
        makhrajTitle: "Mad Lazim Mutsaqqal Kilmi (6 Harakat)",
        makhrajTip: "Mad bertemu huruf bertasydid, wajib dibaca panjang 6 ketukan penuh.",
      },
    ],
  },
  {
    id: 5,
    title: "Level 5: Nun & Mim Sukun",
    subtitle: "Idzhar, Idgham, Iqlab, Ikhfa & Ghunnah",
    methodSummary:
      "Pahami kapan suara Nun Sukun/Tanwin dibaca jelas, melebur, berubah jadi Mim, atau disamarkan dengan dengung.",
    xpReward: 50,
    items: [
      {
        id: "idzhar",
        arabic: "مِنْ خَوْفٍ",
        latin: "Min khauf (Jelas)",
        makhrajTitle: "Idzhar Halqi",
        makhrajTip: "Nun sukun/tanwin bertemu huruf tenggorokan (ء هـ ع ح غ خ) dibaca jelas tanpa dengung.",
      },
      {
        id: "idgham-bighunnah",
        arabic: "مَنْ يَقُولُ",
        latin: "May-yaquul (Melebur + Dengung)",
        makhrajTitle: "Idgham Bighunnah",
        makhrajTip: "Bertemu ي ن م و: leburkan ke huruf berikutnya disertai dengung 2 harakat.",
      },
      {
        id: "iqlab",
        arabic: "مِنْ بَعْدِ",
        latin: "Mim-ba'di",
        makhrajTitle: "Iqlab (Berubah Jadi Mim)",
        makhrajTip: "Nun sukun/tanwin bertemu ب berubah menjadi bunyi Mim berdengung.",
      },
      {
        id: "ikhfa",
        arabic: "مِنْ شَرِّ",
        latin: "Min-syarri (Samar)",
        makhrajTitle: "Ikhfa Haqiqi",
        makhrajTip: "Dibaca samar antara jelas dan lebur dengan dengung 2 harakat.",
      },
      {
        id: "mim-sukun",
        arabic: "لَهُمْ مَغْفِرَةٌ",
        latin: "Lahum-maghfirah",
        makhrajTitle: "Idgham Mimi & Hukum Mim Sukun",
        makhrajTip: "Mim sukun bertemu م melebur dengan dengung; bertemu ب jadi Ikhfa Syafawi.",
      },
    ],
  },
  {
    id: 6,
    title: "Level 6: Tajwid Lanjutan",
    subtitle: "Qalqalah, Alif Lam, Hukum Ra & Jalalah",
    methodSummary:
      "Sempurnakan bacaan dengan pantulan Qalqalah yang tepat serta membedakan kapan huruf Ra dan Lafadz Allah dibaca tebal atau tipis.",
    xpReward: 55,
    items: [
      {
        id: "qalqalah",
        arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ",
        latin: "Qul huwallaahu ahad (Pantul)",
        makhrajTitle: "Qalqalah (ق ط ب ج د)",
        makhrajTip: "Memantulkan bunyi huruf ق ط ب ج د saat bersukun (Sughra di tengah, Kubra di akhir).",
      },
      {
        id: "alif-lam",
        arabic: "الشَّمْسُ وَالْقَمَرُ",
        latin: "Asy-Syamsu wal-Qamaru",
        makhrajTitle: "Alif Lam Syamsiyah & Qamariyah",
        makhrajTip: "Syamsiyah melebur (Lam tidak dibaca); Qamariyah Lam dibaca jelas.",
      },
      {
        id: "hukum-ra",
        arabic: "رَبِّ — فِرْعَوْنَ",
        latin: "Rabbi (Tebal) — Fir'auna (Tipis)",
        makhrajTitle: "Hukum Ra (Tafkhim & Tarqiq)",
        makhrajTip: "Ra berharakat fathah/dhammah dibaca tebal; kasrah dibaca tipis.",
      },
      {
        id: "lam-jalalah",
        arabic: "قُلْ هُوَ اللَّهُ — بِسْمِ اللَّهِ",
        latin: "Huwallahu (Tebal) — Bismillahi (Tipis)",
        makhrajTitle: "Lam Jalalah (Lafadz Allah)",
        makhrajTip: "Didahului fathah/dhammah dibaca tebal ('Lo'); didahului kasrah dibaca tipis ('La').",
      },
    ],
  },
  {
    id: 7,
    title: "Level 7: Waqaf & Bacaan Ghorib",
    subtitle: "Tanda Berhenti & Bacaan Khusus",
    methodSummary:
      "Kenali rambu-rambu berhenti (Waqaf) di dalam Mushaf Al-Qur'an dan bacaan khusus agar tidak salah memutus atau menyambung ayat.",
    xpReward: 60,
    items: [
      {
        id: "waqaf-mim",
        arabic: "مـ (Waqaf Lazim)",
        latin: "Wajib Berhenti",
        makhrajTitle: "Tanda Mim Kecil (مـ)",
        makhrajTip: "Harus berhenti agar arti ayat tidak berubah.",
      },
      {
        id: "waqaf-laa",
        arabic: "لا (Laa Waqfa Fihi)",
        latin: "Dilarang Berhenti",
        makhrajTitle: "Tanda Laa (لا)",
        makhrajTip: "Sebaiknya terus menyambung bacaan ke kata berikutnya.",
      },
      {
        id: "waqaf-jim-qala",
        arabic: "ج • قلى • صلى",
        latin: "Boleh Berhenti / Utama Berhenti / Utama Lanjut",
        makhrajTitle: "Tanda ج, قلى, صلى",
        makhrajTip: "ج boleh berhenti/lanjut; قلى lebih utama berhenti; صلى lebih utama lanjut.",
      },
      {
        id: "ghorib-saktah",
        arabic: "مَنْ ۜ رَاقٍ",
        latin: "Man ... Raaq (Saktah)",
        makhrajTitle: "Bacaan Khusus: Saktah & Imalah",
        makhrajTip: "Saktah: berhenti sejenak sekitar 2 harakat tanpa mengambil napas baru.",
      },
    ],
  },
  {
    id: 8,
    title: "Level 8: Praktik Ayat Tajwid Warna",
    subtitle: "Membaca Ayat Utuh Juz Amma",
    methodSummary:
      "Klik huruf berwarna pada ayat di bawah ini untuk melihat hukum tajwid dan cara bacanya, lalu dengarkan bacaan tartilnya!",
    xpReward: 80,
    items: [
      {
        id: "ikhlas-1",
        arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ",
        latin: "Qul huwallaahu ahad",
        makhrajTitle: "Surat Al-Ikhlas Ayat 1",
        makhrajTip: "Klik bagian berwarna untuk melihat hukum tajwidnya.",
        tajwidSegments: [
          { text: "قُلْ هُوَ اللَّهُ " },
          {
            text: "أَحَدٌ",
            ruleKey: "qalqalah",
            ruleName: "Qalqalah Kubra",
            howToRead: "Huruf Dal (د) di akhir ayat saat berhenti dipantulkan dengan jelas.",
          },
        ],
      },
      {
        id: "nas-1",
        arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
        latin: "Qul a'uudzu birabbin-naas",
        makhrajTitle: "Surat An-Nas Ayat 1",
        makhrajTip: "Perhatikan dengung pada Nun bertasydid (النَّاسِ) dan panjang akhir ayat.",
        tajwidSegments: [
          { text: "قُلْ أَ" },
          {
            text: "عُو",
            ruleKey: "mad",
            ruleName: "Mad Thabi'i",
            howToRead: "Dibaca panjang 2 harakat.",
          },
          { text: "ذُ بِرَبِّ " },
          {
            text: "النَّ",
            ruleKey: "ghunnah",
            ruleName: "Ghunnah Musyaddadah",
            howToRead: "Nun bertasydid ditahan dengan dengung lembut selama 2 harakat.",
          },
          {
            text: "اسِ",
            ruleKey: "mad",
            ruleName: "Mad Aridh Lissukun",
            howToRead: "Boleh dibaca panjang 2, 4, atau 6 harakat saat berhenti.",
          },
        ],
      },
      {
        id: "falaq-2",
        arabic: "مِنْ شَرِّ مَا خَلَقَ",
        latin: "Min syarri maa khalaq",
        makhrajTitle: "Surat Al-Falaq Ayat 2",
        makhrajTip: "Latihan menggabungkan Ikhfa Haqiqi, Mad Thabi'i, dan Qalqalah Kubra.",
        tajwidSegments: [
          {
            text: "مِنْ شَ",
            ruleKey: "ikhfa",
            ruleName: "Ikhfa Haqiqi",
            howToRead: "Nun sukun bertemu Syin dibaca samar dengan dengung 2 harakat.",
          },
          { text: "رِّ " },
          {
            text: "مَا",
            ruleKey: "mad",
            ruleName: "Mad Thabi'i",
            howToRead: "Dibaca panjang 2 harakat.",
          },
          { text: " خَلَ" },
          {
            text: "قَ",
            ruleKey: "qalqalah",
            ruleName: "Qalqalah Kubra",
            howToRead: "Huruf Qaf di akhir ayat dipantulkan mantap.",
          },
        ],
      },
    ],
  },
];

export const TREASURE_CHESTS: TreasureChest[] = [
  {
    id: "chest-1",
    afterLevelId: 2,
    title: "Peti Harta Karun Ilmu",
    gemsReward: 30,
    accessoryUnlock: { key: "glasses", label: "Kacamata Pintar" },
  },
  {
    id: "chest-2",
    afterLevelId: 5,
    title: "Peti Lentera Cahaya",
    gemsReward: 50,
    accessoryUnlock: { key: "lantern", label: "Lentera Ramadhan" },
  },
];
