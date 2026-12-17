"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2, Sparkles, ArrowRight } from "lucide-react";
import { SPEAK_PROMPTS } from "@/data/practice";
import { speakArabic, playSoftChime } from "@/lib/audio";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

interface VoiceWavePracticeProps {
  accessories: BaAccessories;
  onSuccessSpeak: (xpBonus: number) => void;
}

const BAR_COLORS = [
  "#48B8A0",
  "#F5B041",
  "#5EC9B3",
  "#F7C36A",
  "#359681",
  "#48B8A0",
  "#F5B041",
  "#5EC9B3",
  "#F7C36A",
  "#359681",
  "#48B8A0",
  "#F5B041",
];

/**
 * Mode "Ayo Ucapkan!" menggunakan Web Microphone API gratis di browser.
 * Menampilkan gelombang suara warna-warni yang bergerak sesuai suara anak.
 */
export function VoiceWavePractice({
  accessories,
  onSuccessSpeak,
}: VoiceWavePracticeProps) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [bars, setBars] = useState<number[]>(Array(12).fill(14));
  const [status, setStatus] = useState<"idle" | "listening" | "praised" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>("");

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const peakRef = useRef<number>(0);
  const recogRef = useRef<{ stop: () => void } | null>(null);

  const prompt = SPEAK_PROMPTS[promptIdx];

  const stopMic = (awardIfHeard: boolean) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    try {
      recogRef.current?.stop();
    } catch {
      // Abaikan
    }
    recogRef.current = null;
    setListening(false);
    setBars(Array(12).fill(14));

    if (awardIfHeard) {
      playSoftChime("success");
      setStatus("praised");
      onSuccessSpeak(10);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const startMic = async () => {
    setErrorMsg(null);
    setTranscript("");
    peakRef.current = 0;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setErrorMsg("Browser ini belum mendukung mikrofon. Coba buka di Chrome atau Safari.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setListening(true);
      setStatus("listening");

      // Deteksi ucapan Arab otomatis (jika browser mendukung Web Speech Recognition)
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown })
          .webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const recog = new SpeechRec() as {
            lang: string;
            interimResults: boolean;
            continuous: boolean;
            onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
            onerror: () => void;
            start: () => void;
            stop: () => void;
          };
          recog.lang = "ar-SA";
          recog.interimResults = true;
          recog.continuous = true;
          recog.onresult = (ev) => {
            const parts: string[] = [];
            for (let i = 0; i < ev.results.length; i++) {
              parts.push(ev.results[i][0]?.transcript ?? "");
            }
            setTranscript(parts.join(" ").trim());
          };
          recog.onerror = () => {};
          recog.start();
          recogRef.current = recog;
        } catch {
          // Abaikan jika SpeechRecognition tidak tersedia
        }
      }

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        const nextBars = Array.from({ length: 12 }, (_, idx) => {
          const val = data[idx % data.length] ?? 0;
          sum += val;
          return Math.max(12, Math.min(72, Math.round((val / 255) * 76) + 12));
        });
        const avg = sum / 12;
        if (avg > peakRef.current) peakRef.current = avg;
        setBars(nextBars);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setStatus("error");
      setErrorMsg(
        "Izin mikrofon belum aktif. Klik ikon gembok di samping alamat web lalu izinkan Mikrofon ya!"
      );
    }
  };

  const nextPrompt = () => {
    setStatus("idle");
    setPromptIdx((i) => (i + 1) % SPEAK_PROMPTS.length);
  };

  return (
    <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col items-center text-center">
        <BaMascot
          mood={status === "praised" ? "happy" : "idle"}
          accessories={accessories}
          size={125}
          speechBubble={
            status === "praised"
              ? "MasyaAllah, suaramu lantang dan bagus sekali! +10 XP 🌟"
              : status === "listening"
                ? "Aku mendengarkan... Ayo ucapkan sekarang! 🎤"
                : "Tekan tombol mikrofon, lalu tirukan bacaan di bawah ya!"
          }
        />
      </div>

      {/* Kartu Bacaan */}
      <div className="rounded-3xl border-2 border-[#48B8A0]/30 bg-[#FAF9F6] p-5 text-center space-y-2">
        <span lang="ar" className="font-arabic text-4xl sm:text-5xl font-bold text-[#1F3A36] block">
          {prompt.arabic}
        </span>
        <p className="text-base font-extrabold text-[#359681]">{prompt.latin}</p>
        <p className="text-xs text-[#5E7671]">{prompt.tip}</p>

        <button
          type="button"
          onClick={() => speakArabic(prompt.arabic, 0.75)}
          className="cursor-pointer mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#48B8A0]/40 px-3.5 py-1.5 text-xs font-extrabold text-[#2B8270]"
        >
          <Volume2 className="h-4 w-4" />
          Dengar Contoh Dulu
        </button>
      </div>

      {/* Gelombang Suara Warna-warni */}
      <div className="flex h-20 items-center justify-center gap-2 rounded-2xl bg-[#FAF9F6] border border-[#E5E7E2] px-4">
        {bars.map((height, idx) => (
          <div
            key={idx}
            className="w-2.5 rounded-full transition-all duration-75"
            style={{
              height: `${height}px`,
              backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
              opacity: listening ? 1 : 0.35,
            }}
          />
        ))}
      </div>

      {transcript && (
        <div className="rounded-2xl bg-[#E7F7F3] border border-[#48B8A0]/40 p-3 text-center">
          <p className="text-[11px] font-bold text-[#2B8270]">Suara Arab Terdeteksi:</p>
          <p lang="ar" className="font-arabic text-2xl font-bold text-[#1F3A36] mt-0.5">
            {transcript}
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-[#FDEDEC] border border-[#EF6F6C]/40 p-3 text-center text-xs font-bold text-[#B83B3B]">
          {errorMsg}
        </div>
      )}

      {/* Tombol Mikrofon */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!listening ? (
          <button
            type="button"
            onClick={startMic}
            className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#48B8A0] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
          >
            <Mic className="h-5 w-5" />
            Mulai Ucapkan!
          </button>
        ) : (
          <button
            type="button"
            onClick={() => stopMic(true)}
            className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#F5B041] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#D48E1D]"
          >
            <MicOff className="h-5 w-5" />
            Selesai Mengucapkan ✓
          </button>
        )}

        {status === "praised" && (
          <button
            type="button"
            onClick={nextPrompt}
            className="btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#48B8A0] bg-[#E7F7F3] px-5 py-3.5 text-sm font-extrabold text-[#2B8270]"
          >
            Bacaan Berikutnya
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {status === "praised" && (
        <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#B9770E]">
          <Sparkles className="h-4 w-4 text-[#F5B041]" />
          Hebat! Terus latih pelafalanmu setiap hari!
        </div>
      )}
    </div>
  );
}
