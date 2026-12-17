"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Volume2, RefreshCw, BookHeart } from "lucide-react";
import { playQariAudio } from "@/lib/audio";

interface AyahItem {
  arabic: string;
  translation: string;
  ref: string;
  audioUrl: string;
}

interface DoaItem {
  nama: string;
  ar: string;
  tr: string;
  idn: string;
}

const FALLBACK_AYAHS: AyahItem[] = [
  {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    translation: "Maka sesungguhnya bersama kesulitan ada kemudahan.",
    ref: "QS. Al-Insyirah: 5",
    audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6095.mp3",
  },
  {
    arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
    translation: "Dan katakanlah: Ya Tuhanku, tambahkanlah ilmu kepadaku.",
    ref: "QS. Taha: 114",
    audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/2462.mp3",
  },
];

const FALLBACK_DOA: DoaItem = {
  nama: "Doa Sebelum Belajar",
  ar: "رَبِّ زِدْنِي عِلْمًا، وَارْزُقْنِي فَهْمًا",
  tr: "Rabbi zidnii 'ilmaa, warzuqnii fahmaa",
  idn: "Ya Allah, tambahkanlah aku ilmu dan berilah aku pemahaman yang baik.",
};

/**
 * Kartu Inspirasi Harian yang memadukan dua API:
 * - Ayat Pilihan & Audio Qari dari Al-Quran Cloud API
 * - Doa Harian dari EQuran.id API
 */
export function DailyInspirationCard() {
  const [tab, setTab] = useState<"ayah" | "doa">("ayah");
  const [ayah, setAyah] = useState<AyahItem>(FALLBACK_AYAHS[0]);
  const [doa, setDoa] = useState<DoaItem>(FALLBACK_DOA);
  const [loading, setLoading] = useState(false);

  const loadRandomAyah = async () => {
    setLoading(true);
    try {
      // Pilih ayat acak dari surat-surat pendek/populer (nomor global 5600-6236)
      const randomNum = 5673 + Math.floor(Math.random() * 560);
      const res = await fetch(
        `https://api.alquran.cloud/v1/ayah/${randomNum}/editions/quran-uthmani,id.indonesian`
      );
      if (!res.ok) throw new Error("Gagal");
      const json = await res.json();
      const ar = json.data?.[0];
      const id = json.data?.[1];
      if (ar?.text && id?.text) {
        setAyah({
          arabic: ar.text,
          translation: id.text,
          ref: `QS. ${ar.surah?.englishName ?? "Al-Qur'an"}: ${ar.numberInSurah}`,
          audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${randomNum}.mp3`,
        });
      }
    } catch {
      setAyah(FALLBACK_AYAHS[Math.floor(Math.random() * FALLBACK_AYAHS.length)]);
    } finally {
      setLoading(false);
    }
  };

  const loadRandomDoa = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://equran.id/api/doa");
      if (!res.ok) throw new Error("Gagal");
      const json = await res.json();
      const list = Array.isArray(json) ? json : json?.data;
      if (Array.isArray(list) && list.length > 0) {
        const picked = list[Math.floor(Math.random() * list.length)];
        setDoa({
          nama: picked.nama ?? picked.judul ?? "Doa Harian",
          ar: picked.ar ?? picked.arab ?? FALLBACK_DOA.ar,
          tr: picked.tr ?? picked.latin ?? "",
          idn: picked.idn ?? picked.arti ?? FALLBACK_DOA.idn,
        });
      }
    } catch {
      setDoa(FALLBACK_DOA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRandomAyah();
  }, []);

  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 shadow-xs">
      {/* Aksen sudut dekoratif hangat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#E7F7F3]/80"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 rounded-xl bg-[#FAF9F6] p-1 border border-[#E5E7E2]">
          <button
            type="button"
            onClick={() => setTab("ayah")}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
              tab === "ayah"
                ? "bg-[#48B8A0] text-white"
                : "text-[#5E7671] hover:text-[#1F3A36]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ayat Pilihan
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("doa");
              loadRandomDoa();
            }}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
              tab === "doa"
                ? "bg-[#F5B041] text-white"
                : "text-[#5E7671] hover:text-[#1F3A36]"
            }`}
          >
            <BookHeart className="h-3.5 w-3.5" />
            Doa Harian
          </button>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => (tab === "ayah" ? loadRandomAyah() : loadRandomDoa())}
          className="cursor-pointer inline-flex items-center gap-1 rounded-xl border border-[#E5E7E2] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-bold text-[#5E7671] hover:border-[#48B8A0]"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Ganti
        </button>
      </div>

      {tab === "ayah" ? (
        <div className="relative space-y-2.5">
          <p lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-[#1F3A36] text-right">
            {ayah.arabic}
          </p>
          <p className="text-xs sm:text-sm text-[#5E7671] leading-relaxed">
            &ldquo;{ayah.translation}&rdquo;
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-extrabold text-[#359681]">{ayah.ref}</span>
            <button
              type="button"
              onClick={() => playQariAudio(ayah.audioUrl, ayah.arabic, 1)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#E7F7F3] px-3 py-1.5 text-xs font-extrabold text-[#2B8270]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Dengar Qari
            </button>
          </div>
        </div>
      ) : (
        <div className="relative space-y-2">
          <p className="text-xs font-extrabold text-[#B9770E]">{doa.nama}</p>
          <p lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-[#1F3A36] text-right">
            {doa.ar}
          </p>
          {doa.tr && (
            <p className="text-xs font-bold text-[#359681]">{doa.tr}</p>
          )}
          <p className="text-xs sm:text-sm text-[#5E7671] leading-relaxed">
            {doa.idn}
          </p>
        </div>
      )}
    </section>
  );
}
