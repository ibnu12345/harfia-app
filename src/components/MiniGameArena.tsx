"use client";

import React, { useEffect, useState } from "react";
import {
  Gamepad2,
  Timer,
  Volume2,
  Sparkles,
  Trophy,
  RotateCcw,
  Footprints,
} from "lucide-react";
import { speakArabic, playSoftChime } from "@/lib/audio";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

interface MiniGameArenaProps {
  accessories: BaAccessories;
  onReward: (xp: number, gems: number) => void;
}

const BRIDGE_STEPS = [
  {
    step: 1,
    targetArabic: "بَ",
    targetLatin: "Ba",
    options: ["بَ", "تَ", "ثَ"],
  },
  {
    step: 2,
    targetArabic: "حَ",
    targetLatin: "Ha (Tengah Tenggorokan)",
    options: ["جَ", "حَ", "خَ"],
  },
  {
    step: 3,
    targetArabic: "سِ",
    targetLatin: "Si (Tipis)",
    options: ["سِ", "شِ", "صِ"],
  },
  {
    step: 4,
    targetArabic: "قُ",
    targetLatin: "Qu (Tebal)",
    options: ["فُ", "قُ", "كُ"],
  },
  {
    step: 5,
    targetArabic: "مَ",
    targetLatin: "Ma",
    options: ["لَ", "مَ", "نَ"],
  },
];

const BLITZ_POOL = [
  { arabic: "اَ", latin: "A" },
  { arabic: "بَ", latin: "Ba" },
  { arabic: "تِ", latin: "Ti" },
  { arabic: "ثُ", latin: "Tsu" },
  { arabic: "جَ", latin: "Ja" },
  { arabic: "حِ", latin: "Hi" },
  { arabic: "دَ", latin: "Da" },
  { arabic: "رُ", latin: "Ru" },
  { arabic: "سَ", latin: "Sa" },
  { arabic: "شِ", latin: "Syi" },
  { arabic: "عَ", latin: "'A" },
  { arabic: "فُ", latin: "Fu" },
  { arabic: "قَ", latin: "Qa" },
  { arabic: "كِ", latin: "Ki" },
  { arabic: "لَ", latin: "La" },
  { arabic: "مُ", latin: "Mu" },
  { arabic: "نَ", latin: "Na" },
  { arabic: "وِ", latin: "Wi" },
  { arabic: "يَ", latin: "Ya" },
];

const HIGH_SCORE_KEY = "harfia_blitz_highscore_v1";

