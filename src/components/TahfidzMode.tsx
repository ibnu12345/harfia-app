"use client";

import React, { useMemo, useState } from "react";
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  BookMarked,
  Award,
  ArrowLeft,
  Search,
  Loader2,
} from "lucide-react";
import { TAHFIDZ_SURAHS, TahfidzSurah } from "@/data/tahfidz";
import { ALL_114_SURAHS, SurahMeta } from "@/data/surah-list";
import { speakArabic, playQariAudio, playSoftChime } from "@/lib/audio";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

type Difficulty = "pemula" | "menengah" | "hafidz";

interface WordToken {
  id: string;
  word: string;
}

interface TahfidzModeProps {
  accessories: BaAccessories;
  onCompleteSurah: (surah: TahfidzSurah) => void;
}

const DECOY_WORDS = ["عَلِيمٌ", "حَكِيمٌ", "غَفُورٌ", "رَحِيمٌ", "كَبِيرٌ"];
const SURAH_CACHE: Record<number, TahfidzSurah> = {};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function findOfflineSurah(name: string): TahfidzSurah | undefined {
  const norm = name.toLowerCase().replace(/[^a-z]/g, "");
  return TAHFIDZ_SURAHS.find(
    (s) => s.name.toLowerCase().replace(/[^a-z]/g, "") === norm
  );
}

