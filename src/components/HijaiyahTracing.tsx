"use client";

import React, { useRef, useState, useEffect } from "react";
import { Eraser, Sparkles, ArrowLeft, Volume2 } from "lucide-react";
import { speakArabic, playSoftChime } from "@/lib/audio";

interface HijaiyahTracingProps {
  letter: string;
  latin: string;
  onCompleteStroke?: () => void;
}

/**
 * Kanvas menulis huruf hijaiyah dengan jari (HP) atau mouse (Laptop).
 * Dilengkapi panduan huruf putus-putus, panah arah kanan-ke-kiri, dan efek jejak cahaya toska/emas.
 */
export function HijaiyahTracing({ letter, latin, onCompleteStroke }: HijaiyahTracingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
  };

  useEffect(() => {
    clearCanvas();
  }, [letter]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPoint(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#48B8A0";
    ctx.shadowColor = "#F5B041";
    ctx.shadowBlur = 12;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setStrokeCount((prev) => {
      const next = prev + 1;
      if (next === 1) {
        playSoftChime("success");
        onCompleteStroke?.();
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Panduan Arah Kanan ke Kiri */}
      <div className="flex items-center justify-between rounded-2xl bg-[#FEF5E4] border border-[#F5B041]/40 px-4 py-2.5 text-xs font-bold text-[#9A640A]">
        <span className="inline-flex items-center gap-1.5">
          <ArrowLeft className="h-4 w-4 text-[#F5B041]" />
          Tulis mengikuti arah Arab: dari <strong>KANAN ke KIRI</strong>
        </span>
        <button
          type="button"
          onClick={() => speakArabic(letter, 0.75)}
          className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[#359681] border border-[#48B8A0]/30"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Dengar
        </button>
      </div>

      {/* Area Kanvas */}
      <div className="relative mx-auto w-full max-w-[320px] aspect-square rounded-3xl border-2 border-dashed border-[#48B8A0]/60 bg-[#FAF9F6] overflow-hidden select-none shadow-inner">
        {/* Garis bantu tipis */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-1/2 border-t border-dashed border-[#CBD2CE] pointer-events-none"
        />

        {/* Huruf Panduan di belakang kanvas */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span
            lang="ar"
            className="font-arabic text-[155px] leading-none text-[#48B8A0]/20 select-none"
          >
            {letter}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 h-full w-full touch-none cursor-crosshair"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={clearCanvas}
          className="btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-4 py-2.5 text-xs font-extrabold text-[#5E7671] shadow-[0_3px_0_#E5E7E2]"
        >
          <Eraser className="h-4 w-4" />
          Hapus &amp; Ulangi
        </button>

        {strokeCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F7F3] px-3.5 py-1.5 text-xs font-extrabold text-[#2B8270]">
            <Sparkles className="h-4 w-4 text-[#F5B041]" />
            Bagus! Terus tebalkan huruf {latin}
          </span>
        ) : (
          <span className="text-xs font-semibold text-[#5E7671]">
            Sentuh &amp; tebalkan huruf di atas
          </span>
        )}
      </div>
    </div>
  );
}
