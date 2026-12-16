"use client";

import React from "react";
import { X, BookOpen, Volume2, PenTool, Sparkles, Award } from "lucide-react";

interface MetodeModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    num: "1",
    title: "Kenali Bunyi & Makhraj",
    desc: "Dengarkan dulu cara keluar huruf yang benar dari tenggorokan, lidah, atau bibir, lengkap dengan tips membedakan huruf yang mirip.",
    icon: Volume2,
  },
  {
    num: "2",
    title: "Kenali Bentuk & Menulis",
    desc: "Latihan visual huruf tunggal maupun bersambung (awal, tengah, akhir) sambil menebalkan huruf dengan jari.",
    icon: PenTool,
  },
  {
    num: "3",
    title: "Latih Kelancaran Harakat",
    desc: "Membaca Fathah, Kasrah, Dhammah, Tanwin, Sukun, dan Tasydid secara cepat dan berirama tanpa mengeja panjang.",
    icon: Sparkles,
  },
  {
    num: "4",
    title: "Pahami Tajwid Warna",
    desc: "Setiap hukum tajwid (Mad, Ghunnah, Qalqalah, Ikhfa, Idgham) diberi penanda warna lembut yang bisa diklik untuk melihat cara bacanya.",
    icon: BookOpen,
  },
  {
    num: "5",
    title: "Praktik Ayat & Mode Tahfidz",
    desc: "Langsung membaca ayat Al-Qur'an Juz Amma dan menyusun hafalan kata demi kata hingga tuntas 1 surat penuh.",
    icon: Award,
  },
];

export function MetodeModal({ open, onClose }: MetodeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="metode-title"
    >
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-block rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270]">
              Kurikulum Bertahap &amp; Aktif
            </span>
            <h2 id="metode-title" className="mt-1.5 text-xl font-extrabold text-[#1F3A36]">
              Metode Belajar Harfia
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="cursor-pointer rounded-xl p-2 text-[#5E7671] hover:bg-[#FAF9F6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-[#5E7671] leading-relaxed mb-5">
          Harfia menggabungkan metode mengaji klasik yang rapi dengan latihan singkat ala Duolingo agar siapa saja bisa lancar membaca Al-Qur&apos;an dari nol tanpa bosan:
        </p>

        <div className="space-y-3">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="flex items-start gap-3.5 rounded-2xl border border-[#E5E7E2] bg-[#FAF9F6] p-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#48B8A0] text-white font-extrabold text-sm">
                  {s.num}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1F3A36] flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-[#359681]" />
                    {s.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5E7671] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-harfia mt-6 w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
        >
          Siap Belajar!
        </button>
      </div>
    </div>
  );
}
