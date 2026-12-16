"use client";

import React, { useState } from "react";
import { LogIn, UserPlus, Sparkles, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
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
      <div className="flex flex-col items-center text-center mb-6">
        <BaMascot
          mood={infoMsg ? "happy" : "idle"}
          size={112}
          speechBubble={
            mode === "login"
              ? "Masuk agar progres ngajimu tersimpan aman!"
              : "Yuk buat akun gratis, cuma 1 menit!"
          }
        />
        <h1 className="mt-2 text-2xl font-extrabold text-[#1F3A36]">
          {mode === "login" ? "Masuk ke Harfia" : "Daftar Akun Harfia"}
        </h1>
        <p className="mt-1 text-sm text-[#5E7671]">
          Simpan XP, Streak, Kostum &apos;Ba&apos;, dan Lencana di semua perangkat.
        </p>
      </div>

      {/* Tombol Langsung Belajar (Guest Mode) */}
      {onContinueGuest && (
        <button
          type="button"
          onClick={onContinueGuest}
          className="btn-harfia cursor-pointer w-full mb-5 flex items-center justify-center gap-2 rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] px-4 py-3.5 text-sm font-extrabold text-[#B9770E] shadow-[0_4px_0_#D48E1D]"
        >
          <Sparkles className="h-4 w-4 text-[#F5B041]" />
          Langsung Belajar Tanpa Daftar (Mode Tamu)
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      {/* Tab Masuk / Daftar */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF9F6] p-1.5 border border-[#E5E7E2] mb-5">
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
          Masuk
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
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="displayName" className="block text-xs font-bold text-[#1F3A36] mb-1.5">
              Nama Panggilan
            </label>
            <input
              id="displayName"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Contoh: Aisyah atau Budi"
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-3 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-xs font-bold text-[#1F3A36] mb-1.5">
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-3 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-bold text-[#1F3A36] mb-1.5">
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
            className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-4 py-3 text-sm font-semibold text-[#1F3A36] outline-none focus:border-[#48B8A0] focus:bg-white"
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
          className="btn-harfia cursor-pointer w-full rounded-2xl bg-[#48B8A0] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681] disabled:opacity-60"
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
