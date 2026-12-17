"use client";

import React from "react";
import Image from "next/image";
import {
  BookOpen,
  BookMarked,
  Gamepad2,
  Shirt,
  User,
  Flame,
  Heart,
  Gem,
  Target,
  Volume2,
  VolumeX,
  Clock,
  Download,
  Users,
  LayoutGrid,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { isSoundMuted, setSoundMuted, playSoftChime } from "@/lib/audio";

export type NavTab = "belajar" | "tahfidz" | "latihan" | "sholat" | "game" | "teman" | "kostum" | "profil";

interface AdaptiveShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  xp?: number;
  streak?: number;
  hearts?: number;
  gems?: number;
  league?: string;
  displayName?: string;
  isGuest?: boolean;
  onOpenAuth?: () => void;
  onDownloadApp?: () => void;
  rightPanel?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "belajar", label: "Belajar", icon: BookOpen },
  { id: "tahfidz", label: "Tahfidz", icon: BookMarked },
  { id: "latihan", label: "Latihan", icon: Target },
  { id: "sholat", label: "Sholat", icon: Clock },
  { id: "game", label: "Game", icon: Gamepad2 },
  { id: "teman", label: "Teman", icon: Users },
  { id: "kostum", label: "Kostum", icon: Shirt },
  { id: "profil", label: "Profil", icon: User },
];

/**
 * Tata letak adaptif ala Duolingo:
 * - Mobile (< md): Layar vertikal penuh + Top Bar ringkas + Bottom Navigation Bar ramah jempol.
 * - Tablet & Desktop (>= md / lg): Left Sidebar Navigation + Area Belajar di tengah + Panel Progres/Streak/Liga di kanan.
 */
const MOBILE_PRIMARY_TABS: NavTab[] = ["belajar", "tahfidz", "latihan", "sholat"];
const MOBILE_MORE_TABS: NavTab[] = ["game", "teman", "kostum", "profil"];

