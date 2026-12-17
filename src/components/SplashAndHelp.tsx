"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, HelpCircle, BarChart3, Share2, CheckCircle2, Flame, Award } from "lucide-react";
import { BaMascot, BaAccessories } from "@/components/BaMascot";
import { HarfiaProfile, LevelProgressItem } from "@/lib/harfia-store";
import { HARFIA_LEVELS } from "@/data/curriculum";

export function SplashIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = window.sessionStorage.getItem("harfia_splash_seen");
    if (!seen) {
      setVisible(true);
      window.sessionStorage.setItem("harfia_splash_seen", "true");
      const timer = setTimeout(() => setVisible(false), 1100);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#48B8A0] text-white"
        >
          <motion.div
            initial={{ scale: 0.8, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="flex flex-col items-center"
          >
            <BaMascot mood="happy" size={140} />
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Harfia</h1>
            <p className="text-xs font-bold text-white/90 mt-1">
              Belajar Mengaji Seru Setiap Hari
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function QuickTourModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  const tips = [
    {
      title: "1. Peta Level 1–8 (Belajar)",
      desc: "Mulai dari mengenal huruf & makhraj, menulis huruf dengan jari, hingga Tajwid warna. Lulus ujian singkat tiap level untuk membuka level berikutnya!",
    },
    {
      title: "2. Tahfidz & Baca Mushaf 114 Surat",
      desc: "Susun ayat per kata di Mode Tahfidz, atau baca Mushaf lengkap 114 surat beserta Latin, arti, audio Qari, dan pencarian topik ayat.",
    },
    {
      title: "3. Latihan, Game, Sholat & Teman",
      desc: "Uji pelafalan di 'Ayo Ucapkan!', main Mini-Game, cek Jadwal Sholat & Kiblat, dan tambah teman lewat ID unik HRF-XXXX!",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1F3A36] flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#48B8A0]" />
            Panduan Singkat Harfia
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="cursor-pointer rounded-xl p-1 text-[#5E7671]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {tips.map((t) => (
            <div
              key={t.title}
              className="rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3.5"
            >
              <p className="text-xs sm:text-sm font-extrabold text-[#359681]">
                {t.title}
              </p>
              <p className="text-xs text-[#5E7671] mt-1 leading-relaxed">
                {t.desc}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-harfia w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
        >
          Mengerti, Yuk Belajar!
        </button>
      </div>
    </div>
  );
}

export function ProgressReportModal({
  open,
  profile,
  progress,
  accessories,
  onClose,
}: {
  open: boolean;
  profile: HarfiaProfile;
  progress: Record<number, LevelProgressItem>;
  accessories: BaAccessories;
  onClose: () => void;
}) {
  if (!open) return null;

  const completedCount = HARFIA_LEVELS.filter(
    (l) => progress[l.id]?.status === "completed"
  ).length;

  const shareText = `Alhamdulillah! Progres mengaji ${profile.displayName} di Harfia:\n⭐ ${profile.xp} XP (${profile.league})\n🔥 Streak: ${profile.streak} Hari\n📚 Level Lulus: ${completedCount}/${HARFIA_LEVELS.length}\nYuk ikut belajar mengaji di https://harfia-app.vercel.app`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1F3A36] flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#48B8A0]" />
            Laporan Belajar (Orang Tua / Guru)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="cursor-pointer rounded-xl p-1 text-[#5E7671]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3.5">
          <BaMascot mood="happy" accessories={accessories} size={70} />
          <div>
            <p className="text-base font-extrabold text-[#1F3A36]">
              {profile.displayName}
            </p>
            <p className="text-xs text-[#5E7671]">
              @{profile.username} • ID: {profile.harfiaCode}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-2xl bg-[#E7F7F3] p-3">
            <CheckCircle2 className="h-5 w-5 text-[#359681] mx-auto" />
            <p className="text-lg font-extrabold text-[#1F3A36] mt-1">
              {completedCount} / {HARFIA_LEVELS.length}
            </p>
            <p className="text-[11px] font-bold text-[#5E7671]">Level Lulus</p>
          </div>
          <div className="rounded-2xl bg-[#FEF5E4] p-3">
            <Flame className="h-5 w-5 text-[#F5B041] mx-auto" />
            <p className="text-lg font-extrabold text-[#1F3A36] mt-1">
              {profile.streak} Hari
            </p>
            <p className="text-[11px] font-bold text-[#5E7671]">Jejak Mengaji</p>
          </div>
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3">
            <Award className="h-5 w-5 text-[#F5B041] mx-auto" />
            <p className="text-lg font-extrabold text-[#1F3A36] mt-1">
              {profile.xp} XP
            </p>
            <p className="text-[11px] font-bold text-[#5E7671]">{profile.league}</p>
          </div>
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3">
            <p className="text-lg font-extrabold text-[#1F3A36] mt-2">
              {profile.mistakesIds.length} Soal
            </p>
            <p className="text-[11px] font-bold text-[#5E7671]">Perlu Diulang</p>
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-harfia flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3 text-xs sm:text-sm font-extrabold text-white"
          >
            <Share2 className="h-4 w-4" />
            Bagikan ke WhatsApp
          </a>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-2xl border-2 border-[#E5E7E2] px-4 py-3 text-xs sm:text-sm font-extrabold text-[#5E7671]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
