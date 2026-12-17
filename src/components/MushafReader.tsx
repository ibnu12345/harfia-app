"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Bookmark,
  Volume2,
  ArrowLeft,
  Search,
  Maximize2,
  Minimize2,
  Loader2,
} from "lucide-react";
import { ALL_114_SURAHS, SurahMeta } from "@/data/surah-list";
import { playQariAudio } from "@/lib/audio";

interface MushafVerse {
  number: number;
  arabic: string;
  latin?: string;
  translation: string;
  audioUrl?: string;
}

interface BookmarkData {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
}

interface SearchMatch {
  number: number;
  numberInSurah: number;
  text: string;
  surahName: string;
}

const BOOKMARK_KEY = "harfia_mushaf_bookmark_v1";

export function MushafReader() {
  const [subMode, setSubMode] = useState<"mushaf" | "search">("mushaf");
  const [surahQuery, setSurahQuery] = useState("");
  const [selectedSurah, setSelectedSurah] = useState<SurahMeta | null>(null);
  const [verses, setVerses] = useState<MushafVerse[]>([]);
  const [fullAudio, setFullAudio] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [bookmark, setBookmark] = useState<BookmarkData | null>(null);
  const [focusMode, setFocusMode] = useState(false);

  // State Pencarian Ayat
  const [topicQuery, setTopicQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchMatch[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(BOOKMARK_KEY);
        if (raw) setBookmark(JSON.parse(raw) as BookmarkData);
      } catch {
        // Abaikan
      }
    }
  }, []);

  const openSurah = async (meta: SurahMeta) => {
    setSelectedSurah(meta);
    setLoading(true);
    setVerses([]);
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${meta.number}`);
      if (res.ok) {
        const json = await res.json();
        const d = json?.data;
        if (d?.ayat?.length) {
          setFullAudio(d.audioFull?.["05"] || d.audioFull?.["01"]);
          setVerses(
            d.ayat.map(
              (a: {
                nomorAyat: number;
                teksArab: string;
                teksLatin?: string;
                teksIndonesia?: string;
                audio?: Record<string, string>;
              }) => ({
                number: a.nomorAyat,
                arabic: a.teksArab,
                latin: a.teksLatin,
                translation: a.teksIndonesia ?? "",
                audioUrl: a.audio?.["05"] || a.audio?.["01"],
              })
            )
          );
          setLoading(false);
          return;
        }
      }

      const fallback = await fetch(
        `https://api.alquran.cloud/v1/surah/${meta.number}/editions/quran-uthmani,id.indonesian`
      );
      const fbJson = await fallback.json();
      const ar = fbJson?.data?.[0]?.ayahs ?? [];
      const id = fbJson?.data?.[1]?.ayahs ?? [];
      setVerses(
        ar.map((a: { number: number; numberInSurah: number; text: string }, i: number) => ({
          number: a.numberInSurah,
          arabic: a.text,
          translation: id[i]?.text ?? "",
          audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`,
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const saveBookmark = (ayahNumber: number) => {
    if (!selectedSurah) return;
    const data: BookmarkData = {
      surahNumber: selectedSurah.number,
      surahName: selectedSurah.name,
      ayahNumber,
    };
    setBookmark(data);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(data));
    }
  };

  const handleTopicSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = topicQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/id.indonesian`
      );
      const json = await res.json();
      const matches = json?.data?.matches ?? [];
      setSearchResults(
        matches.slice(0, 20).map(
          (m: {
            number: number;
            numberInSurah: number;
            text: string;
            surah?: { englishName?: string };
          }) => ({
            number: m.number,
            numberInSurah: m.numberInSurah,
            text: m.text,
            surahName: m.surah?.englishName ?? "Al-Qur'an",
          })
        )
      );
    } finally {
      setSearching(false);
    }
  };

  const filteredSurahs = ALL_114_SURAHS.filter((s) => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || String(s.number).includes(q);
  });

  if (selectedSurah) {
    const containerClass = focusMode
      ? "fixed inset-0 z-50 overflow-y-auto bg-[#FAF9F6] p-4 sm:p-8"
      : "space-y-4";

    return (
      <div className={containerClass}>
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setFocusMode(false);
                setSelectedSurah(null);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#1F3A36]"
            >
              <ArrowLeft className="h-4 w-4" />
              Daftar Surat
            </button>

            <div className="flex items-center gap-2">
              {fullAudio && (
                <button
                  type="button"
                  onClick={() =>
                    playQariAudio(fullAudio, selectedSurah.arabicName, 1, `Surat ${selectedSurah.name} (Full)`)
                  }
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-2xl bg-[#48B8A0] px-3.5 py-2 text-xs font-extrabold text-white"
                >
                  <Volume2 className="h-4 w-4" />
                  Putar Full Surat
                </button>
              )}

              <button
                type="button"
                onClick={() => setFocusMode((f) => !f)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] px-3.5 py-2 text-xs font-extrabold text-[#B9770E]"
                title="Mode Fokus Tanpa Gangguan"
              >
                {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                {focusMode ? "Keluar Fokus" : "Mode Fokus"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-[#48B8A0] p-5 text-white text-center shadow-[0_5px_0_#359681]">
            <p lang="ar" className="font-arabic text-3xl font-bold">
              {selectedSurah.arabicName}
            </p>
            <h2 className="text-xl font-extrabold mt-1">
              Surat {selectedSurah.name} ({selectedSurah.versesCount} Ayat)
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-3xl border-2 border-[#E5E7E2] bg-white p-10 text-sm font-bold text-[#359681]">
              <Loader2 className="h-5 w-5 animate-spin" />
              Memuat ayat-ayat suci Al-Qur&apos;an...
            </div>
          ) : (
            <div className="space-y-3">
              {verses.map((v) => {
                const isBookmarked =
                  bookmark?.surahNumber === selectedSurah.number &&
                  bookmark?.ayahNumber === v.number;
                return (
                  <div
                    key={v.number}
                    className={`rounded-3xl border-2 p-5 space-y-3 ${
                      isBookmarked
                        ? "border-[#F5B041] bg-[#FEF5E4]/60"
                        : "border-[#E5E7E2] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
                        Ayat {v.number}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            playQariAudio(
                              v.audioUrl,
                              v.arabic,
                              1,
                              `QS. ${selectedSurah.name}: ${v.number}`
                            )
                          }
                          className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] px-3 py-1.5 text-xs font-extrabold text-[#2B8270]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Dengar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveBookmark(v.number)}
                          className={`cursor-pointer inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
                            isBookmarked
                              ? "bg-[#F5B041] border-[#D48E1D] text-white"
                              : "bg-[#FAF9F6] border-[#E5E7E2] text-[#5E7671]"
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          {isBookmarked ? "Terakhir Dibaca ✓" : "Tandai"}
                        </button>
                      </div>
                    </div>

                    <p lang="ar" className="font-arabic text-3xl sm:text-4xl font-bold text-[#1F3A36] text-right leading-[2.2]">
                      {v.arabic}
                    </p>
                    {v.latin && (
                      <p className="text-xs sm:text-sm font-bold text-[#359681]">
                        {v.latin}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[#5E7671] leading-relaxed">
                      {v.translation}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSubMode("mushaf")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            subMode === "mushaf"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Baca Mushaf 114 Surat
        </button>

        <button
          type="button"
          onClick={() => setSubMode("search")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            subMode === "search"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Search className="h-4 w-4" />
          Cari Ayat &amp; Topik
        </button>
      </div>

      {subMode === "mushaf" ? (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-4">
          {bookmark && (
            <button
              type="button"
              onClick={() => {
                const found = ALL_114_SURAHS.find((s) => s.number === bookmark.surahNumber);
                if (found) openSurah(found);
              }}
              className="w-full cursor-pointer flex items-center justify-between rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] p-3.5 text-left"
            >
              <div className="flex items-center gap-2.5">
                <Bookmark className="h-5 w-5 text-[#F5B041] fill-[#F5B041]" />
                <div>
                  <p className="text-xs font-extrabold text-[#B9770E]">
                    Terakhir Dibaca: QS. {bookmark.surahName} Ayat {bookmark.ayahNumber}
                  </p>
                  <p className="text-[11px] text-[#8A6D3B]">Ketuk untuk melanjutkan bacaan</p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-[#B9770E]">Lanjut →</span>
            </button>
          )}

          <div className="relative">
            <Search className="h-4 w-4 text-[#8A9794] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={surahQuery}
              onChange={(e) => setSurahQuery(e.target.value)}
              placeholder="Cari nama atau nomor surat..."
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#48B8A0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredSurahs.map((s) => (
              <button
                key={s.number}
                type="button"
                onClick={() => openSurah(s)}
                className="cursor-pointer flex items-center justify-between rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] p-3.5 text-left hover:border-[#48B8A0] hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F7F3] text-xs font-extrabold text-[#2B8270]">
                    {s.number}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1F3A36]">{s.name}</p>
                    <p className="text-[11px] text-[#5E7671]">{s.versesCount} Ayat</p>
                  </div>
                </div>
                <span lang="ar" className="font-arabic text-2xl font-bold text-[#359681]">
                  {s.arabicName}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-4">
          <p className="text-xs text-[#5E7671]">
            Cari ayat berdasarkan kata kunci Bahasa Indonesia (contoh: <strong>sabar</strong>, <strong>syukur</strong>, <strong>orang tua</strong>, <strong>rezeki</strong>):
          </p>
          <form onSubmit={handleTopicSearch} className="flex gap-2">
            <input
              type="text"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Ketik topik yang ingin dicari..."
              className="flex-1 rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#48B8A0]"
            />
            <button
              type="submit"
              disabled={searching}
              className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#359681]"
            >
              {searching ? "..." : "Cari"}
            </button>
          </form>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
            {searchResults.map((m, idx) => (
              <div
                key={`${m.number}-${idx}`}
                className="rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#359681]">
                    QS. {m.surahName}: {m.numberInSurah}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playQariAudio(
                        `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${m.number}.mp3`,
                        m.text,
                        1,
                        `QS. ${m.surahName}: ${m.numberInSurah}`
                      )
                    }
                    className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] px-2.5 py-1 text-[11px] font-extrabold text-[#2B8270]"
                  >
                    <Volume2 className="h-3 w-3" />
                    Dengar Qari
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-[#1F3A36] leading-relaxed">
                  &ldquo;{m.text}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