export function AdaptiveShell({
  activeTab,
  onSelectTab,
  xp = 20,
  streak = 1,
  hearts = 5,
  gems = 50,
  league = "Liga Awan",
  displayName = "Tamu Harfia",
  isGuest = true,
  onOpenAuth,
  onDownloadApp,
  rightPanel,
  children,
}: AdaptiveShellProps) {
  const [muted, setMuted] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<"cream" | "sepia" | "night">("cream");

  React.useEffect(() => {
    setMuted(isSoundMuted());
    if (typeof window !== "undefined") {
      const savedTheme = window.localStorage.getItem("harfia_theme_v1") as
        | "cream"
        | "sepia"
        | "night"
        | null;
      if (savedTheme) {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
    }
  }, []);

  const cycleTheme = () => {
    const next = theme === "cream" ? "sepia" : theme === "sepia" ? "night" : "cream";
    setTheme(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("harfia_theme_v1", next);
      document.documentElement.setAttribute("data-theme", next);
    }
  };

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playSoftChime("tap");
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#FAF9F6] text-[#1F3A36] flex flex-col md:flex-row">
      {/* LEFT SIDEBAR NAVIGATION (Tablet & Desktop, Portrait & Landscape) */}
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col border-r-2 border-[#E5E7E2] bg-white px-3 lg:px-4 py-5 sticky top-0 h-[100dvh] overflow-y-auto justify-between">
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2 mb-8 justify-center lg:justify-start">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-[#48B8A0]/40 shadow-sm">
              <Image
                src="/icons/icon-192x192.png"
                alt="Logo Harfia"
                fill
                className="object-cover"
                sizes="44px"
              />
            </div>
            <div className="hidden lg:block">
              <span className="text-2xl font-extrabold tracking-tight text-[#359681]">
                Harfia
              </span>
              <p className="text-[11px] font-semibold text-[#5E7671] -mt-0.5">
                Belajar Mengaji Seru
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-2" aria-label="Menu Utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const [muted, setMuted] = React.useState(false);

  React.useEffect(() => {
    setMuted(isSoundMuted());
  }, []);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playSoftChime("tap");
  };

  return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3.5 rounded-2xl px-3.5 py-3.5 font-bold text-sm transition-all cursor-pointer justify-center lg:justify-start ${
                    isActive
                      ? "bg-[#E7F7F3] text-[#2B8270] border-2 border-[#48B8A0]/50 shadow-sm"
                      : "text-[#5E7671] hover:bg-[#FAF9F6] border-2 border-transparent"
                  }`}
                >
                  <Icon className={`h-6 w-6 shrink-0 ${isActive ? "text-[#48B8A0]" : ""}`} />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Status Akun / Mode Tamu */}
        <div className="hidden lg:block rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#1F3A36] truncate">
              {displayName}
            </p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                isGuest
                  ? "bg-[#FEF5E4] text-[#B9770E]"
                  : "bg-[#E7F7F3] text-[#2B8270]"
              }`}
            >
              {isGuest ? "Tamu" : "Tersimpan"}
            </span>
          </div>
          <p className="text-[11px] text-[#5E7671] mt-1 leading-snug">
            {isGuest
              ? "Mode Tamu: progres tidak tersimpan permanen. Login agar aman!"
              : "Progres Anda otomatis tersimpan aman."}
          </p>
          {isGuest && onOpenAuth && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-2.5 w-full cursor-pointer rounded-xl bg-[#48B8A0] py-2 text-xs font-extrabold text-white hover:bg-[#359681] transition-colors"
            >
              Masuk / Google
            </button>
          )}
          {onDownloadApp && (
            <button
              type="button"
              onClick={onDownloadApp}
              className="mt-2 w-full cursor-pointer flex items-center justify-center gap-1.5 rounded-xl bg-[#FEF5E4] border border-[#F5B041]/50 py-1.5 text-[11px] font-extrabold text-[#B9770E]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Aplikasi / APK
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            className="mt-2 w-full cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7E2] bg-white py-1.5 text-[11px] font-bold text-[#5E7671] hover:border-[#48B8A0]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#48B8A0]" />}
            {muted ? "Suara Efek: Mati" : "Suara Efek: Nyala"}
          </button>
          <button
            type="button"
            onClick={cycleTheme}
            className="mt-1.5 w-full cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7E2] bg-white py-1.5 text-[11px] font-bold text-[#5E7671] hover:border-[#48B8A0]"
          >
            {theme === "night" ? <Moon className="h-3.5 w-3.5 text-[#F5B041]" /> : <Sun className="h-3.5 w-3.5 text-[#F5B041]" />}
            Tema: {theme === "cream" ? "Krem" : theme === "sepia" ? "Sepia" : "Malam"}
          </button>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b-2 border-[#E5E7E2] bg-white/95 backdrop-blur px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="relative h-8 w-8 overflow-hidden rounded-xl border border-[#48B8A0]/40">
            <Image
              src="/icons/icon-192x192.png"
              alt="Logo Harfia"
              fill
              className="object-cover"
              sizes="32px"
            />
          </div>
          <span className="text-lg font-extrabold text-[#359681]">Harfia</span>
        </div>

        <div className="flex items-center gap-2 text-xs font-extrabold">
          {onDownloadApp && (
            <button
              type="button"
              onClick={onDownloadApp}
              aria-label="Download Aplikasi Harfia"
              className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#E7F7F3] border border-[#48B8A0]/40 px-2 py-1 text-[10px] font-extrabold text-[#2B8270]"
            >
              <Download className="h-3 w-3" />
              APK
            </button>
          )}
          <button
            type="button"
            onClick={cycleTheme}
            aria-label="Ganti tema baca"
            className="cursor-pointer rounded-xl border border-[#E5E7E2] bg-[#FAF9F6] p-1.5 text-[#5E7671]"
          >
            {theme === "night" ? <Moon className="h-3.5 w-3.5 text-[#F5B041]" /> : <Sun className="h-3.5 w-3.5 text-[#F5B041]" />}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Nyalakan suara efek" : "Matikan suara efek"}
            className="cursor-pointer rounded-xl border border-[#E5E7E2] bg-[#FAF9F6] p-1.5 text-[#5E7671]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#48B8A0]" />}
          </button>
          <span className="flex items-center gap-1 text-[#D48E1D]" title="Jejak Mengaji (Streak)">
            <Flame className="h-4 w-4 fill-[#F5B041] text-[#F5B041]" />
            {streak}
          </span>
          <span className="flex items-center gap-1 text-[#2E86AB]" title="Permata">
            <Gem className="h-4 w-4 fill-[#48B8A0] text-[#359681]" />
            {gems}
          </span>
          <span className="flex items-center gap-1 text-[#D94E4E]" title="Nyawa">
            <Heart className="h-4 w-4 fill-[#EF6F6C] text-[#D94E4E]" />
            {hearts}
          </span>
        </div>
      </header>

      {/* MAIN CONTENT + RIGHT PANEL */}
      <div className="flex-1 flex justify-center pb-24 md:pb-10">
        <div className="w-full max-w-[1060px] flex gap-6 px-4 sm:px-6 pt-5 md:pt-7">
          {/* CENTER LEARNING AREA */}
          <main className="flex-1 min-w-0 max-w-2xl mx-auto w-full">
            {children}
          </main>

          {/* RIGHT STATUS & PROGRESS PANEL (Desktop lg+) */}
          <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-5 sticky top-7 self-start">
            {rightPanel}
          </aside>
        </div>
      </div>

      {/* MOBILE "LAINNYA" SHEET (Game, Teman, Kostum, Profil) */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t-2 border-[#E5E7E2] bg-white p-5 pb-8 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1F3A36]">
                Menu Lainnya
              </h3>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Tutup menu"
                className="cursor-pointer rounded-xl p-1.5 text-[#5E7671] hover:bg-[#FAF9F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {NAV_ITEMS.filter((i) => MOBILE_MORE_TABS.includes(i.id)).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMoreOpen(false);
                    }}
                    className={`btn-harfia cursor-pointer flex items-center gap-3 rounded-2xl border-2 p-4 text-left ${
                      isActive
                        ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                        : "bg-[#FAF9F6] border-[#E5E7E2] text-[#1F3A36]"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7E2]">
                      <Icon className="h-5 w-5 text-[#48B8A0]" />
                    </div>
                    <span className="text-sm font-extrabold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR (5 Tombol Lega & Nyaman) */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t-2 border-[#E5E7E2] bg-white/95 backdrop-blur px-2 py-1.5 flex items-center justify-around"
      >
        {NAV_ITEMS.filter((i) => MOBILE_PRIMARY_TABS.includes(i.id)).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !moreOpen;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setMoreOpen(false);
              }}
              className={`flex flex-col items-center justify-center flex-1 max-w-[76px] min-h-[52px] rounded-2xl px-1.5 py-1.5 text-[11px] font-extrabold transition-colors ${
                isActive ? "text-[#359681] bg-[#E7F7F3]" : "text-[#5E7671]"
              }`}
            >
              <Icon className={`h-6 w-6 mb-0.5 ${isActive ? "text-[#48B8A0]" : ""}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className={`flex flex-col items-center justify-center flex-1 max-w-[76px] min-h-[52px] rounded-2xl px-1.5 py-1.5 text-[11px] font-extrabold transition-colors ${
            moreOpen || MOBILE_MORE_TABS.includes(activeTab)
              ? "text-[#359681] bg-[#E7F7F3]"
              : "text-[#5E7671]"
          }`}
        >
          <LayoutGrid
            className={`h-6 w-6 mb-0.5 ${
              moreOpen || MOBILE_MORE_TABS.includes(activeTab) ? "text-[#48B8A0]" : ""
            }`}
          />
          <span>Lainnya</span>
        </button>
      </nav>
    </div>
  );
}