export function MiniGameArena({ accessories, onReward }: MiniGameArenaProps) {
  const [gameTab, setGameTab] = useState<"adventure" | "blitz">("adventure");

  // State Petualangan Jembatan
  const [bridgeIdx, setBridgeIdx] = useState(0);
  const [bridgeStatus, setBridgeStatus] = useState<"playing" | "wrong" | "won">("playing");

  // State Tantangan Kilat 60 Detik
  const [blitzActive, setBlitzActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [blitzScore, setBlitzScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzFinished, setBlitzFinished] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY) ?? "0");
      if (!Number.isNaN(saved)) setHighScore(saved);
    }
  }, []);

  useEffect(() => {
    if (!blitzActive) return;
    if (timeLeft <= 0) {
      setBlitzActive(false);
      setBlitzFinished(true);
      playSoftChime("chest");
      if (blitzScore > highScore) {
        setHighScore(blitzScore);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(HIGH_SCORE_KEY, String(blitzScore));
        }
      }
      if (blitzScore > 0) {
        onReward(Math.min(60, blitzScore * 3), 5);
      }
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [blitzActive, timeLeft, blitzScore, highScore, onReward]);

  const currentBridge = BRIDGE_STEPS[bridgeIdx];

  const handlePickStone = (stone: string) => {
    if (bridgeStatus === "won") return;
    if (stone === currentBridge.targetArabic) {
      playSoftChime("success");
      if (bridgeIdx + 1 < BRIDGE_STEPS.length) {
        setBridgeStatus("playing");
        setBridgeIdx((i) => i + 1);
      } else {
        setBridgeStatus("won");
        playSoftChime("chest");
        onReward(30, 10);
      }
    } else {
      playSoftChime("encourage");
      setBridgeStatus("wrong");
    }
  };

  const currentBlitzItem = BLITZ_POOL[blitzIdx % BLITZ_POOL.length];
  const blitzChoices = [
    currentBlitzItem,
    BLITZ_POOL[(blitzIdx + 3) % BLITZ_POOL.length],
    BLITZ_POOL[(blitzIdx + 7) % BLITZ_POOL.length],
    BLITZ_POOL[(blitzIdx + 11) % BLITZ_POOL.length],
  ].sort((a, b) => a.latin.localeCompare(b.latin));

  const startBlitz = () => {
    setBlitzScore(0);
    setTimeLeft(60);
    setBlitzIdx(Math.floor(Math.random() * BLITZ_POOL.length));
    setBlitzFinished(false);
    setBlitzActive(true);
  };

  const handleBlitzAnswer = (latin: string) => {
    if (!blitzActive) return;
    if (latin === currentBlitzItem.latin) {
      playSoftChime("success");
      setBlitzScore((s) => s + 1);
    } else {
      playSoftChime("encourage");
    }
    setBlitzIdx((i) => (i + 1 + Math.floor(Math.random() * 3)) % BLITZ_POOL.length);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
          <Gamepad2 className="h-3.5 w-3.5" />
          Mini-Game Anti-Bosan
        </div>
        <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
          Main Sambil Lancar Mengaji!
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-white/95">
          Bantu Maskot &apos;Ba&apos; menyeberangi jembatan menuju Masjid atau kejar skor tertinggi dalam 60 detik!
        </p>
      </div>

      {/* Pilihan Game */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setGameTab("adventure")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-xs sm:text-sm font-extrabold ${
            gameTab === "adventure"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Footprints className="h-4 w-4" />
          Petualangan &apos;Ba&apos;
        </button>

        <button
          type="button"
          onClick={() => setGameTab("blitz")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-xs sm:text-sm font-extrabold ${
            gameTab === "blitz"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Timer className="h-4 w-4" />
          Tantangan Kilat 60s
        </button>
      </div>

      {/* GAME 1: PETUALANGAN MASKOT BA */}
      {gameTab === "adventure" && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1F3A36]">
              Misi: Jembatan Menuju Masjid 🕌
            </h2>
            <span className="rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
              Batu {bridgeStatus === "won" ? 5 : bridgeIdx + 1} / 5
            </span>
          </div>

          {/* Visual Jembatan */}
          <div className="rounded-2xl bg-[#E7F7F3]/60 border border-[#48B8A0]/30 p-4 flex items-center justify-between gap-2">
            {BRIDGE_STEPS.map((s, idx) => {
              const passed = bridgeStatus === "won" || idx < bridgeIdx;
              const current = bridgeStatus !== "won" && idx === bridgeIdx;
              return (
                <div
                  key={s.step}
                  className={`flex-1 h-10 rounded-xl flex items-center justify-center text-xs font-extrabold border-2 transition-all ${
                    passed
                      ? "bg-[#48B8A0] border-[#359681] text-white"
                      : current
                        ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E] scale-105"
                        : "bg-white border-[#E5E7E2] text-[#8A9794]"
                  }`}
                >
                  {passed ? "✓" : s.step}
                </div>
              );
            })}
            <span className="text-2xl ml-1" title="Masjid">
              🕌
            </span>
          </div>

          <div className="flex justify-center">
            <BaMascot
              mood={
                bridgeStatus === "won"
                  ? "celebrate"
                  : bridgeStatus === "wrong"
                    ? "encourage"
                    : "idle"
              }
              accessories={accessories}
              size={125}
              speechBubble={
                bridgeStatus === "won"
                  ? "Alhamdulillah, kita sampai di Masjid! +30 XP & +10 Permata! 🎉"
                  : bridgeStatus === "wrong"
                    ? "Ups, batu itu licin! Dengarkan lagi lalu pilih batu yang benar ya!"
                    : `Bantu aku injak batu huruf "${currentBridge.targetLatin}"!`
              }
            />
          </div>

          {bridgeStatus === "won" ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setBridgeIdx(0);
                  setBridgeStatus("playing");
                }}
                className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
              >
                <RotateCcw className="h-4 w-4" />
                Main Petualangan Lagi
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => speakArabic(currentBridge.targetArabic, 0.75)}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#FEF5E4] border-2 border-[#F5B041] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#B9770E]"
                >
                  <Volume2 className="h-4 w-4" />
                  Dengar Suara Batu ({currentBridge.targetLatin})
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {currentBridge.options.map((stone) => (
                  <button
                    key={stone}
                    type="button"
                    onClick={() => handlePickStone(stone)}
                    className="btn-harfia cursor-pointer rounded-3xl border-2 border-[#E5E7E2] bg-[#FAF9F6] py-5 text-center hover:border-[#48B8A0] hover:bg-white shadow-[0_4px_0_#CBD2CE]"
                  >
                    <span lang="ar" className="font-arabic text-5xl font-bold text-[#1F3A36]">
                      {stone}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: TANTANGAN KILAT 60 DETIK */}
      {gameTab === "blitz" && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5 text-center">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] px-3.5 py-1 text-xs font-extrabold text-[#B9770E]">
              <Trophy className="h-4 w-4 text-[#F5B041]" />
              High Score: {highScore}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold ${
                timeLeft <= 10 && blitzActive
                  ? "bg-[#FDEDEC] text-[#B83B3B] animate-pulse"
                  : "bg-[#E7F7F3] text-[#2B8270]"
              }`}
            >
              <Timer className="h-4 w-4" />
              {timeLeft} Detik
            </span>
          </div>

          {!blitzActive && !blitzFinished && (
            <div className="py-6 space-y-4">
              <BaMascot
                mood="happy"
                accessories={accessories}
                size={125}
                speechBubble="Seberapa cepat kamu menebak huruf dalam 60 detik? Ayo coba!"
              />
              <button
                type="button"
                onClick={startBlitz}
                className="btn-harfia cursor-pointer rounded-2xl bg-[#F5B041] px-7 py-4 text-sm font-extrabold text-white shadow-[0_5px_0_#D48E1D]"
              >
                Mulai Tantangan 60 Detik! ⚡
              </button>
            </div>
          )}

          {blitzActive && (
            <div className="space-y-5">
              <p className="text-xs font-extrabold text-[#5E7671]">
                Skor Saat Ini: <strong className="text-[#359681] text-base">{blitzScore}</strong>
              </p>
              <div className="rounded-3xl border-2 border-[#48B8A0]/30 bg-[#FAF9F6] py-6">
                <span lang="ar" className="font-arabic text-7xl font-bold text-[#1F3A36]">
                  {currentBlitzItem.arabic}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {blitzChoices.map((c) => (
                  <button
                    key={c.latin}
                    type="button"
                    onClick={() => handleBlitzAnswer(c.latin)}
                    className="btn-harfia cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-white py-4 text-base font-extrabold text-[#1F3A36] hover:border-[#48B8A0] shadow-[0_3px_0_#E5E7E2]"
                  >
                    {c.latin}
                  </button>
                ))}
              </div>
            </div>
          )}

          {blitzFinished && (
            <div className="py-4 space-y-4">
              <BaMascot
                mood="celebrate"
                accessories={accessories}
                size={125}
                speechBubble={`Waktu habis! Skormu ${blitzScore}! Hebat sekali! 🌟`}
              />
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#E7F7F3] px-4 py-2 text-xs font-extrabold text-[#2B8270]">
                <Sparkles className="h-4 w-4 text-[#F5B041]" />
                Bonus: +{Math.min(60, blitzScore * 3)} XP &amp; +5 Permata!
              </div>
              <div>
                <button
                  type="button"
                  onClick={startBlitz}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Main Lagi
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
