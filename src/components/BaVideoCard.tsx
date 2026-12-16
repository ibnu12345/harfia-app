"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface BaVideoCardProps {
  greetingTitle?: string;
  greetingSubtitle?: string;
}

/**
 * Kartu sapaan beranda yang memutar video resmi Maskot 'Ba' tersenyum dan melambai
 * (assets/harfia-mascot-waving.mp4) di dalam bingkai estetik yang ringan.
 */
export function BaVideoCard({
  greetingTitle = "Assalamu'alaikum! Aku Ba 👋",
  greetingSubtitle = "Yuk, kita belajar mengenal huruf Al-Qur'an pelan-pelan bersama!",
}: BaVideoCardProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 rounded-3xl border-2 border-[#48B8A0]/25 bg-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(72,184,160,0.08)]">
      <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-full border-4 border-[#48B8A0]/40 bg-[#E7F7F3] shadow-inner">
        <video
          src="/media/harfia-mascot-waving.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label="Video animasi Maskot Ba melambai"
          className="h-full w-full object-cover scale-105"
        />
      </div>

      <div className="flex-1 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] px-3 py-1 text-xs font-bold text-[#B9770E] mb-2">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B041]" />
          Sahabat Mengaji Harfia
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-[#1F3A36] leading-snug">
          {greetingTitle}
        </h2>
        <p className="mt-1 text-sm text-[#5E7671] leading-relaxed">
          {greetingSubtitle}
        </p>
      </div>
    </div>
  );
}
