export interface QuizQuestion {
  id: string;
  type: "visual" | "audio";
  prompt: string;
  arabicDisplay?: string;
  audioText?: string;
  options: { id: string; label: string; arabic?: string }[];
  correctOptionId: string;
  whyWrong: string;
}

export interface MatchingRound {
  id: string;
  title: string;
  pairs: { id: string; arabic: string; meaning: string }[];
}

export interface SpeakPrompt {
  id: string;
  arabic: string;
  latin: string;
  tip: string;
}

export const PRACTICE_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    type: "visual",
    prompt: "Manakah huruf 'Ba' (memiliki 1 titik di bawah)?",
    options: [
      { id: "ba", label: "Ba", arabic: "ب" },
      { id: "ta", label: "Ta", arabic: "ت" },
      { id: "tsa", label: "Tsa", arabic: "ث" },
      { id: "nun", label: "Nun", arabic: "ن" },
    ],
    correctOptionId: "ba",
    whyWrong:
      "Ingat ya! ب (Ba) punya 1 titik di bawah. Kalau ت (Ta) punya 2 titik di atas, ث (Tsa) punya 3 titik di atas, dan ن (Nun) bentuknya mangkuk lebih dalam dengan 1 titik di atas.",
  },
  {
    id: "q2",
    type: "audio",
    prompt: "Dengarkan suaranya, lalu pilih huruf yang tepat!",
    audioText: "حَ",
    options: [
      { id: "ha-kecil", label: "Ha (Bersih)", arabic: "حَ" },
      { id: "ha-besar", label: "Ha (Lega)", arabic: "هَ" },
      { id: "kha", label: "Kha", arabic: "خَ" },
      { id: "ain", label: "'Ain", arabic: "عَ" },
    ],
    correctOptionId: "ha-kecil",
    whyWrong:
      "Bedakan tempat keluarnya: ح (Ha kecil) keluar bersih dari tengah tenggorokan, sedangkan خ (Kha) punya 1 titik di atas dan bergetar di tenggorokan atas.",
  },
  {
    id: "q3",
    type: "visual",
    prompt: "Huruf manakah yang berharakat Kasrah (dibaca 'Bi')?",
    options: [
      { id: "ba-f", label: "Ba", arabic: "بَ" },
      { id: "ba-k", label: "Bi", arabic: "بِ" },
      { id: "ba-d", label: "Bu", arabic: "بُ" },
      { id: "ba-s", label: "Ab", arabic: "بْ" },
    ],
    correctOptionId: "ba-k",
    whyWrong:
      "Kasrah adalah garis miring di BAWAH huruf (بِ = Bi). Kalau garis di atas itu Fathah (بَ = Ba), dan tanda seperti waw kecil di atas itu Dhammah (بُ = Bu).",
  },
  {
    id: "q4",
    type: "audio",
    prompt: "Dengarkan bacaannya! Manakah yang memiliki hukum Qalqalah (pantulan)?",
    audioText: "قُلْ هُوَ اللَّهُ أَحَدٌ",
    options: [
      { id: "qal", label: "Huruf د (Dal) di akhir", arabic: "أَحَدٌ" },
      { id: "mad", label: "Huruf قُ (Qu)", arabic: "قُلْ" },
      { id: "lam", label: "Huruf هُوَ", arabic: "هُوَ" },
      { id: "nun", label: "Huruf مِ", arabic: "مِنْ" },
    ],
    correctOptionId: "qal",
    whyWrong:
      "Huruf Qalqalah ada 5: ق ط ب ج د (disingkat Ba-Ju-Di-To-Qo). Saat berhenti di akhir ayat pada kata أَحَدٌ, huruf د memantul jelas!",
  },
  {
    id: "q5",
    type: "visual",
    prompt: "Pada bacaan 'مِنْ بَعْدِ' (Nun sukun bertemu Ba), hukum tajwidnya adalah...",
    arabicDisplay: "مِنْ بَعْدِ",
    options: [
      { id: "iqlab", label: "Iqlab (Berubah jadi Mim)" },
      { id: "idzhar", label: "Idzhar (Dibaca jelas)" },
      { id: "qalqalah", label: "Qalqalah (Memantul)" },
      { id: "mad", label: "Mad Thabi'i (Panjang)" },
    ],
    correctOptionId: "iqlab",
    whyWrong:
      "Setiap Nun sukun atau Tanwin bertemu huruf ب (Ba), bunyinya berubah menjadi Mim berdengung (Mim-ba'di). Hukum ini disebut Iqlab!",
  },
  {
    id: "q6",
    type: "audio",
    prompt: "Dengarkan bacaan Mad Thabi'i berikut, lalu pilih kata yang tepat!",
    audioText: "قَالَ",
    options: [
      { id: "qaala", label: "Qaala (Panjang 2 harakat)", arabic: "قَالَ" },
      { id: "qala", label: "Qala (Pendek)", arabic: "قَلَ" },
      { id: "qul", label: "Qul (Sukun)", arabic: "قُلْ" },
      { id: "qibla", label: "Qibla", arabic: "قِبْلَ" },
    ],
    correctOptionId: "qaala",
    whyWrong:
      "Perhatikan tanda Alif setelah Fathah pada قَالَ — itulah yang membuat bacaan menjadi panjang 2 harakat (Mad Thabi'i).",
  },
];

export const MATCHING_ROUNDS: MatchingRound[] = [
  {
    id: "match-1",
    title: "Pasangkan Huruf Hijaiyah & Bunyinya",
    pairs: [
      { id: "p1", arabic: "بَ", meaning: "Ba (Fathah)" },
      { id: "p2", arabic: "تِ", meaning: "Ti (Kasrah)" },
      { id: "p3", arabic: "ثُ", meaning: "Tsu (Dhammah)" },
      { id: "p4", arabic: "حَ", meaning: "Ha (Tengah Tenggorokan)" },
    ],
  },
  {
    id: "match-2",
    title: "Pasangkan Contoh & Hukum Tajwid",
    pairs: [
      { id: "t1", arabic: "النَّاسِ", meaning: "Ghunnah (Dengung)" },
      { id: "t2", arabic: "أَحَدٌ", meaning: "Qalqalah Kubra" },
      { id: "t3", arabic: "مِنْ بَعْدِ", meaning: "Iqlab" },
      { id: "t4", arabic: "قَالَ", meaning: "Mad Thabi'i" },
    ],
  },
];

export const SPEAK_PROMPTS: SpeakPrompt[] = [
  {
    id: "sp1",
    arabic: "بَ — بِ — بُ",
    latin: "Ba — Bi — Bu",
    tip: "Rapatkan kedua bibir dengan ringan lalu ucapkan dengan jelas!",
  },
  {
    id: "sp2",
    arabic: "بِسْمِ اللَّهِ",
    latin: "Bismillaah",
    tip: "Perhatikan Lafadz Allah dibaca tipis ('laah') karena didahului kasrah.",
  },
  {
    id: "sp3",
    arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ",
    latin: "Qul huwallaahu ahad",
    tip: "Pantulkan huruf Dal di akhir kata 'Ahad' dengan mantap!",
  },
];
