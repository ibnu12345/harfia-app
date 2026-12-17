"use client";

import React from "react";
import { Award, Download, X, Share2 } from "lucide-react";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

export interface CertificateData {
  recipientName: string;
  achievementTitle: string;
  dateText: string;
}

interface CertificateModalProps {
  data: CertificateData | null;
  accessories: BaAccessories;
  onClose: () => void;
}

/**
 * Sertifikat Kelulusan Digital Harfia (bisa diunduh menjadi gambar PNG).
 */
export function CertificateModal({
  data,
  accessories,
  onClose,
}: CertificateModalProps) {
  if (!data) return null;

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Latar krem hangat
    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(0, 0, 1200, 800);

    // Bingkai luar toska & emas
    ctx.strokeStyle = "#48B8A0";
    ctx.lineWidth = 24;
    ctx.strokeRect(28, 28, 1144, 744);

    ctx.strokeStyle = "#F5B041";
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 56, 1088, 688);

    // Teks
    ctx.textAlign = "center";
    ctx.fillStyle = "#359681";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("SERTIFIKAT PENGHARGAAN HARFIA", 600, 160);

    ctx.fillStyle = "#5E7671";
    ctx.font = "26px sans-serif";
    ctx.fillText("Diberikan dengan bangga kepada:", 600, 240);

    ctx.fillStyle = "#1F3A36";
    ctx.font = "bold 60px sans-serif";
    ctx.fillText(data.recipientName, 600, 330);

    ctx.fillStyle = "#5E7671";
    ctx.font = "26px sans-serif";
    ctx.fillText("Atas keberhasilannya menuntaskan:", 600, 420);

    ctx.fillStyle = "#D48E1D";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(data.achievementTitle, 600, 490);

    ctx.fillStyle = "#5E7671";
    ctx.font = "22px sans-serif";
    ctx.fillText(`Tanggal: ${data.dateText} • Aplikasi Mengaji Harfia`, 600, 650);

    const link = document.createElement("a");
    link.download = `Sertifikat-Harfia-${data.recipientName.replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg rounded-3xl border-4 border-[#F5B041] bg-[#FAF9F6] p-6 sm:p-8 text-center shadow-2xl space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 cursor-pointer rounded-xl p-1.5 text-[#5E7671] hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] border border-[#F5B041]/50 px-3.5 py-1 text-xs font-extrabold text-[#B9770E]">
          <Award className="h-4 w-4 text-[#F5B041]" />
          Sertifikat Kelulusan Harfia
        </div>

        <div className="flex justify-center">
          <BaMascot mood="celebrate" accessories={accessories} size={115} />
        </div>

        <div className="rounded-2xl border-2 border-[#48B8A0]/40 bg-white p-5 space-y-1.5">
          <p className="text-xs text-[#5E7671]">Diberikan kepada:</p>
          <h2 className="text-2xl font-extrabold text-[#1F3A36]">
            {data.recipientName}
          </h2>
          <p className="text-xs text-[#5E7671] pt-1">Telah berhasil menuntaskan:</p>
          <p className="text-base font-extrabold text-[#D48E1D]">
            {data.achievementTitle}
          </p>
          <p className="text-[11px] text-[#8A9794] pt-2">{data.dateText}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="btn-harfia flex-1 cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
          >
            <Download className="h-4 w-4" />
            Simpan Gambar
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Alhamdulillah! ${data.recipientName} baru saja menyelesaikan "${data.achievementTitle}" di aplikasi mengaji Harfia! Yuk belajar bersama di https://harfia-app.vercel.app`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-harfia inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3.5 text-sm font-extrabold text-white"
          >
            <Share2 className="h-4 w-4" />
            WhatsApp
          </a>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-white px-5 py-3.5 text-sm font-extrabold text-[#5E7671]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
