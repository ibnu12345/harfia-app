"use client";

/**
 * Helper audio 100% gratis:
 * 1. Memutar audio MP3 Qari asli (dari EQuran.id v2 / Al-Quran Cloud CDN) dengan kecepatan 0.75x / 1x.
 * 2. Fallback ke Web Speech API (ar-SA) untuk huruf/potongan kata pendek.
 * 3. Web Audio API untuk efek suara ceria lembut.
 */

let activeAudioElement: HTMLAudioElement | null = null;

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
      // Lanjut ke fallback speechSynthesis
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
      // Fallback ke nada lembut jika speechSynthesis gagal
    }
  }

  playSoftChime("tap");
}

export function playSoftChime(type: "success" | "encourage" | "chest" | "tap"): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq: number, start: number, duration: number, gainVal = 0.12) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration);
    };

    if (type === "success") {
      playNote(523.25, 0, 0.14);
      playNote(659.25, 0.1, 0.16);
      playNote(783.99, 0.2, 0.26);
    } else if (type === "chest") {
      playNote(587.33, 0, 0.12);
      playNote(739.99, 0.09, 0.12);
      playNote(880, 0.18, 0.16);
      playNote(1174.66, 0.28, 0.35);
    } else if (type === "encourage") {
      playNote(392, 0, 0.16, 0.09);
      playNote(349.23, 0.14, 0.22, 0.09);
    } else {
      playNote(520, 0, 0.08, 0.06);
    }
  } catch {
    // Abaikan jika audio context diblokir browser
  }
}
