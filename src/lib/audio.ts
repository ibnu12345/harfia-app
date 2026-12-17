"use client";

/**
 * Helper audio 100% gratis:
 * 1. Memutar audio MP3 Qari asli (EQuran.id v2 / Al-Quran Cloud) dengan kecepatan 0.75x / 1x.
 * 2. Fallback ke Web Speech API (ar-SA).
 * 3. Web Audio API untuk efek suara notifikasi ceria & lembut (dengan tombol mute/unmute).
 */

const SOUND_MUTE_KEY = "harfia_sound_muted_v1";
let activeAudioElement: HTMLAudioElement | null = null;

export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SOUND_MUTE_KEY) === "true";
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_MUTE_KEY, muted ? "true" : "false");
}

export function stopActiveAudio(): void {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.currentTime = 0;
    activeAudioElement = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan
    }
  }
}

export function playQariAudio(
  url: string | undefined,
  fallbackText: string,
  rate: 0.75 | 1 = 1
): void {
  if (typeof window === "undefined") return;
  stopActiveAudio();

  if (url) {
    try {
      const audio = new Audio(url);
      audio.playbackRate = rate;
      activeAudioElement = audio;
      audio.play().catch(() => {
        speakArabic(fallbackText, rate);
      });
      return;
    } catch {
      // Lanjut ke fallback
    }
  }

  speakArabic(fallbackText, rate);
}

export function speakArabic(text: string, rate: 0.75 | 1 = 1): void {
  if (typeof window === "undefined") return;

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ar-SA";
      utterance.rate = rate;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      // Fallback ke nada lembut
    }
  }

  playSoftChime("tap");
}

export function playSoftChime(
  type: "success" | "encourage" | "chest" | "tap" | "levelUp" | "combo"
): void {
  if (typeof window === "undefined" || isSoundMuted()) return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (
      freq: number,
      start: number,
      duration: number,
      gainVal = 0.12,
      wave: OscillatorType = "sine"
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration);
    };

    if (type === "success") {
      playTone(523.25, 0, 0.14, 0.12, "triangle"); // C5
      playTone(659.25, 0.09, 0.16, 0.12, "triangle"); // E5
      playTone(783.99, 0.18, 0.28, 0.14, "sine"); // G5
    } else if (type === "combo") {
      playTone(659.25, 0, 0.1, 0.11, "triangle");
      playTone(880, 0.08, 0.12, 0.12, "triangle");
      playTone(1046.5, 0.16, 0.24, 0.14, "sine");
    } else if (type === "chest") {
      playTone(587.33, 0, 0.12, 0.11, "triangle");
      playTone(739.99, 0.09, 0.12, 0.12, "triangle");
      playTone(880, 0.18, 0.15, 0.13, "sine");
      playTone(1174.66, 0.27, 0.36, 0.14, "sine");
    } else if (type === "levelUp") {
      playTone(523.25, 0, 0.12, 0.12, "triangle");
      playTone(659.25, 0.1, 0.12, 0.12, "triangle");
      playTone(783.99, 0.2, 0.14, 0.13, "triangle");
      playTone(1046.5, 0.32, 0.42, 0.15, "sine");
    } else if (type === "encourage") {
      playTone(392, 0, 0.16, 0.08, "sine");
      playTone(349.23, 0.14, 0.22, 0.08, "sine");
    } else {
      playTone(580, 0, 0.06, 0.05, "sine");
    }
  } catch {
    // Abaikan jika browser belum mengizinkan audio
  }
}
