"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Volume2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Layers,
  PenTool,
  BookOpen,
  Sparkles,
  Info,
  Crown,
  Volume2 as SoundIcon,
} from "lucide-react";
import { LevelUnit, TAJWID_COLORS, TajwidSegment } from "@/data/curriculum";
import { speakArabic, playSoftChime } from "@/lib/audio";
import { HijaiyahTracing } from "@/components/HijaiyahTracing";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

interface LessonViewerProps {
  level: LevelUnit;
  isCompleted?: boolean;
  isLegendary?: boolean;
  accessories: BaAccessories;
  onBack: () => void;
  onCompleteLevel: (level: LevelUnit, asLegendary: boolean) => void;
}

type LessonSubTab = "materi" | "flashcard" | "tracing";

export function LessonViewer({
  level,
  isCompleted = false,
  isLegendary = false,
  accessories,
  onBack,
  onCompleteLevel,
}: LessonViewerProps) {
  const [subTab, setSubTab] = useState<LessonSubTab>("materi");
  const [itemIndex, setItemIndex] = useState(0);
  const [audioRate, setAudioRate] = useState<0.75 | 1>(1);
  const [flipped, setFlipped] = useState(false);
  const [selectedTajwid, setSelectedTajwid] = useState<TajwidSegment | null>(null);
  const [completedBanner, setCompletedBanner] = useState(false);

  // State Ujian Lulus Level / Tantangan Legendaris
  const [examMode, setExamMode] = useState<null | "normal" | "legendary">(null);
  const [examIdx, setExamIdx] = useState(0);
  const [examScore, setExamScore] = useState(0);
  const [examPicked, setExamPicked] = useState<string | null>(null);
  const [examFailed, setExamFailed] = useState(false);

  const currentItem = level.items[itemIndex] ?? level.items[0];
  const totalItems = level.items.length;

  const goNext = () => {
    setFlipped(false);
    setSelectedTajwid(null);
    setItemIndex((i) => (i + 1 < totalItems ? i + 1 : 0));
  };

  const goPrev = () => {
    setFlipped(false);
    setSelectedTajwid(null);
    setItemIndex((i) => (i - 1 >= 0 ? i - 1 : totalItems - 1));
  };

  // Buat 3 soal ujian dinamis dari materi level ini
  const examQuestions = React.useMemo(() => {
    const pool = level.items;
    const count = Math.min(3, pool.length);
    return Array.from({ length: count }, (_, idx) => {
      const target = pool[(idx * 2) % pool.length];
      const distractors = pool.filter((p) => p.id !== target.id).slice(0, 2);
      const options = [target, ...distractors].sort((a, b) =>
        a.latin.localeCompare(b.latin)
      );
      return { target, options };
    });
  }, [level.items]);

  const startExam = (mode: "normal" | "legendary") => {
    setExamMode(mode);
    setExamIdx(0);
    setExamScore(0);
    setExamPicked(null);
    setExamFailed(false);
  };

  const handleExamPick = (pickedId: string) => {
    if (examPicked !== null) return;
    setExamPicked(pickedId);
    const q = examQuestions[examIdx];
    const isCorrect = pickedId === q.target.id;
    const nextScore = isCorrect ? examScore + 1 : examScore;
    if (isCorrect) {
      setExamScore(nextScore);
      playSoftChime("success");
    } else {
      playSoftChime("encourage");
    }

    setTimeout(() => {
      if (examIdx + 1 < examQuestions.length) {
        setExamIdx((i) => i + 1);
        setExamPicked(null);
      } else {
        const required = examMode === "legendary" ? examQuestions.length : Math.max(1, examQuestions.length - 1);
        if (nextScore >= required) {
          playSoftChime("levelUp");
          setCompletedBanner(true);
          onCompleteLevel(level, examMode === "legendary");
          setExamMode(null);
        } else {
          setExamFailed(true);
        }
      }
    }, 800);
  };

  if (completedBanner) {
    return (
      <div className="rounded-3xl border-2 border-[#48B8A0]/40 bg-white p-6 sm:p-8 text-center space-y-5">
        <BaMascot
          mood="celebrate"
          accessories={accessories}
          size={150}
          speechBubble={`MasyaAllah! Kamu menuntaskan ${level.title}! 🎉`}
        />
        <div>
          <h2 className="text-2xl font-extrabold text-[#1F3A36]">
            {isLegendary || examMode === "legendary"
              ? `Level ${level.id} Jadi Emas Legendaris! 👑`
              : `Level ${level.id} Lulus!`}
          </h2>
          <p className="mt-1 text-sm text-[#5E7671]">
            Kamu mendapatkan <strong>+{level.xpReward} XP</strong> dan membuka tahap berikutnya!
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
        >
          Kembali ke Peta Level
        </button>
      </div>
    );
  }

  if (examMode) {
    const q = examQuestions[examIdx];
    return (
      <div className="rounded-3xl border-2 border-[#F5B041] bg-white p-6 space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExamMode(null)}
            className="cursor-pointer text-xs font-extrabold text-[#5E7671]"
          >
            ← Kembali ke Materi
          </button>
          <span className="rounded-full bg-[#FEF5E4] px-3 py-1 text-xs font-extrabold text-[#B9770E]">
            {examMode === "legendary" ? "👑 Ujian Legendaris" : "📝 Ujian Lulus"} • {examIdx + 1}/{examQuestions.length}
          </span>
        </div>

        {examFailed ? (
          <div className="text-center space-y-4 py-4">
            <BaMascot
              mood="encourage"
              accessories={accessories}
              size={120}
              speechBubble={`Skormu ${examScore}/${examQuestions.length}. Yuk ulangi sebentar, kamu pasti bisa! 💪`}
            />
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => startExam(examMode)}
                className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-5 py-3 text-xs font-extrabold text-white shadow-[0_4px_0_#359681]"
              >
                Coba Ujian Lagi
              </button>
              <button
                type="button"
                onClick={() => setExamMode(null)}
                className="cursor-pointer rounded-2xl border-2 border-[#E5E7E2] px-5 py-3 text-xs font-extrabold text-[#5E7671]"
              >
                Baca Materi Dulu
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <h2 className="text-base font-extrabold text-[#1F3A36]">
              Pilih huruf/bacaan yang sesuai dengan: <span className="text-[#359681]">&ldquo;{q.target.latin}&rdquo;</span>
            </h2>
            {examMode === "normal" && (
              <button
                type="button"
                onClick={() => speakArabic(q.target.arabic, 0.75)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#E7F7F3] px-3.5 py-1.5 text-xs font-extrabold text-[#2B8270]"
              >
                <SoundIcon className="h-4 w-4" />
                Dengar Petunjuk Suara
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {q.options.map((opt) => {
                const pickedThis = examPicked === opt.id;
                const isRight = opt.id === q.target.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={examPicked !== null}
                    onClick={() => handleExamPick(opt.id)}
                    className={`btn-harfia cursor-pointer rounded-2xl border-2 p-5 text-center ${
                      examPicked !== null && isRight
                        ? "bg-[#E7F7F3] border-[#48B8A0]"
                        : pickedThis
                          ? "bg-[#FDEDEC] border-[#EF6F6C]"
                          : "bg-[#FAF9F6] border-[#E5E7E2] hover:border-[#48B8A0]"
                    }`}
                  >
                    <span lang="ar" className="font-arabic text-4xl font-bold text-[#1F3A36]">
                      {opt.arabic}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Level */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#1F3A36] hover:border-[#48B8A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Peta Level
        </button>

        <span className="rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
          {itemIndex + 1} / {totalItems} Materi
        </span>
      </div>

      {/* Ringkasan Metode di Awal Unit */}
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681]">
        <h1 className="text-lg sm:text-xl font-extrabold">{level.title}</h1>
        <p className="mt-1 text-xs sm:text-sm text-white/95 leading-relaxed">
          {level.methodSummary}
        </p>
      </div>

      {/* Sub-Tab: Kartu Audio / Flashcard / Menulis Jari */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab("materi")}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold border-2 transition-colors ${
            subTab === "materi"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Kartu &amp; Audio
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("flashcard");
            setFlipped(false);
          }}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold border-2 transition-colors ${
            subTab === "flashcard"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Layers className="h-4 w-4" />
          Flashcard 3 Menit
        </button>

        {level.hasTracing && (
          <button
            type="button"
            onClick={() => setSubTab("tracing")}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold border-2 transition-colors ${
              subTab === "tracing"
                ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                : "bg-white border-[#E5E7E2] text-[#5E7671]"
            }`}
          >
            <PenTool className="h-4 w-4" />
            Menulis dengan Jari
          </button>
        )}
      </div>

      {/* ISI SUB-TAB */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
        {subTab === "materi" && (
          <>
            {/* Kartu Huruf / Ayat */}
            <div className="rounded-3xl border-2 border-[#48B8A0]/30 bg-[#FAF9F6] p-6 text-center space-y-3">
              {currentItem.group && (
                <span className="inline-block rounded-full bg-[#E7F7F3] px-3 py-1 text-[11px] font-extrabold text-[#2B8270]">
                  Kelompok Makhraj: {currentItem.group}
                </span>
              )}

              {currentItem.tajwidSegments ? (
                <div lang="ar" className="font-arabic text-4xl sm:text-5xl font-bold leading-[2.2] py-2">
                  {currentItem.tajwidSegments.map((seg, i) => {
                    if (!seg.ruleKey) {
                      return <span key={i}>{seg.text}</span>;
                    }
                    const style = TAJWID_COLORS[seg.ruleKey];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setSelectedTajwid(seg);
                          playSoftChime("tap");
                        }}
                        className={`cursor-pointer inline rounded-xl px-1.5 mx-0.5 border ${style.bg} ${style.text} ${style.border} hover:opacity-85 transition`}
                        title="Klik untuk lihat hukum tajwid"
                      >
                        {seg.text}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div lang="ar" className="font-arabic text-6xl sm:text-7xl font-bold text-[#1F3A36] py-2">
                  {currentItem.arabic}
                </div>
              )}

              <p className="text-lg sm:text-xl font-extrabold text-[#359681]">
                {currentItem.latin}
              </p>

              {/* Kontrol Audio: Normal 1x / Pelan 0.75x & Ulangi */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => speakArabic(currentItem.arabic, audioRate)}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#359681]"
                >
                  <Volume2 className="h-4 w-4" />
                  Putar Suara ({audioRate}x)
                </button>

                <button
                  type="button"
                  onClick={() => setAudioRate((r) => (r === 1 ? 0.75 : 1))}
                  className="cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#1F3A36] hover:border-[#48B8A0]"
                >
                  Kecepatan: {audioRate === 1 ? "Normal 1x" : "Pelan 0.75x"}
                </button>

                <button
                  type="button"
                  onClick={() => speakArabic(currentItem.arabic, audioRate)}
                  aria-label="Ulangi audio"
                  className="cursor-pointer inline-flex items-center gap-1 rounded-2xl border-2 border-[#E5E7E2] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#5E7671] hover:border-[#48B8A0]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Ulangi
                </button>
              </div>
            </div>

            {/* Pop-up Hukum Tajwid jika huruf berwarna diklik (Level 8) */}
            {selectedTajwid && selectedTajwid.ruleKey && (
              <div className="rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] p-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-[#D48E1D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-[#B9770E]">
                    Hukum Tajwid: {selectedTajwid.ruleName}
                  </p>
                  <p className="text-xs text-[#1F3A36] mt-1 leading-relaxed">
                    {selectedTajwid.howToRead}
                  </p>
                </div>
              </div>
            )}

            {/* Panduan Makhraj / Cara Baca */}
            <div className="rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-4 space-y-2">
              <p className="text-xs font-extrabold text-[#359681] uppercase tracking-wide">
                Panduan Makhraj &amp; Cara Baca
              </p>
              <p className="text-sm font-extrabold text-[#1F3A36]">
                {currentItem.makhrajTitle}
              </p>
              <p className="text-xs sm:text-sm text-[#5E7671] leading-relaxed">
                {currentItem.makhrajTip}
              </p>
              {currentItem.compareTip && (
                <p className="rounded-xl bg-[#FEF5E4] px-3 py-2 text-xs font-bold text-[#9A640A]">
                  💡 Tips Bedakan: {currentItem.compareTip}
                </p>
              )}
            </div>

            {/* Bentuk Huruf Awal - Tengah - Akhir (jika ada) */}
            {currentItem.forms && (
              <div className="grid grid-cols-3 gap-2.5 text-center">
                {[
                  { label: "Di Akhir", val: currentItem.forms.final },
                  { label: "Di Tengah", val: currentItem.forms.medial },
                  { label: "Di Awal", val: currentItem.forms.initial },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="rounded-2xl border border-[#E5E7E2] bg-white py-3 px-2"
                  >
                    <span lang="ar" className="font-arabic text-3xl font-bold text-[#1F3A36]">
                      {f.val}
                    </span>
                    <p className="text-[11px] font-bold text-[#5E7671] mt-1">{f.label}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {subTab === "flashcard" && (
          <div className="space-y-4 text-center">
            <p className="text-xs font-bold text-[#5E7671]">
              Murojaah Kilat: Ketuk kartu untuk membalik dan mengetes ingatanmu!
            </p>
            <button
              type="button"
              onClick={() => {
                setFlipped((f) => !f);
                playSoftChime("tap");
              }}
              className="w-full cursor-pointer rounded-3xl border-2 border-[#48B8A0]/40 bg-[#E7F7F3]/50 p-8 min-h-[220px] flex flex-col items-center justify-center transition-all hover:border-[#48B8A0]"
            >
              {!flipped ? (
                <>
                  <span lang="ar" className="font-arabic text-7xl font-bold text-[#1F3A36]">
                    {currentItem.arabic}
                  </span>
                  <span className="mt-4 text-xs font-bold text-[#359681]">
                    Ketuk kartu untuk lihat cara baca ↻
                  </span>
                </>
              ) : (
                <div className="space-y-2 max-w-sm">
                  <p className="text-2xl font-extrabold text-[#359681]">
                    {currentItem.latin}
                  </p>
                  <p className="text-sm font-bold text-[#1F3A36]">
                    {currentItem.makhrajTitle}
                  </p>
                  <p className="text-xs text-[#5E7671] leading-relaxed">
                    {currentItem.makhrajTip}
                  </p>
                </div>
              )}
            </button>
          </div>
        )}

        {subTab === "tracing" && (
          <HijaiyahTracing
            letter={currentItem.arabic}
            latin={currentItem.latin}
          />
        )}

        {/* Navigasi Sebelumnya / Berikutnya */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E5E7E2]">
          <button
            type="button"
            onClick={goPrev}
            className="btn-harfia cursor-pointer inline-flex items-center gap-1 rounded-2xl border-2 border-[#E5E7E2] bg-white px-4 py-2.5 text-xs font-extrabold text-[#1F3A36]"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={goNext}
            className="btn-harfia cursor-pointer inline-flex items-center gap-1 rounded-2xl border-2 border-[#48B8A0] bg-[#E7F7F3] px-4 py-2.5 text-xs font-extrabold text-[#2B8270]"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tombol Ujian Lulus Level / Tantangan Legendaris */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => startExam("normal")}
          className="btn-harfia flex-1 cursor-pointer flex items-center justify-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-4 text-sm font-extrabold text-white shadow-[0_5px_0_#359681]"
        >
          <CheckCircle2 className="h-5 w-5" />
          {isCompleted ? `Ulangi Ujian Level ${level.id}` : `Ikuti Ujian Lulus Level ${level.id} (+${level.xpReward} XP)`}
          <Sparkles className="h-4 w-4" />
        </button>

        {isCompleted && !isLegendary && (
          <button
            type="button"
            onClick={() => startExam("legendary")}
            className="btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl bg-[#F5B041] px-6 py-4 text-sm font-extrabold text-white shadow-[0_5px_0_#D48E1D]"
          >
            <Crown className="h-5 w-5" />
            Tantangan Legendaris (+50 XP)
          </button>
        )}
      </div>
    </div>
  );
}
