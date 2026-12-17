"use client";

import React, { useState } from "react";
import {
  LogIn,
  UserPlus,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { BaMascot } from "@/components/BaMascot";

interface AuthPanelProps {
  onSuccess?: () => void;
  onContinueGuest?: () => void;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi belum cocok. Silakan periksa kembali ya.";
  }
  if (lower.includes("already registered")) {
    return "Email ini sudah terdaftar. Silakan pindah ke tab Masuk.";
  }
  if (lower.includes("password should be at least")) {
    return "Kata sandi minimal 6 huruf atau angka agar aman.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Cek kotak masuk/spam email Anda, atau coba Mode Tamu dulu.";
  }
  if (lower.includes("provider is not enabled")) {
    return "Login Google belum diaktifkan di pengaturan Supabase proyek ini. Sementara silakan daftar/masuk pakai Email di bawah ya!";
  }
  return message;
}

export function AuthPanel({ onSuccess, onContinueGuest }: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMsg("Koneksi database belum siap.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) {
        setErrorMsg(translateAuthError(error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMsg("Koneksi database belum siap.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              display_name: displayName.trim() || email.split("@")[0],
            },
          },
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
        } else if (data.session) {
          setInfoMsg("Alhamdulillah! Akun berhasil dibuat dan langsung masuk.");
          onSuccess?.();
        } else {
          setInfoMsg(
            "Akun berhasil dibuat! Silakan cek kotak masuk email Anda untuk klik link konfirmasi, lalu masuk."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
        } else {
          setInfoMsg("Selamat datang kembali di Harfia!");
          onSuccess?.();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(31,58,54,0.06)]">
      <div className="flex flex-col items-center text-center mb-5">
        <BaMascot
          mood={infoMsg ? "happy" : "idle"}
          size={110}
          speechBubble={
            mode === "login"
              ? "Masuk pakai Google atau Email agar progresmu tersimpan!"
              : "Yuk buat akun gratis, cuma 1 menit!"
          }
        />
        <h1 className="mt-2 text-2xl font-extrabold text-[#1F3A36]">
          {mode === "login" ? "Masuk ke Harfia" : "Daftar Akun Harfia"}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5E7671]">
          Simpan XP, Streak, Kostum &apos;Ba&apos;, dan Lencana secara permanen di semua perangkat.
        </p>
      </div>

      {/* Info Penting: Mode Tamu Tidak Tersimpan Permanen */}
      <div className="mb-4 rounded-2xl border border-[#F5B041]/60 bg-[#FEF5E4] p-3 flex items-start gap-2.5 text-left">
        <AlertTriangle className="h-4 w-4 text-[#D48E1D] shrink-0 mt-0.5" />
        <p className="text-[11px] font-bold text-[#9A640A] leading-snug">
          <strong>Info Penting:</strong> Jika tidak login (memakai Mode Tamu), progres tidak akan tersimpan permanen jika berpindah HP/laptop atau menghapus data browser.
        </p>
      </div>

      {/* Tombol Masuk dengan Google */}
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="btn-harfia cursor-pointer w-full mb-3 flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#E5E7E2] bg-white px-4 py-3 text-sm font-extrabold text-[#1F3A36] shadow-[0_3px_0_#E5E7E2] hover:border-[#48B8A0]"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Masuk dengan Google
      </button>

      {/* Tombol Coba Mode Tamu */}
      {onContinueGuest && (
        <button
          type="button"
          onClick={onContinueGuest}
          className="btn-harfia cursor-pointer w-full mb-5 flex items-center justify-center gap-2 rounded-2xl border-2 border-[#F5B041]/50 bg-[#FAF9F6] px-4 py-2.5 text-xs font-extrabold text-[#B9770E]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#F5B041]" />
          Coba Mode Tamu (Tidak Tersimpan Permanen)
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Tab Masuk / Daftar Email */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF9F6] p-1.5 border border-[#E5E7E2] mb-4">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`cursor-pointer rounded-xl py-2.5 text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
            mode === "login"
              ? "bg-white text-[#359681] shadow-sm border border-[#48B8A0]/30"
              : "text-[#5E7671]"
          }`}
        >
          <LogIn className="h-4 w-4" />
          Masuk Email
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`cursor-pointer rounded-xl py-2.5 text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
            mode === "register"
              ? "bg-white text-[#359681] shadow-sm border border-[#48B8A0]/30"
              : "text-[#5E7671]"
          }`}
        >
          <UserPlus className="h-4 w-4" />
          Daftar Baru
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "register" && (
          <div>
            <label htmlFor="displayName" className="block text-xs font-bold text-[#1F3A36] mb-1">
              Nama Panggilan
            </label>
            <input
              id="displayName"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Contoh: Aisyah atau Budi"
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-xs font-bold text-[#1F3A36] mb-1">
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-bold text-[#1F3A36] mb-1">
            Kata Sandi (minimal 6 karakter)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
          />
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#EF6F6C]/40 bg-[#FDEDEC] p-3 text-xs font-bold text-[#B83B3B]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#48B8A0]/40 bg-[#E7F7F3] p-3 text-xs font-bold text-[#2B8270]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-harfia cursor-pointer w-full rounded-2xl bg-[#48B8A0] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#359681] disabled:opacity-60"
        >
          {loading
            ? "Sebentar ya..."
            : mode === "login"
              ? "Masuk Sekarang"
              : "Buat Akun Gratis"}
        </button>
      </form>
    </div>
  );
}
