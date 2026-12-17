"use client";

/**
 * Helper audio 100% gratis dengan kontrol Global Player (Play / Pause / Stop / Kecepatan):
 * 1. Memutar audio MP3 Qari asli (EQuran.id v2 / Al-Quran Cloud) atau Adzan.
 * 2. Fallback ke Web Speech API (ar-SA).
 * 3. Web Audio API untuk efek suara notifikasi ceria & lembut.
 */

export interface AudioPlayerState {
  isVisible: boolean;
  isPlaying: boolean;
  title: string;
  rate: 0.75 | 1;
  canPause: boolean;
}

type Listener = (state: AudioPlayerState) => void;

const SOUND_MUTE_KEY = "harfia_sound_muted_v1";
let activeAudioElement: HTMLAudioElement | null = null;
let currentState: AudioPlayerState = {
  isVisible: false,
  isPlaying: false,
  title: "",
  rate: 1,
  canPause: true,
};
const listeners = new Set<Listener>();

function emitState() {
  for (const fn of listeners) {
    fn({ ...currentState });
  }
}

export function subscribeAudioState(fn: Listener): () => void {
  listeners.add(fn);
  fn({ ...currentState });
  return () => {
    listeners.delete(fn);
  };
}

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
  currentState = {
    isVisible: false,
    isPlaying: false,
    title: "",
    rate: currentState.rate,
    canPause: true,
  };
  emitState();
}

export function togglePauseActiveAudio(): void {
  if (activeAudioElement) {
    if (activeAudioElement.paused) {
      activeAudioElement.play().catch(() => {});
      currentState = { ...currentState, isPlaying: true };
    } else {
      activeAudioElement.pause();
      currentState = { ...currentState, isPlaying: false };
    }
    emitState();
    return;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      currentState = { ...currentState, isPlaying: true };
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      currentState = { ...currentState, isPlaying: false };
    }
    emitState();
  }
}

export function setActiveAudioRate(rate: 0.75 | 1): void {
  currentState = { ...currentState, rate };
  if (activeAudioElement) {
    activeAudioElement.playbackRate = rate;
  }
  emitState();
}

export function playQariAudio(
  url: string | undefined,
  fallbackText: string,
  rate: 0.75 | 1 = 1,
  title = "Bacaan Al-Qur'an"
): void {
  if (typeof window === "undefined") return;
  stopActiveAudio();

  if (url) {
    try {
      const audio = new Audio(url);
      audio.playbackRate = rate;
      activeAudioElement = audio;
      currentState = {
        isVisible: true,
        isPlaying: true,
        title,
        rate,
        canPause: true,
      };
      emitState();

      audio.onended = () => {
        if (activeAudioElement === audio) {
          stopActiveAudio();
        }
      };

      audio.onerror = () => {
        if (activeAudioElement === audio) {
          activeAudioElement = null;
          speakArabic(fallbackText, rate, title);
        }
      };

      audio.play().catch(() => {
        activeAudioElement = null;
        speakArabic(fallbackText, rate, title);
      });
      return;
    } catch {
      // Lanjut ke fallback
    }
  }

  speakArabic(fallbackText, rate, title);
}

export function speakArabic(
  text: string,
  rate: 0.75 | 1 = 1,
  title = "Pelafalan Huruf / Ayat"
): void {
  if (typeof window === "undefined") return;
  stopActiveAudio();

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

      currentState = {
        isVisible: true,
        isPlaying: true,
        title,
        rate,
        canPause: true,
      };
      emitState();

      utterance.onend = () => {
        currentState = { ...currentState, isVisible: false, isPlaying: false };
        emitState();
      };

      utterance.onerror = () => {
        currentState = { ...currentState, isVisible: false, isPlaying: false };
        emitState();
      };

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
      playTone(523.25, 0, 0.14, 0.12, "triangle");
      playTone(659.25, 0.09, 0.16, 0.12, "triangle");
      playTone(783.99, 0.18, 0.28, 0.14, "sine");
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