export function TahfidzMode({ accessories, onCompleteSurah }: TahfidzModeProps) {
  const [selectedSurah, setSelectedSurah] = useState<TahfidzSurah | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<"juz30" | "all">("juz30");
  const [searchQuery, setSearchQuery] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("menengah");
  const [verseIdx, setVerseIdx] = useState(0);
  const [picked, setPicked] = useState<WordToken[]>([]);
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">("idle");
  const [surahFinished, setSurahFinished] = useState(false);
  const [audioRate, setAudioRate] = useState<0.75 | 1>(1);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_114_SURAHS.filter((s) => {
      if (filterMode === "juz30" && !s.juz30) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        String(s.number).includes(q) ||
        s.arabicName.includes(q)
      );
    });
  }, [filterMode, searchQuery]);

  const currentVerse = selectedSurah?.verses[verseIdx];

  const { fixedPrefix, wordBank } = useMemo(() => {
    if (!currentVerse) return { fixedPrefix: [] as string[], wordBank: [] as WordToken[] };

    const words = currentVerse.words;
    if (difficulty === "pemula" && words.length > 2) {
      const splitAt = Math.max(1, words.length - 2);
      const prefix = words.slice(0, splitAt);
      const missing = words.slice(splitAt).map((w, idx) => ({
        id: `v${currentVerse.number}-m-${idx}`,
        word: w,
      }));
      return { fixedPrefix: prefix, wordBank: shuffleArray(missing) };
    }

    const baseTokens: WordToken[] = words.map((w, idx) => ({
      id: `v${currentVerse.number}-w-${idx}`,
      word: w,
    }));

    if (difficulty === "hafidz") {
      const decoys = DECOY_WORDS.slice(0, 2).map((w, idx) => ({
        id: `v${currentVerse.number}-d-${idx}`,
        word: w,
      }));
      return { fixedPrefix: [] as string[], wordBank: shuffleArray([...baseTokens, ...decoys]) };
    }

    return { fixedPrefix: [] as string[], wordBank: shuffleArray(baseTokens) };
  }, [currentVerse, difficulty]);

  const availableBank = wordBank.filter(
    (token) => !picked.some((p) => p.id === token.id)
  );

  const openSurah = async (meta: SurahMeta) => {
    setLoadError(null);
    const offline = findOfflineSurah(meta.name);
    if (offline) {
      startSurah(offline);
      return;
    }

    if (SURAH_CACHE[meta.number]) {
      startSurah(SURAH_CACHE[meta.number]);
      return;
    }

    setLoadingSurah(true);
    try {
      // Utama: EQuran.id API v2 (Resmi Kemenag RI: Arab, Latin, Terjemahan, Audio Qari per ayat & full)
      const eqRes = await fetch(`https://equran.id/api/v2/surat/${meta.number}`);
      if (eqRes.ok) {
        const eqJson = await eqRes.json();
        const d = eqJson?.data;
        if (d?.ayat?.length) {
          const loaded: TahfidzSurah = {
            id: `surah-${meta.number}`,
            name: d.namaLatin ?? meta.name,
            arabicName: `سُورَةُ ${d.nama ?? meta.arabicName}`,
            meaning: `${d.arti ?? ""} • ${d.jumlahAyat ?? meta.versesCount} Ayat`,
            xpReward: Math.min(200, Math.max(45, meta.versesCount * 5)),
            badgeName: `Penghafal ${d.namaLatin ?? meta.name}`,
            fullAudioUrl: d.audioFull?.["05"] || d.audioFull?.["01"],
            verses: d.ayat.map(
              (a: {
                nomorAyat: number;
                teksArab: string;
                teksLatin?: string;
                teksIndonesia?: string;
                audio?: Record<string, string>;
              }) => {
                const cleanText = a.teksArab.trim();
                return {
                  number: a.nomorAyat,
                  arabic: cleanText,
                  latin: a.teksLatin,
                  translation: a.teksIndonesia ?? "",
                  audioUrl: a.audio?.["05"] || a.audio?.["01"],
                  words: cleanText.split(/\s+/).filter(Boolean),
                };
              }
            ),
          };
          SURAH_CACHE[meta.number] = loaded;
          startSurah(loaded);
          return;
        }
      }

      // Cadangan: Al-Quran Cloud API
      const res = await fetch(
        `https://api.alquran.cloud/v1/surah/${meta.number}/editions/quran-uthmani,id.indonesian`
      );
      if (!res.ok) throw new Error("Gagal memuat ayat");
      const json = await res.json();
      const arEdition = json.data?.[0];
      const idEdition = json.data?.[1];
      if (!arEdition?.ayahs?.length) throw new Error("Data ayat tidak ditemukan");

      const loaded: TahfidzSurah = {
        id: `surah-${meta.number}`,
        name: meta.name,
        arabicName: `سُورَةُ ${meta.arabicName}`,
        meaning: `Surat ke-${meta.number} (${meta.versesCount} Ayat)`,
        xpReward: Math.min(200, Math.max(45, meta.versesCount * 5)),
        badgeName: `Penghafal ${meta.name}`,
        verses: arEdition.ayahs.map(
          (ayah: { number: number; numberInSurah: number; text: string }, idx: number) => {
            const cleanText = ayah.text.trim();
            return {
              number: ayah.numberInSurah,
              arabic: cleanText,
              translation: idEdition?.ayahs?.[idx]?.text ?? "",
              audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`,
              words: cleanText.split(/\s+/).filter(Boolean),
            };
          }
        ),
      };
      SURAH_CACHE[meta.number] = loaded;
      startSurah(loaded);
    } catch {
      setLoadError(
        "Gagal mengambil ayat dari internet. Pastikan koneksi internet aktif untuk memuat surat di luar paket offline."
      );
    } finally {
      setLoadingSurah(false);
    }
  };

  const startSurah = (surah: TahfidzSurah) => {
    setSelectedSurah(surah);
    setVerseIdx(0);
    setPicked([]);
    setFeedback("idle");
    setSurahFinished(false);
  };

  const handlePickWord = (token: WordToken) => {
    playSoftChime("tap");
    setFeedback("idle");
    setPicked((prev) => [...prev, token]);
  };

  const handleUnpickWord = (tokenId: string) => {
    setFeedback("idle");
    setPicked((prev) => prev.filter((p) => p.id !== tokenId));
  };

  const handleCheckVerse = () => {
    if (!currentVerse || !selectedSurah) return;

    const assembled = [...fixedPrefix, ...picked.map((p) => p.word)];
    const isCorrect =
      assembled.length === currentVerse.words.length &&
      assembled.every((w, i) => w === currentVerse.words[i]);

    if (isCorrect) {
      playSoftChime("success");
      setFeedback("correct");
      setTimeout(() => {
        if (verseIdx + 1 < selectedSurah.verses.length) {
          setVerseIdx((v) => v + 1);
          setPicked([]);
          setFeedback("idle");
        } else {
          setSurahFinished(true);
          onCompleteSurah(selectedSurah);
        }
      }, 950);
    } else {
      playSoftChime("encourage");
      setFeedback("wrong");
    }
  };

  // Tampilan Pilih Surat & Tingkat Kesulitan (Semua 114 Surat)
  if (!selectedSurah) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681]">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
            <BookMarked className="h-3.5 w-3.5" />
            Mode Tahfidz Interaktif • 114 Surat
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
            Hafal &amp; Susun Ayat Per Kata
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-white/95">
            Pilih surat mana saja dari Juz Amma hingga semua 114 surat Al-Qur&apos;an, susun kata dari Ayat 1 sampai tuntas Full Surat!
          </p>
        </div>

        {/* Pilih Tingkat Kesulitan */}
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#5E7671]">
            1. Pilih Tingkat Kesulitan:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: "pemula",
                  label: "Pemula",
                  desc: "Lengkapi 1–2 kata yang hilang",
                },
                {
                  id: "menengah",
                  label: "Menengah",
                  desc: "Susun seluruh kata dalam 1 ayat",
                },
                {
                  id: "hafidz",
                  label: "Hafidz",
                  desc: "Tanpa audio awal + ada kata pengecoh",
                },
              ] as { id: Difficulty; label: string; desc: string }[]
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDifficulty(d.id)}
                className={`btn-harfia cursor-pointer rounded-2xl border-2 p-3.5 text-left ${
                  difficulty === d.id
                    ? "bg-[#E7F7F3] border-[#48B8A0] text-[#1F3A36]"
                    : "bg-[#FAF9F6] border-[#E5E7E2] text-[#5E7671]"
                }`}
              >
                <p className="text-sm font-extrabold">{d.label}</p>
                <p className="text-[11px] mt-0.5">{d.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Filter & Pencarian 114 Surat */}
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#5E7671]">
              2. Pilih Surat ({filteredSurahs.length} Surat):
            </p>
            <div className="flex gap-1.5 rounded-xl bg-[#FAF9F6] p-1 border border-[#E5E7E2]">
              <button
                type="button"
                onClick={() => setFilterMode("juz30")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  filterMode === "juz30"
                    ? "bg-white text-[#359681] shadow-xs"
                    : "text-[#5E7671]"
                }`}
              >
                Juz 30 &amp; Al-Fatihah
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  filterMode === "all"
                    ? "bg-white text-[#359681] shadow-xs"
                    : "text-[#5E7671]"
                }`}
              >
                Semua 114 Surat
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="h-4 w-4 text-[#8A9794] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau nomor surat (misal: Yasin, Al-Kahf, 112)..."
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
            />
          </div>

          {loadingSurah && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#E7F7F3] p-4 text-xs font-bold text-[#2B8270]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Sedang menyiapkan ayat surat pilihanmu...
            </div>
          )}

          {loadError && (
            <div className="rounded-2xl bg-[#FDEDEC] border border-[#EF6F6C]/40 p-3 text-xs font-bold text-[#B83B3B]">
              {loadError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredSurahs.map((meta) => (
              <button
                key={meta.number}
                type="button"
                disabled={loadingSurah}
                onClick={() => openSurah(meta)}
                className="btn-harfia cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] p-4 text-left hover:border-[#48B8A0] hover:bg-white flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F7F3] text-xs font-extrabold text-[#2B8270]">
                    {meta.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1F3A36]">
                      {meta.name}
                    </h3>
                    <p className="text-[11px] text-[#5E7671]">{meta.versesCount} Ayat</p>
                  </div>
                </div>
                <span lang="ar" className="font-arabic text-2xl font-bold text-[#359681]">
                  {meta.arabicName}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Ringkasan Full Surat Setelah Selesai
  if (surahFinished) {
    const fullArabic = selectedSurah.verses.map((v) => v.arabic).join(" ۝ ");
    return (
      <div className="rounded-3xl border-2 border-[#48B8A0]/40 bg-white p-6 sm:p-8 space-y-6">
        <div className="text-center">
          <BaMascot
            mood="celebrate"
            accessories={accessories}
            size={140}
            speechBubble={`MasyaAllah! Kamu selesai menyusun Surat ${selectedSurah.name} full!`}
          />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] px-4 py-1.5 text-xs font-extrabold text-[#B9770E]">
            <Award className="h-4 w-4 text-[#F5B041]" />
            Lencana Baru: {selectedSurah.badgeName} (+{selectedSurah.xpReward} XP)
          </div>
        </div>

        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-[#FAF9F6] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#1F3A36]">
              Ringkasan Full Surat {selectedSurah.name}
            </h3>
            <button
              type="button"
              onClick={() =>
                playQariAudio(selectedSurah.fullAudioUrl, fullArabic, audioRate)
              }
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#48B8A0] px-3.5 py-2 text-xs font-extrabold text-white"
            >
              <Volume2 className="h-4 w-4" />
              Putar Full Surat
            </button>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {selectedSurah.verses.map((v) => (
              <div
                key={v.number}
                className="rounded-2xl bg-white border border-[#E5E7E2] p-3.5 text-right"
              >
                <p lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-[#1F3A36]">
                  {v.arabic}{" "}
                  <span className="text-[#359681] text-xl">({v.number})</span>
                </p>
                {v.translation && (
                  <p className="text-left text-xs text-[#5E7671] mt-1">
                    {v.number}. {v.translation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSelectedSurah(null)}
          className="btn-harfia w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
        >
          Pilih Surat Lainnya
        </button>
      </div>
    );
  }

  // Layar Susun Ayat Demi Ayat
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedSurah(null)}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#1F3A36]"
        >
          <ArrowLeft className="h-4 w-4" />
          Daftar Surat
        </button>

        <span className="rounded-full bg-[#E7F7F3] px-3.5 py-1 text-xs font-extrabold text-[#2B8270]">
          Surat {selectedSurah.name} • Ayat {currentVerse?.number} / {selectedSurah.verses.length}
        </span>
      </div>

      <div className="h-3 w-full rounded-full bg-[#E5E7E2] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#48B8A0] transition-all duration-300"
          style={{
            width: `${((verseIdx + 1) / selectedSurah.verses.length) * 100}%`,
          }}
        />
      </div>

      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#5E7671]">
            Susun kata dari <strong>Kanan ke Kiri</strong>:
          </p>
          {difficulty !== "hafidz" ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  currentVerse &&
                  playQariAudio(currentVerse.audioUrl, currentVerse.arabic, audioRate)
                }
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#E7F7F3] px-3 py-1.5 text-xs font-extrabold text-[#2B8270]"
              >
                <Volume2 className="h-4 w-4" />
                Dengar Qari ({audioRate}x)
              </button>
              <button
                type="button"
                onClick={() => setAudioRate((r) => (r === 1 ? 0.75 : 1))}
                className="cursor-pointer rounded-xl border border-[#E5E7E2] px-2.5 py-1.5 text-[11px] font-bold text-[#5E7671]"
              >
                {audioRate}x
              </button>
            </div>
          ) : (
            <span className="rounded-full bg-[#FEF5E4] px-3 py-1 text-[11px] font-extrabold text-[#B9770E]">
              Mode Hafidz: Tanpa Audio Awal
            </span>
          )}
        </div>

        <div
          dir="rtl"
          className={`min-h-[96px] rounded-3xl border-2 p-4 flex flex-wrap items-center gap-2.5 transition-colors ${
            feedback === "correct"
              ? "border-[#48B8A0] bg-[#E7F7F3]"
              : feedback === "wrong"
                ? "border-[#EF6F6C] bg-[#FDEDEC]"
                : "border-dashed border-[#CBD2CE] bg-[#FAF9F6]"
          }`}
        >
          {fixedPrefix.map((w, idx) => (
            <span
              key={`fixed-${idx}`}
              lang="ar"
              className="font-arabic text-2xl sm:text-3xl font-bold rounded-2xl bg-[#E7F7F3] border border-[#48B8A0]/40 px-4 py-2 text-[#2B8270]"
            >
              {w}
            </span>
          ))}

          {picked.map((token) => (
            <button
              key={token.id}
              type="button"
              onClick={() => handleUnpickWord(token.id)}
              lang="ar"
              className="btn-harfia cursor-pointer font-arabic text-2xl sm:text-3xl font-bold rounded-2xl border-2 border-[#48B8A0] bg-white px-4 py-2 text-[#1F3A36] shadow-[0_3px_0_#48B8A0]"
            >
              {token.word}
            </button>
          ))}

          {fixedPrefix.length === 0 && picked.length === 0 && (
            <span className="text-xs font-semibold text-[#8A9794] mx-auto" dir="ltr">
              Klik potongan kata di bawah untuk menyusun ayat...
            </span>
          )}
        </div>

        {currentVerse?.translation && (
          <div className="text-center space-y-0.5">
            {currentVerse.latin && difficulty === "pemula" && (
              <p className="text-xs font-bold text-[#359681]">{currentVerse.latin}</p>
            )}
            <p className="text-xs text-[#5E7671] italic">
              Artinya: &ldquo;{currentVerse.translation}&rdquo;
            </p>
          </div>
        )}

        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {availableBank.map((token) => (
            <button
              key={token.id}
              type="button"
              onClick={() => handlePickWord(token)}
              lang="ar"
              className="btn-harfia cursor-pointer font-arabic text-2xl sm:text-3xl font-bold rounded-2xl border-2 border-[#E5E7E2] bg-white px-4 py-2.5 text-[#1F3A36] shadow-[0_3px_0_#E5E7E2] hover:border-[#48B8A0]"
            >
              {token.word}
            </button>
          ))}
        </div>

        {feedback === "wrong" && (
          <div className="rounded-2xl bg-[#FDEDEC] border border-[#EF6F6C]/40 p-3 text-center text-xs font-bold text-[#B83B3B]">
            Urutannya belum pas nih. Klik kata di kotak atas untuk mengembalikan ke bawah, lalu coba susun lagi ya! 💪
          </div>
        )}

        {feedback === "correct" && (
          <div className="rounded-2xl bg-[#E7F7F3] border border-[#48B8A0]/40 p-3 text-center text-xs font-extrabold text-[#2B8270] flex items-center justify-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[#F5B041]" />
            MasyaAllah, ayat {currentVerse?.number} benar sempurna!
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setPicked([]);
              setFeedback("idle");
            }}
            className="btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-4 py-3 text-xs font-extrabold text-[#5E7671]"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi
          </button>

          <button
            type="button"
            disabled={picked.length === 0}
            onClick={handleCheckVerse}
            className="btn-harfia flex-1 cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#48B8A0] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#359681] disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Periksa Ayat {currentVerse?.number}
          </button>
        </div>
      </div>
    </div>
  );
}
