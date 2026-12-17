"use client";

import React, { useState } from "react";
import { Volume2, Search, Sparkles, HeartHandshake } from "lucide-react";
import { ASMAUL_HUSNA, SHORT_HADITHS } from "@/data/islamic-extras";
import { speakArabic } from "@/lib/audio";

export function AsmaulHusnaPanel() {
  const [query, setQuery] = useState("");

  const filtered = ASMAUL_HUSNA.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.latin.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      String(item.number) === q
    );
  });

  return (
    <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#1F3A36] flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#F5B041]" />
          99 Asmaul Husna Interaktif
        </h2>
        <p className="text-xs text-[#5E7671] mt-0.5">
          Ketuk kartu nama Allah untuk mendengar pelafalannya!
        </p>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 text-[#8A9794] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama Allah atau artinya (misal: Ar-Rahman, Pengasih)..."
          className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#48B8A0]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
        {filtered.map((item) => (
          <button
            key={item.number}
            type="button"
            onClick={() => speakArabic(item.arabic, 0.75, item.latin)}
            className="cursor-pointer flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3.5 text-left hover:border-[#48B8A0] hover:bg-white"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E7F7F3] text-xs font-extrabold text-[#2B8270]">
                {item.number}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-[#1F3A36] truncate">
                  {item.latin}
                </p>
                <p className="text-[11px] text-[#5E7671] truncate">{item.meaning}</p>
              </div>
            </div>
            <span lang="ar" className="font-arabic text-2xl font-bold text-[#359681] shrink-0">
              {item.arabic}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShortHadithPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5">
        <h2 className="text-lg font-extrabold text-[#1F3A36] flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-[#48B8A0]" />
          Hadits Pendek &amp; Adab Harian Anak
        </h2>
        <p className="text-xs text-[#5E7671] mt-0.5">
          Hafalan hadits singkat yang mudah dipraktikkan setiap hari.
        </p>
      </div>

      {SHORT_HADITHS.map((h) => (
        <div
          key={h.id}
          className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#359681]">{h.title}</h3>
            <button
              type="button"
              onClick={() => speakArabic(h.arabic, 0.75, h.title)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] px-3 py-1.5 text-xs font-extrabold text-[#2B8270]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Dengar
            </button>
          </div>
          <p lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-[#1F3A36] text-right">
            {h.arabic}
          </p>
          <p className="text-xs font-bold text-[#B9770E]">{h.latin}</p>
          <p className="text-xs sm:text-sm text-[#1F3A36]">
            Artinya: &ldquo;{h.meaning}&rdquo;
          </p>
          <p className="rounded-xl bg-[#FEF5E4] px-3 py-2 text-xs font-bold text-[#9A640A]">
            💡 Hikmah: {h.lesson}
          </p>
        </div>
      ))}
    </div>
  );
}
