"use client";

import React, { useState } from "react";
import {
  Check,
  Lock,
  Play,
  Star,
  Gift,
  BookOpenCheck,
  Compass,
  Sparkles,
  Crown,
} from "lucide-react";
import { HARFIA_LEVELS, TREASURE_CHESTS, LevelUnit, TreasureChest } from "@/data/curriculum";
import { LevelProgressItem } from "@/lib/harfia-store";

interface LevelMapProps {
  progress: Record<number, LevelProgressItem>;
  legendaryLevels?: number[];
  openedChests: string[];
  onSelectLevel: (level: LevelUnit) => void;
  onOpenChest: (chest: TreasureChest) => void;
  onOpenMetode: () => void;
  onPlacementUnlock: (unlockUpToLevel: number) => void;
}

const ZIGZAG_OFFSETS = [
  "translate-x-0",
  "translate-x-8 sm:translate-x-14",
  "translate-x-12 sm:translate-x-20",
  "translate-x-6 sm:translate-x-10",
  "-translate-x-6 sm:-translate-x-10",
  "-translate-x-12 sm:-translate-x-20",
  "-translate-x-8 sm:-translate-x-14",
  "translate-x-0",
];

export function LevelMap({
  progress,
  legendaryLevels = [],
  openedChests,
  onSelectLevel,
  onOpenChest,
  onOpenMetode,
  onPlacementUnlock,
}: LevelMapProps) {
  const [showPlacement, setShowPlacement] = useState(false);

  return (
    <div className="space-y-6">
      {/* Bar Tombol Metode & Tes Penempatan */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#E5E7E2] bg-white p-4">
        <button
          type="button"
          onClick={onOpenMetode}
          className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#E7F7F3] border-2 border-[#48B8A0]/40 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#2B8270]"
        >
          <BookOpenCheck className="h-4 w-4" />
          Metode Belajar Harfia
        </button>

        <button
          type="button"
          onClick={() => setShowPlacement((v) => !v)}
          className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#FEF5E4] border-2 border-[#F5B041]/50 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#B9770E]"
        >
          <Compass className="h-4 w-4" />
          Sudah Bisa Dasar? Loncat Level
        </button>
      </div>

      {/* Placement Check Sederhana */}
      {showPlacement && (
        <div className="rounded-3xl border-2 border-[#F5B041] bg-[#FEF5E4] p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#1F3A36] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F5B041]" />
            Tes Penempatan Cepat (Placement Check)
          </h3>
          <p className="text-xs text-[#5E7671] leading-relaxed">
            Pilih kemampuan Anda saat ini untuk langsung membuka level yang sesuai:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onPlacementUnlock(1);
                setShowPlacement(false);
              }}
              className="btn-harfia cursor-pointer rounded-2xl bg-white border-2 border-[#E5E7E2] p-3 text-left text-xs font-bold hover:border-[#48B8A0]"
            >
              🌱 Baru mulai dari nol (Level 1)
            </button>
            <button
              type="button"
              onClick={() => {
                onPlacementUnlock(4);
                setShowPlacement(false);
              }}
              className="btn-harfia cursor-pointer rounded-2xl bg-white border-2 border-[#E5E7E2] p-3 text-left text-xs font-bold hover:border-[#48B8A0]"
            >
              📖 Sudah hafal huruf &amp; harakat (Buka s/d Level 4)
            </button>
            <button
              type="button"
              onClick={() => {
                onPlacementUnlock(8);
                setShowPlacement(false);
              }}
              className="btn-harfia cursor-pointer rounded-2xl bg-white border-2 border-[#E5E7E2] p-3 text-left text-xs font-bold hover:border-[#48B8A0]"
            >
              ⭐ Sudah lancar, mau belajar Tajwid &amp; Ayat (Buka Semua)
            </button>
          </div>
        </div>
      )}

      {/* Peta Level Zig-Zag (Level 1 - Level 8) */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white px-4 py-8 sm:px-8">
        <div className="text-center mb-8">
          <span className="inline-block rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
            Jalur Belajar Tuntas (Level 1 – 8)
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold text-[#1F3A36]">
            Peta Petualangan Mengaji
          </h2>
          <p className="text-xs text-[#5E7671] mt-1">
            Klik lingkaran yang menyala toska untuk mulai belajar &amp; menulis huruf!
          </p>
        </div>

        <div className="flex flex-col items-center space-y-7">
          {HARFIA_LEVELS.map((level, idx) => {
            const state = progress[level.id] ?? { status: "locked", stars: 0 };
            const isCompleted = state.status === "completed";
            const isLegendary = legendaryLevels.includes(level.id);
            const isUnlocked = state.status === "unlocked";
            const isLocked = state.status === "locked";
            const offset = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];
            const chestAfter = TREASURE_CHESTS.find((c) => c.afterLevelId === level.id);
            const chestUnlocked = isCompleted;
            const chestOpened = chestAfter ? openedChests.includes(chestAfter.id) : false;

            return (
              <React.Fragment key={level.id}>
                <div className={`flex flex-col items-center transition-transform ${offset}`}>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => onSelectLevel(level)}
                    className={`btn-harfia relative flex h-20 w-20 items-center justify-center rounded-full border-4 font-extrabold text-xl transition-all ${
                      isCompleted
                        ? "cursor-pointer bg-[#F5B041] border-[#FFF3C4] text-white shadow-[0_6px_0_#D48E1D]"
                        : isUnlocked
                          ? "cursor-pointer bg-[#48B8A0] border-[#B2EAE0] text-white shadow-[0_6px_0_#359681] ring-4 ring-[#48B8A0]/20"
                          : "cursor-not-allowed bg-[#E5E7E2] border-[#F0F1ED] text-[#9BA6A3] shadow-[0_5px_0_#CBD2CE]"
                    }`}
                    aria-label={level.title}
                  >
                    {isLegendary ? (
                      <Crown className="h-9 w-9 fill-white" />
                    ) : isCompleted ? (
                      <Check className="h-9 w-9 stroke-[3]" />
                    ) : isUnlocked ? (
                      <Play className="h-8 w-8 fill-white ml-0.5" />
                    ) : (
                      <Lock className="h-7 w-7" />
                    )}

                    {/* Badge Nomor Level */}
                    <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white border-2 border-[#E5E7E2] text-xs font-extrabold text-[#1F3A36]">
                      {level.id}
                    </span>
                  </button>

                  {/* Bintang jika sudah selesai */}
                  {isCompleted && (
                    <div className="mt-1.5 flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= (state.stars || 3)
                              ? "fill-[#F5B041] text-[#F5B041]"
                              : "text-[#E5E7E2]"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-1.5 text-center max-w-[200px]">
                    <p
                      className={`text-xs sm:text-sm font-extrabold ${
                        isLocked ? "text-[#8A9794]" : "text-[#1F3A36]"
                      }`}
                    >
                      {level.title}
                    </p>
                    <p className="text-[11px] text-[#5E7671] leading-tight mt-0.5">
                      {level.subtitle}
                    </p>
                  </div>
                </div>

                {/* Peti Harta Karun di sela-sela level */}
                {chestAfter && (
                  <div className="flex flex-col items-center py-2">
                    <button
                      type="button"
                      disabled={!chestUnlocked || chestOpened}
                      onClick={() => onOpenChest(chestAfter)}
                      className={`btn-harfia flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-xs font-extrabold transition-all ${
                        chestOpened
                          ? "bg-[#FAF9F6] border-[#E5E7E2] text-[#8A9794]"
                          : chestUnlocked
                            ? "cursor-pointer bg-[#FEF5E4] border-[#F5B041] text-[#B9770E] shadow-[0_4px_0_#D48E1D] animate-bounce"
                            : "cursor-not-allowed bg-[#FAF9F6] border-[#E5E7E2] text-[#9BA6A3]"
                      }`}
                    >
                      <Gift
                        className={`h-5 w-5 ${
                          chestOpened
                            ? "text-[#9BA6A3]"
                            : chestUnlocked
                              ? "text-[#F5B041]"
                              : "text-[#CBD2CE]"
                        }`}
                      />
                      <span>
                        {chestOpened
                          ? `${chestAfter.title} (Sudah Dibuka ✓)`
                          : chestUnlocked
                            ? `Buka ${chestAfter.title}! (+${chestAfter.gemsReward} Permata)`
                            : `${chestAfter.title} (Selesaikan Level ${level.id})`}
                      </span>
                    </button>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
