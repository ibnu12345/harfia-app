"use client";

import React, { useMemo, useState } from "react";
import {
  Flame,
  Volume2,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Target,
  Mic,
  Shuffle,
  RotateCcw,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { PRACTICE_QUESTIONS, MATCHING_ROUNDS } from "@/data/practice";
import { HARFIA_LEVELS } from "@/data/curriculum";
import { speakArabic, playSoftChime } from "@/lib/audio";
import { BaMascot, BaMood, BaAccessories } from "@/components/BaMascot";
import { VoiceWavePractice } from "@/components/VoiceWavePractice";

type PracticeMode = "quiz" | "match" | "speak" | "mistakes" | "kamus";

interface PracticeArenaProps {
  accessories: BaAccessories;
  mistakesIds?: string[];
  onEarnXp: (xp: number) => void;
  onLoseHeart: () => void;
  onRecordMistake?: (questionId: string) => void;
  onClearMistake?: (questionId: string) => void;
}

export function PracticeArena({
  accessories,
  mistakesIds = [],
  onEarnXp,
  onLoseHeart,
  onRecordMistake,
  onClearMistake,
}: PracticeArenaProps) {
  const [mode, setMode] = useState<PracticeMode>("quiz");

  // State Kuis Pilihan Ganda & Dengar Tebak
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<"idle" | "correct" | "wrong">("idle");
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [earnedSessionXp, setEarnedSessionXp] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // State Pasangkan Kartu
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(false);
  const [kamusQuery, setKamusQuery] = useState("");

  const activeQuestions = useMemo(() => {
    if (mode === "mistakes") {
      const filtered = PRACTICE_QUESTIONS.filter((q) => mistakesIds.includes(q.id));
      return filtered.length > 0 ? filtered : PRACTICE_QUESTIONS.slice(0, 2);
    }
    return PRACTICE_QUESTIONS;
  }, [mode, mistakesIds]);

  const currentQ = activeQuestions[qIndex % activeQuestions.length];
  const currentRound = MATCHING_ROUNDS[roundIdx];

  const shuffledRight = useMemo(() => {
    const copy = [...currentRound.pairs];
    // Urutan deterministik berbeda dari kiri agar tidak sejajar
    return copy.sort((a, b) => a.meaning.localeCompare(b.meaning));
  }, [currentRound]);

  const baMood: BaMood =
    quizFinished
      ? "celebrate"
      : answerState === "correct"
        ? "happy"
        : answerState === "wrong"
          ? "encourage"
          : "idle";

  const baSpeech =
    quizFinished
      ? `Alhamdulillah! Kamu hebat sekali, dapat +${earnedSessionXp} XP!`
      : answerState === "correct"
        ? combo >= 3
          ? `Wih, Combo ${combo}x beruntun! MasyaAllah hebat! 🔥`
          : "Benar sekali! Ayo lanjut soal berikutnya! 🌟"
        : answerState === "wrong"
          ? "Tidak apa-apa! Yuk baca kotak 'Kenapa Salah?' di bawah ini ya 💪"
          : currentQ.type === "audio"
            ? "Dengarkan dulu suaranya, lalu pilih jawaban yang cocok!"
            : "Pilih jawaban yang paling tepat ya!";

  const handleSelectOption = (optId: string) => {
    if (answerState !== "idle") return;
    setSelectedOpt(optId);

    if (optId === currentQ.correctOptionId) {
      const nextCombo = combo + 1;
      const bonus = nextCombo >= 3 ? 15 : 10;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setEarnedSessionXp((x) => x + bonus);
      setAnswerState("correct");
      playSoftChime(nextCombo >= 3 ? "combo" : "success");
      onEarnXp(bonus);
      onClearMistake?.(currentQ.id);
    } else {
      setCombo(0);
      setAnswerState("wrong");
      playSoftChime("encourage");
      onLoseHeart();
      onRecordMistake?.(currentQ.id);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < activeQuestions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
      setAnswerState("idle");
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setAnswerState("idle");
    setCombo(0);
    setEarnedSessionXp(0);
    setQuizFinished(false);
  };

  const handleMatchRight = (rightId: string) => {
    if (!pickedLeft || matchedIds.includes(rightId)) return;
    if (pickedLeft === rightId) {
      playSoftChime("success");
      const nextMatched = [...matchedIds, rightId];
      setMatchedIds(nextMatched);
      setPickedLeft(null);
      if (nextMatched.length === currentRound.pairs.length) {
        onEarnXp(20);
      }
    } else {
      playSoftChime("encourage");
      setWrongPairFlash(true);
      setPickedLeft(null);
      setTimeout(() => setWrongPairFlash(false), 600);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Ruang Latihan */}
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681]">
        <h1 className="text-xl sm:text-2xl font-extrabold">
          Ruang Latihan Interaktif
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-white/95">
          Pilih jenis latihan favoritmu: Kuis Seru, Pasangkan Kartu, atau latihan suara &ldquo;Ayo Ucapkan!&rdquo;.
        </p>
      </div>

      {/* Pilihan Mode Latihan */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("quiz");
            resetQuiz();
          }}
          className={`btn-harfia cursor-pointer flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
            mode === "quiz"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Target className="h-4 w-4" />
          Kuis Seru
        </button>

        <button
          type="button"
          onClick={() => setMode("match")}
          className={`btn-harfia cursor-pointer flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
            mode === "match"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Shuffle className="h-4 w-4" />
          Pasangkan
        </button>

        <button
          type="button"
          onClick={() => setMode("speak")}
          className={`btn-harfia cursor-pointer flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
            mode === "speak"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Mic className="h-4 w-4" />
          Ayo Ucapkan!
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("mistakes");
            resetQuiz();
          }}
          className={`btn-harfia cursor-pointer flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
            mode === "mistakes"
              ? "bg-[#FDEDEC] border-[#EF6F6C] text-[#B83B3B]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <AlertCircle className="h-4 w-4" />
          Review Salah ({mistakesIds.length})
        </button>

        <button
          type="button"
          onClick={() => setMode("kamus")}
          className={`btn-harfia cursor-pointer flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
            mode === "kamus"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Kamus Huruf
        </button>
      </div>

      {/* MODE 1 & 4: KUIS PILIHAN GANDA, DENGAR TEBAK & REVIEW KESALAHAN */}
      {(mode === "quiz" || mode === "mistakes") && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
          {/* Progress Bar + Combo Badge */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-3 rounded-full bg-[#E5E7E2] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#48B8A0] transition-all duration-300"
                style={{
                  width: `${
                    quizFinished
                      ? 100
                      : ((qIndex + (answerState !== "idle" ? 1 : 0)) /
                          activeQuestions.length) *
                        100
                  }%`,
                }}
              />
            </div>

            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E4] border border-[#F5B041] px-3 py-1 text-xs font-extrabold text-[#B9770E] animate-bounce">
                <Flame className="h-3.5 w-3.5 fill-[#F5B041] text-[#F5B041]" />
                Combo {combo}x
              </span>
            )}
          </div>

          <div className="flex justify-center">
            <BaMascot
              mood={baMood}
              accessories={accessories}
              size={115}
              speechBubble={baSpeech}
            />
          </div>

          {quizFinished ? (
            <div className="text-center space-y-4 pt-2">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FEF5E4] px-4 py-2 text-sm font-extrabold text-[#B9770E]">
                <Sparkles className="h-4 w-4 text-[#F5B041]" />
                Total Bonus: +{earnedSessionXp} XP • Combo Terbaik: {bestCombo}x
              </div>
              <div>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Latihan Lagi
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-3">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1F3A36]">
                  {currentQ.prompt}
                </h2>

                {currentQ.arabicDisplay && (
                  <div lang="ar" className="font-arabic text-5xl font-bold text-[#359681] py-1">
                    {currentQ.arabicDisplay}
                  </div>
                )}

                {currentQ.type === "audio" && currentQ.audioText && (
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakArabic(currentQ.audioText!, 1)}
                      className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#359681]"
                    >
                      <Volume2 className="h-4 w-4" />
                      Putar Suara (1x)
                    </button>
                    <button
                      type="button"
                      onClick={() => speakArabic(currentQ.audioText!, 0.75)}
                      className="cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#5E7671]"
                    >
                      Pelan 0.75x
                    </button>
                  </div>
                )}
              </div>

              {/* Pilihan Jawaban */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt) => {
                  const isPicked = selectedOpt === opt.id;
                  const isCorrectOpt = opt.id === currentQ.correctOptionId;

                  let cardStyle =
                    "bg-white border-[#E5E7E2] text-[#1F3A36] hover:border-[#48B8A0] shadow-[0_3px_0_#E5E7E2]";
                  if (answerState !== "idle") {
                    if (isCorrectOpt) {
                      cardStyle =
                        "bg-[#E7F7F3] border-[#48B8A0] text-[#1F3A36] shadow-[0_3px_0_#359681]";
                    } else if (isPicked) {
                      cardStyle =
                        "bg-[#FDEDEC] border-[#EF6F6C] text-[#B83B3B] shadow-[0_3px_0_#D94E4E]";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answerState !== "idle"}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`btn-harfia cursor-pointer rounded-2xl border-2 p-4 flex items-center justify-between gap-3 text-left ${cardStyle}`}
                    >
                      <span className="text-sm font-extrabold">{opt.label}</span>
                      {opt.arabic && (
                        <span lang="ar" className="font-arabic text-3xl font-bold">
                          {opt.arabic}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Kotak "Kenapa Salah?" Ramah Anak */}
              {answerState === "wrong" && (
                <div className="rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] p-4 flex items-start gap-3">
                  <HelpCircle className="h-5 w-5 text-[#D48E1D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-extrabold text-[#B9770E]">
                      Kenapa Salah? Yuk kenali bedanya:
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[#1F3A36] leading-relaxed">
                      {currentQ.whyWrong}
                    </p>
                  </div>
                </div>
              )}

              {answerState !== "idle" && (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn-harfia w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
                >
                  {qIndex + 1 < activeQuestions.length
                    ? "Lanjut Soal Berikutnya →"
                    : "Lihat Hasil Latihan 🎉"}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* MODE 2: PASANGKAN KARTU */}
      {mode === "match" && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1F3A36]">
              {currentRound.title}
            </h2>
            <span className="rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
              {matchedIds.length} / {currentRound.pairs.length} Cocok
            </span>
          </div>

          <p className="text-xs text-[#5E7671]">
            Ketuk 1 kartu Arab di kiri, lalu ketuk pasangannya di kanan!
          </p>

          <div className="grid grid-cols-2 gap-3">
            {/* Kiri: Arab */}
            <div className="space-y-2.5">
              {currentRound.pairs.map((p) => {
                const isDone = matchedIds.includes(p.id);
                const isPicked = pickedLeft === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => {
                      playSoftChime("tap");
                      setPickedLeft(p.id);
                    }}
                    className={`btn-harfia w-full cursor-pointer rounded-2xl border-2 py-4 px-3 text-center transition-all ${
                      isDone
                        ? "bg-[#E7F7F3] border-[#48B8A0]/40 text-[#2B8270] opacity-60"
                        : isPicked
                          ? "bg-[#FEF5E4] border-[#F5B041] shadow-[0_3px_0_#D48E1D]"
                          : "bg-white border-[#E5E7E2] hover:border-[#48B8A0]"
                    }`}
                  >
                    <span lang="ar" className="font-arabic text-3xl font-bold">
                      {p.arabic}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Kanan: Arti / Bunyi */}
            <div className="space-y-2.5">
              {shuffledRight.map((p) => {
                const isDone = matchedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isDone || !pickedLeft}
                    onClick={() => handleMatchRight(p.id)}
                    className={`btn-harfia w-full min-h-[70px] cursor-pointer rounded-2xl border-2 py-3 px-3 text-xs sm:text-sm font-extrabold transition-all ${
                      isDone
                        ? "bg-[#E7F7F3] border-[#48B8A0]/40 text-[#2B8270] opacity-60"
                        : wrongPairFlash
                          ? "bg-[#FDEDEC] border-[#EF6F6C]"
                          : "bg-white border-[#E5E7E2] hover:border-[#48B8A0]"
                    }`}
                  >
                    {p.meaning}
                  </button>
                );
              })}
            </div>
          </div>

          {matchedIds.length === currentRound.pairs.length && (
            <div className="rounded-2xl bg-[#E7F7F3] border border-[#48B8A0]/40 p-4 text-center space-y-3">
              <p className="text-sm font-extrabold text-[#2B8270] flex items-center justify-center gap-1.5">
                <CheckCircle2 className="h-5 w-5" />
                Semua pasangan cocok! Kamu dapat +20 XP!
              </p>
              <button
                type="button"
                onClick={() => {
                  setRoundIdx((r) => (r + 1) % MATCHING_ROUNDS.length);
                  setMatchedIds([]);
                  setPickedLeft(null);
                }}
                className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#359681]"
              >
                Main Ronde Berikutnya →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: AYO UCAPKAN (VOICE WAVE) */}
      {mode === "speak" && (
        <VoiceWavePractice
          accessories={accessories}
          onSuccessSpeak={(xpBonus) => onEarnXp(xpBonus)}
        />
      )}

      {/* MODE 5: KAMUS HURUF & TAJWID */}
      {mode === "kamus" && (
        <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#1F3A36]">
              Kamus Huruf, Harakat &amp; Tajwid Harfia
            </h2>
            <p className="text-xs text-[#5E7671]">
              Ketuk huruf untuk mendengar pelafalan cepat kapan saja!
            </p>
          </div>
          <input
            type="text"
            value={kamusQuery}
            onChange={(e) => setKamusQuery(e.target.value)}
            placeholder="Cari huruf atau hukum tajwid (misal: Ba, Mad, Qalqalah)..."
            className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {HARFIA_LEVELS.flatMap((lvl) =>
              lvl.items.filter((item) => {
                const q = kamusQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  item.latin.toLowerCase().includes(q) ||
                  item.makhrajTitle.toLowerCase().includes(q) ||
                  item.arabic.includes(q)
                );
              })
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => speakArabic(item.arabic, 0.75, item.latin)}
                className="cursor-pointer flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3.5 text-left hover:border-[#48B8A0]"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F3A36] truncate">
                    {item.latin}
                  </p>
                  <p className="text-[11px] text-[#5E7671] truncate">
                    {item.makhrajTitle}
                  </p>
                </div>
                <span lang="ar" className="font-arabic text-3xl font-bold text-[#359681] shrink-0">
                  {item.arabic}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
