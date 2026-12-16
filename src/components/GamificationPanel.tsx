"use client";

import React, { useState } from "react";
import {
  Flame,
  Heart,
  Gem,
  Trophy,
  Star,
  Shield,
  Users,
  Award,
  Sparkles,
} from "lucide-react";
import { playSoftChime } from "@/lib/audio";

interface GamificationPanelProps {
  displayName: string;
  xp: number;
  streak: number;
  streakFreeze: number;
  hearts: number;
  gems: number;
  league: string;
  onBuyStreakFreeze: () => void;
  onRefillHeart: () => void;
}

const REFILL_QUESTION = {
  prompt: "Latihan Ringan Isi Nyawa: Huruf apakah 'ب'?",
  options: ["Ba", "Ta", "Tsa"],
  answer: "Ba",
};

const FRIENDS_LIST = ["Aisyah", "Umar", "Fatimah", "Zaid"];

export function GamificationPanel({
  displayName,
  xp,
  streak,
  streakFreeze,
  hearts,
  gems,
  league,
  onBuyStreakFreeze,
  onRefillHeart,
}: GamificationPanelProps) {
  const [showRefillQuiz, setShowRefillQuiz] = useState(false);
  const [questPartner, setQuestPartner] = useState<string>("Aisyah");

  const dailyGoalTarget = 50;
  const dailyProgress = Math.min(100, Math.round(((xp % 100) / dailyGoalTarget) * 100));

  const leaguePeers = [
    { name: displayName, xp, isMe: true },
    { name: "Aisyah", xp: 140, isMe: false },
    { name: "Umar", xp: 95, isMe: false },
    { name: "Fatimah", xp: 60, isMe: false },
  ].sort((a, b) => b.xp - a.xp);

  const combinedQuestXp = Math.min(100, xp + 35);

  return (
    <div className="space-y-4">
      {/* Stat Bar */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-[#E5E7E2] bg-white p-3">
        <div className="flex flex-col items-center rounded-xl bg-[#FEF5E4] py-2">
          <Flame className="h-5 w-5 fill-[#F5B041] text-[#D48E1D]" />
          <span className="text-sm font-extrabold text-[#B9770E] mt-0.5">{streak} Hari</span>
          <span className="text-[10px] font-semibold text-[#8A6D3B]">
            Freeze: {streakFreeze}
          </span>
        </div>
        <div className="flex flex-col items-center rounded-xl bg-[#E7F7F3] py-2">
          <Gem className="h-5 w-5 fill-[#48B8A0] text-[#359681]" />
          <span className="text-sm font-extrabold text-[#2B8270] mt-0.5">{gems}</span>
          <span className="text-[10px] font-semibold text-[#48756C]">Permata</span>
        </div>
        <div className="flex flex-col items-center rounded-xl bg-[#FDEDEC] py-2">
          <Heart className="h-5 w-5 fill-[#EF6F6C] text-[#D94E4E]" />
          <span className="text-sm font-extrabold text-[#B83B3B] mt-0.5">{hearts}/5</span>
          <span className="text-[10px] font-semibold text-[#8E4A4A]">Nyawa</span>
        </div>
      </div>

      {/* Isi Ulang Nyawa (Latihan Ringan) jika < 5 */}
      {hearts < 5 && (
        <div className="rounded-2xl border-2 border-[#EF6F6C]/40 bg-[#FDEDEC] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#B83B3B]">
              Nyawa Berkurang ({hearts}/5)
            </span>
            {!showRefillQuiz && (
              <button
                type="button"
                onClick={() => setShowRefillQuiz(true)}
                className="cursor-pointer rounded-xl bg-white px-3 py-1 text-[11px] font-extrabold text-[#B83B3B] border border-[#EF6F6C]/40"
              >
                Isi Ulang (+1 ❤️)
              </button>
            )}
          </div>
          {showRefillQuiz && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#1F3A36]">
                {REFILL_QUESTION.prompt}
              </p>
              <div className="flex gap-2">
                {REFILL_QUESTION.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt === REFILL_QUESTION.answer) {
                        playSoftChime("success");
                        onRefillHeart();
                        setShowRefillQuiz(false);
                      } else {
                        playSoftChime("encourage");
                      }
                    }}
                    className="flex-1 cursor-pointer rounded-xl bg-white py-1.5 text-xs font-extrabold text-[#1F3A36] border border-[#E5E7E2] hover:border-[#48B8A0]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Streak Freeze */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-xs text-[#1F3A36] flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-[#48B8A0]" />
            Pelindung Jejak (Streak Freeze)
          </h3>
          <span className="text-xs font-extrabold text-[#359681]">{streakFreeze}x</span>
        </div>
        <p className="text-[11px] text-[#5E7671] leading-snug">
          Menjaga streak tetap aman kalau lupa mengaji 1 hari.
        </p>
        <button
          type="button"
          disabled={gems < 25}
          onClick={() => {
            playSoftChime("chest");
            onBuyStreakFreeze();
          }}
          className="w-full cursor-pointer rounded-xl bg-[#E7F7F3] py-2 text-[11px] font-extrabold text-[#2B8270] disabled:opacity-50"
        >
          Tambah Pelindung (25 Permata)
        </button>
      </div>

      {/* Misi Harian */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1F3A36] flex items-center gap-2">
            <Star className="h-4 w-4 fill-[#F5B041] text-[#F5B041]" />
            Misi Harian
          </h3>
          <span className="text-xs font-bold text-[#359681]">{xp} XP</span>
        </div>
        <div className="rounded-2xl bg-[#FAF9F6] p-3 border border-[#E5E7E2]">
          <div className="flex justify-between text-xs font-bold mb-1.5">
            <span>Kumpulkan {dailyGoalTarget} XP</span>
            <span className="text-[#D48E1D]">{dailyProgress}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#E5E7E2] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F5B041] transition-all"
              style={{ width: `${dailyProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Koleksi Lencana */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 space-y-2.5">
        <h3 className="font-extrabold text-sm text-[#1F3A36] flex items-center gap-2">
          <Award className="h-4 w-4 text-[#F5B041]" />
          Koleksi Lencana
        </h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Mulai Ngaji", active: xp >= 20 },
            { label: "Rajin 50 XP", active: xp >= 50 },
            { label: "Pejuang 100", active: xp >= 100 },
          ].map((b) => (
            <div
              key={b.label}
              className={`rounded-2xl p-2 border ${
                b.active
                  ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
                  : "bg-[#FAF9F6] border-[#E5E7E2] text-[#9BA6A3]"
              }`}
            >
              <Sparkles className="h-4 w-4 mx-auto mb-1" />
              <p className="text-[10px] font-extrabold leading-tight">{b.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Liga Bintang Mingguan */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#F5B041]" />
          <h3 className="font-extrabold text-sm text-[#1F3A36]">{league}</h3>
        </div>
        <div className="space-y-1.5">
          {leaguePeers.map((peer, idx) => (
            <div
              key={peer.name}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold ${
                peer.isMe
                  ? "bg-[#E7F7F3] text-[#2B8270] border border-[#48B8A0]/40"
                  : "bg-[#FAF9F6] text-[#5E7671]"
              }`}
            >
              <span>
                #{idx + 1} {peer.name} {peer.isMe && "(Kamu)"}
              </span>
              <span>{peer.xp} XP</span>
            </div>
          ))}
        </div>
      </div>

      {/* Misi Bareng Teman (Aman Anak, Tanpa Chat Bebas) */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 space-y-2.5">
        <h3 className="font-extrabold text-sm text-[#1F3A36] flex items-center gap-2">
          <Users className="h-4 w-4 text-[#48B8A0]" />
          Misi Bareng Teman
        </h3>
        <p className="text-[11px] text-[#5E7671]">
          Pilih teman/saudara untuk capai target 100 XP bersama minggu ini (aman tanpa chat):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {FRIENDS_LIST.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setQuestPartner(f)}
              className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-extrabold border ${
                questPartner === f
                  ? "bg-[#48B8A0] text-white border-[#359681]"
                  : "bg-[#FAF9F6] text-[#5E7671] border-[#E5E7E2]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#FAF9F6] p-2.5 border border-[#E5E7E2]">
          <div className="flex justify-between text-[11px] font-bold mb-1">
            <span>Kamu &amp; {questPartner}</span>
            <span className="text-[#359681]">{combinedQuestXp} / 100 XP</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E5E7E2] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#48B8A0]"
              style={{ width: `${combinedQuestXp}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
