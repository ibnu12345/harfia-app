"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "harfia_install_dismissed_v1";

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInitialModal, setShowInitialModal] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    const dismissed =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(DISMISS_KEY) === "true";

    const isStandalone =
      typeof window !== "undefined" &&
      window.matchMedia("(display-mode: standalone)").matches;

    if (!dismissed && !isStandalone) {
      const timer = setTimeout(() => setShowInitialModal(true), 900);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setShowInitialModal(false);
      }
      setDeferredPrompt(null);
    } else {
      setShowInitialModal(false);
      setShowManualGuide(true);
    }
  };

  const dismissInitialModal = () => {
    setShowInitialModal(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(DISMISS_KEY, "true");
    }
  };

  return {
    showInitialModal,
    showManualGuide,
    setShowManualGuide,
    triggerInstall,
    dismissInitialModal,
  };
}

interface InstallAppModalsProps {
  showInitialModal: boolean;
  showManualGuide: boolean;
  onInstall: () => void;
  onDismissInitial: () => void;
  onCloseManual: () => void;
}

export function InstallAppModals({
  showInitialModal,
  showManualGuide,
  onInstall,
  onDismissInitial,
  onCloseManual,
}: InstallAppModalsProps) {
  return (
    <>
      {/* Pop-Up Awal Web: Pilihan Ya / Mungkin Nanti */}
      {showInitialModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-sm rounded-3xl border-2 border-[#48B8A0]/40 bg-white p-6 text-center shadow-2xl space-y-4">
            <button
              type="button"
              onClick={onDismissInitial}
              aria-label="Tutup"
              className="absolute right-4 top-4 cursor-pointer rounded-xl p-1 text-[#5E7671] hover:bg-[#FAF9F6]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto relative h-20 w-20 overflow-hidden rounded-3xl border-2 border-[#48B8A0]/40 shadow-md">
              <Image
                src="/icons/icon-192x192.png"
                alt="Ikon Aplikasi Harfia"
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F7F3] px-3 py-1 text-[11px] font-extrabold text-[#2B8270]">
                <Smartphone className="h-3.5 w-3.5" />
                Aplikasi Mobile Harfia (Gratis)
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#1F3A36]">
                Unduh &amp; Pasang Aplikasi Harfia?
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5E7671] leading-relaxed">
                Pasang Harfia ke layar utama HP/Laptop agar lebih cepat dibuka, tampil layar penuh seperti aplikasi, dan siap pengingat Adzan!
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={onInstall}
                className="btn-harfia w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
              >
                <Download className="h-4 w-4" />
                Ya, Unduh &amp; Pasang Sekarang
              </button>

              <button
                type="button"
                onClick={onDismissInitial}
                className="w-full cursor-pointer rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] py-3 text-xs font-extrabold text-[#5E7671] hover:border-[#48B8A0]"
              >
                Mungkin Nanti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Panduan Manual jika browser memblokir prompt otomatis (misal iPhone Safari) */}
      {showManualGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-sm rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 space-y-4 shadow-2xl">
            <button
              type="button"
              onClick={onCloseManual}
              aria-label="Tutup"
              className="absolute right-4 top-4 cursor-pointer rounded-xl p-1 text-[#5E7671]"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-extrabold text-[#1F3A36]">
              Cara Pasang Aplikasi Harfia di HP / Laptop
            </h3>

            <div className="space-y-2.5 text-xs text-[#5E7671] leading-relaxed">
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3">
                <p className="font-extrabold text-[#1F3A36]">📱 HP Android (Chrome):</p>
                <p>Ketuk ikon titik tiga (<strong>⋮</strong>) di pojok kanan atas → pilih <strong>&ldquo;Tambahkan ke Layar utama&rdquo; / &ldquo;Instal aplikasi&rdquo;</strong>.</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3">
                <p className="font-extrabold text-[#1F3A36]">🍎 iPhone / iPad (Safari):</p>
                <p>Ketuk ikon <strong>Bagikan / Share</strong> (kotak panah ke atas) → pilih <strong>&ldquo;Tambah ke Layar Utama&rdquo;</strong>.</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] p-3">
                <p className="font-extrabold text-[#1F3A36]">💻 Laptop (Chrome / Edge):</p>
                <p>Klik ikon <strong>Install (komputer + panah)</strong> di ujung kanan kolom alamat website.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseManual}
              className="btn-harfia w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
            >
              Mengerti!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
