"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import {
  AudioPlayerState,
  setActiveAudioRate,
  stopActiveAudio,
  subscribeAudioState,
  togglePauseActiveAudio,
} from "@/lib/audio";

/**
 * Bar pemutar audio mengambang (mirip bar lagu) yang muncul setiap kali ada ayat,
 * surat, atau adzan yang diputar — agar pengguna selalu bisa Pause, Play, atau Matikan.
 */
export function GlobalAudioBar() {
  const [state, setState] = useState<AudioPlayerState>({
    isVisible: false,
    isPlaying: false,
    title: "",
    rate: 1,
    canPause: true,
  });

  useEffect(() => {
    return subscribeAudioState(setState);
  }, []);

  if (!state.isVisible) return null;

  return (
    <div className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-md rounded-2xl border-2 border-[#48B8A0] bg-white/95 backdrop-blur px-4 py-2.5 shadow-[0_8px_24px_rgba(31,58,54,0.18)] flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F7F3] text-[#359681] ${
            state.isPlaying ? "animate-pulse" : ""
          }`}
        >
          <Volume2 className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#1F3A36] truncate">
            {state.title || "Sedang Memutar"}
          </p>
          <p className="text-[11px] font-semibold text-[#5E7671]">
            {state.isPlaying ? "Sedang diputar..." : "Dijeda (Pause)"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setActiveAudioRate(state.rate === 1 ? 0.75 : 1)}
          className="cursor-pointer rounded-xl border border-[#E5E7E2] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-extrabold text-[#1F3A36]"
          title="Ubah kecepatan"
        >
          {state.rate}x
        </button>

        <button
          type="button"
          onClick={togglePauseActiveAudio}
          aria-label={state.isPlaying ? "Jeda suara" : "Lanjutkan suara"}
          className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-xl bg-[#48B8A0] text-white hover:bg-[#359681]"
        >
          {state.isPlaying ? (
            <Pause className="h-4 w-4 fill-white" />
          ) : (
            <Play className="h-4 w-4 fill-white ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={stopActiveAudio}
          aria-label="Matikan suara"
          className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDEDEC] text-[#B83B3B] hover:bg-[#F9D6D5]"
        >
          <Square className="h-4 w-4 fill-[#B83B3B]" />
        </button>
      </div>
    </div>
  );
}
