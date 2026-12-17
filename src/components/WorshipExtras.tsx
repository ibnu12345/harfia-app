"use client";

import React, { useState } from "react";
import { Compass, RotateCcw, Volume2, Droplets, Sparkles } from "lucide-react";
import { WUDHU_STEPS, SHOLAT_STEPS } from "@/data/islamic-extras";
import { speakArabic, playSoftChime } from "@/lib/audio";

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

function calculateQiblaBearing(lat: number, lng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLambda = toRad(KAABA_LNG - lng);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return Math.round((toDeg(Math.atan2(y, x)) + 360) % 360);
}

export function QiblaCompass() {
  const [bearing, setBearing] = useState<number>(295); // Default arah Indonesia Barat/Jakarta
  const [status, setStatus] = useState<string>(
    "Menampilkan perkiraan arah Kiblat Indonesia (~295° Barat Laut)."
  );

  const detectLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("Perangkat belum mendukung deteksi lokasi otomatis.");
      return;
    }
    setStatus("Sedang mendeteksi lokasi...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const deg = calculateQiblaBearing(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setBearing(deg);
        setStatus(`Lokasi terdeteksi! Arah Kiblat Anda: ${deg}° dari Utara.`);
        playSoftChime("success");
      },
      () => {
        setStatus(
          "Izin lokasi ditolak. Menggunakan perkiraan arah Kiblat Indonesia (~295°)."
        );
      }
    );
  };

  return (
    <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 text-center space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-[#1F3A36]">
          Kompas Arah Kiblat 🕋
        </h2>
        <p className="text-xs text-[#5E7671] mt-1">{status}</p>
      </div>

      {/* Visual Kompas */}
      <div className="relative mx-auto h-52 w-52 rounded-full border-4 border-[#48B8A0]/40 bg-[#FAF9F6] flex items-center justify-center shadow-inner">
        <span className="absolute top-2 text-xs font-extrabold text-[#359681]">U</span>
        <span className="absolute bottom-2 text-xs font-extrabold text-[#8A9794]">S</span>
        <span className="absolute right-3 text-xs font-extrabold text-[#8A9794]">T</span>
        <span className="absolute left-3 text-xs font-extrabold text-[#8A9794]">B</span>

        <div
          className="transition-transform duration-500 flex flex-col items-center"
          style={{ transform: `rotate(${bearing}deg)` }}
        >
          <span className="text-2xl -mb-1">🕋</span>
          <div className="h-20 w-1.5 rounded-full bg-linear-to-b from-[#F5B041] to-[#48B8A0]" />
        </div>
      </div>

      <p className="text-sm font-extrabold text-[#359681]">
        Sudut Kiblat: {bearing}°
      </p>

      <button
        type="button"
        onClick={detectLocation}
        className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
      >
        <Compass className="h-4 w-4" />
        Hitung Sesuai Lokasi Saya
      </button>
    </div>
  );
}

const DZIKIR_LIST = [
  { label: "Subhanallah", arabic: "سُبْحَانَ اللَّهِ", target: 33 },
  { label: "Alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", target: 33 },
  { label: "Allahu Akbar", arabic: "اللَّهُ أَكْبَرُ", target: 33 },
  { label: "Astaghfirullah", arabic: "أَسْتَغْفِرُ اللَّهَ", target: 33 },
];

export function TasbihCounter() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [count, setCount] = useState(0);
  const current = DZIKIR_LIST[selectedIdx];

  const handleTap = () => {
    const next = count + 1;
    setCount(next);
    if (next % current.target === 0) {
      playSoftChime("chest");
    } else {
      playSoftChime("tap");
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 text-center space-y-5">
      <div className="flex flex-wrap justify-center gap-2">
        {DZIKIR_LIST.map((d, idx) => (
          <button
            key={d.label}
            type="button"
            onClick={() => {
              setSelectedIdx(idx);
              setCount(0);
            }}
            className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
              selectedIdx === idx
                ? "bg-[#48B8A0] border-[#359681] text-white"
                : "bg-[#FAF9F6] border-[#E5E7E2] text-[#5E7671]"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div>
        <p lang="ar" className="font-arabic text-4xl font-bold text-[#1F3A36]">
          {current.arabic}
        </p>
        <p className="text-xs font-bold text-[#359681] mt-1">
          Target {current.target}x
        </p>
      </div>

      <button
        type="button"
        onClick={handleTap}
        className="btn-harfia mx-auto flex h-40 w-40 cursor-pointer flex-col items-center justify-center rounded-full border-4 border-[#48B8A0] bg-[#E7F7F3] text-[#1F3A36] shadow-[0_6px_0_#359681] active:translate-y-1"
      >
        <span className="text-4xl font-extrabold text-[#359681]">{count}</span>
        <span className="text-xs font-bold text-[#5E7671] mt-1">Ketuk Dzikir</span>
      </button>

      {count > 0 && count % current.target === 0 && (
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] px-3.5 py-1 text-xs font-extrabold text-[#B9770E]">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B041]" />
          Alhamdulillah, genap {count}x!
        </p>
      )}

      <div>
        <button
          type="button"
          onClick={() => setCount(0)}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7E2] px-4 py-2 text-xs font-extrabold text-[#5E7671]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Hitungan
        </button>
      </div>
    </div>
  );
}

export function WorshipGuide() {
  const [guideTab, setGuideTab] = useState<"wudhu" | "sholat">("wudhu");
  const steps = guideTab === "wudhu" ? WUDHU_STEPS : SHOLAT_STEPS;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setGuideTab("wudhu")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            guideTab === "wudhu"
              ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Droplets className="h-4 w-4" />
          Tata Cara Wudhu
        </button>
        <button
          type="button"
          onClick={() => setGuideTab("sholat")}
          className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
            guideTab === "sholat"
              ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
              : "bg-white border-[#E5E7E2] text-[#5E7671]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Gerakan &amp; Bacaan Sholat
        </button>
      </div>

      <div className="space-y-3">
        {steps.map((s) => (
          <div
            key={s.step}
            className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 sm:p-5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#1F3A36]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#48B8A0] text-xs font-extrabold text-white">
                  {s.step}
                </span>
                {s.title}
              </span>
              {s.arabic && (
                <button
                  type="button"
                  onClick={() => speakArabic(s.arabic!, 0.75, s.title)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] px-2.5 py-1 text-[11px] font-extrabold text-[#2B8270]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Suara
                </button>
              )}
            </div>

            {s.arabic && (
              <p lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-[#1F3A36] text-right">
                {s.arabic}
              </p>
            )}
            {s.latin && (
              <p className="text-xs font-bold text-[#359681]">{s.latin}</p>
            )}
            <p className="text-xs sm:text-sm text-[#5E7671] leading-relaxed">
              {s.meaning}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
