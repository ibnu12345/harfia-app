"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export type BaMood = "idle" | "happy" | "encourage" | "celebrate";

export interface BaAccessories {
  peci?: boolean;
  kopiah?: boolean;
  sorban?: boolean;
  crown?: boolean;
  glasses?: boolean;
  starGlasses?: boolean;
  jubah?: boolean;
  vest?: boolean;
  lantern?: boolean;
  tasbih?: boolean;
  mushaf?: boolean;
}

interface BaMascotProps {
  mood?: BaMood;
  accessories?: BaAccessories;
  size?: number;
  speechBubble?: string;
  className?: string;
}

/**
 * Komponen Maskot 'Ba' (ب) berlatar transparan yang mengacu pada desain resmi
 * assets/harfia-mascot-reference.jpg. Mendukung animasi ekspresi dan aksesoris kostum.
 */
export function BaMascot({
  mood = "idle",
  accessories = { peci: true, glasses: false, lantern: false },
  size = 160,
  speechBubble,
  className = "",
}: BaMascotProps) {
  const isHappy = mood === "happy" || mood === "celebrate";
  const isEncourage = mood === "encourage";

  const bodyTarget =
    mood === "celebrate"
      ? { y: [0, -14, 0, -10, 0, 0], rotate: [0, -4, 4, -2, 0, 0] }
      : mood === "happy"
        ? { y: [0, -10, 0, 0], scale: [1, 1.04, 1, 1] }
        : mood === "encourage"
          ? { rotate: [0, -5, 5, -3, 0, 0] }
          : { y: [0, -4, 0], rotate: [0, 1.2, 0, -1.2, 0] };

  const bodyTransition =
    mood === "celebrate"
      ? { duration: 1.7, repeat: Infinity, ease: "easeInOut" as const }
      : mood === "happy"
        ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const }
        : mood === "encourage"
          ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const }
          : { duration: 3.4, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <AnimatePresence mode="wait">
        {speechBubble && (
          <motion.div
            key={speechBubble}
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="relative mb-3 max-w-[260px] rounded-2xl border-2 border-[#48B8A0]/30 bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#1F3A36] shadow-sm"
          >
            {speechBubble}
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#48B8A0]/30 bg-white"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={mood}
        animate={bodyTarget}
        transition={bodyTransition}
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center"
      >
        {/* Kilauan bintang emas saat senang / perayaan */}
        {isHappy && (
          <>
            <motion.svg
              viewBox="0 0 24 24"
              className="absolute -top-1 left-2 h-6 w-6 text-[#F5B041]"
              animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.5, 1, 0.5], rotate: [0, 20, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              fill="currentColor"
            >
              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
            </motion.svg>
            <motion.svg
              viewBox="0 0 24 24"
              className="absolute top-3 right-1 h-5 w-5 text-[#F5B041]"
              animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.6, 1, 0.6], rotate: [0, -20, 0] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
              fill="currentColor"
            >
              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
            </motion.svg>
          </>
        )}

        <svg
          viewBox="0 0 220 220"
          className="h-full w-full overflow-visible drop-shadow-[0_8px_16px_rgba(45,120,104,0.14)]"
          role="img"
          aria-label="Maskot Ba Harfia"
        >
          <defs>
            <radialGradient id="baFaceGrad" cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFF7EA" />
              <stop offset="70%" stopColor="#FCE4C4" />
              <stop offset="100%" stopColor="#F3C796" />
            </radialGradient>
            <linearGradient id="baBoatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86DDD0" />
              <stop offset="55%" stopColor="#48B8A0" />
              <stop offset="100%" stopColor="#32927E" />
            </linearGradient>
            <radialGradient id="baDotGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE68A" />
              <stop offset="55%" stopColor="#F5B041" />
              <stop offset="100%" stopColor="#D68910" />
            </radialGradient>
            <linearGradient id="peciGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7FD8CA" />
              <stop offset="100%" stopColor="#3D9E8A" />
            </linearGradient>
          </defs>

          {/* Kepala lembut */}
          <path
            d="M46 112 C46 66, 76 46, 110 46 C144 46, 174 66, 174 112 C174 134, 152 146, 110 146 C68 146, 46 134, 46 112 Z"
            fill="url(#baFaceGrad)"
            stroke="#C79667"
            strokeWidth="2.5"
          />

          {/* Jambul rambut kecil di atas */}
          <path
            d="M95 50 C92 34, 102 28, 108 40 C112 33, 120 38, 115 49"
            fill="#FCE4C4"
            stroke="#C79667"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Kilap halus di dahi */}
          <ellipse cx="70" cy="76" rx="8" ry="14" transform="rotate(28 70 76)" fill="#FFFFFF" opacity="0.55" />

          {/* Alis */}
          <path
            d={isEncourage ? "M68 83 Q78 78 88 84" : "M68 82 Q78 76 87 81"}
            fill="none"
            stroke="#8B5E3C"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={isEncourage ? "M132 84 Q142 78 152 83" : "M133 81 Q142 76 152 82"}
            fill="none"
            stroke="#8B5E3C"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Mata kiri & kanan */}
          {mood === "celebrate" ? (
            <>
              <path d="M68 98 Q78 88 88 98" fill="none" stroke="#1E4A43" strokeWidth="4" strokeLinecap="round" />
              <path d="M132 98 Q142 88 152 98" fill="none" stroke="#1E4A43" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="78" cy="99" r="11.5" fill="#1D4B45" />
              <circle cx="74" cy="95" r="4" fill="#FFFFFF" />
              <circle cx="82" cy="103" r="1.8" fill="#FFFFFF" opacity="0.85" />

              <circle cx="142" cy="99" r="11.5" fill="#1D4B45" />
              <circle cx="138" cy="95" r="4" fill="#FFFFFF" />
              <circle cx="146" cy="103" r="1.8" fill="#FFFFFF" opacity="0.85" />
            </>
          )}

          {/* Pipi merona */}
          <ellipse cx="64" cy="112" rx="10" ry="5.5" fill="#F29B82" opacity="0.48" />
          <ellipse cx="156" cy="112" rx="10" ry="5.5" fill="#F29B82" opacity="0.48" />

          {/* Mulut */}
          {isEncourage ? (
            <path
              d="M99 116 Q110 122 121 116"
              fill="none"
              stroke="#7A3E36"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ) : (
            <g>
              <path
                d="M95 111 Q110 114 125 111 C125 124, 118 129, 110 129 C102 129, 95 124, 95 111 Z"
                fill="#7A3430"
              />
              <path d="M101 124 Q110 119 119 124 Q110 129 101 124 Z" fill="#EF8C84" />
            </g>
          )}

          {/* Aksesoris: Kacamata Pintar */}
          {accessories.glasses && (
            <g stroke="#284B45" strokeWidth="3" fill="rgba(255,255,255,0.22)">
              <circle cx="78" cy="99" r="16" />
              <circle cx="142" cy="99" r="16" />
              <line x1="94" y1="99" x2="126" y2="99" strokeLinecap="round" />
            </g>
          )}

          {/* Aksesoris: Kacamata Bintang Emas */}
          {accessories.starGlasses && (
            <g stroke="#D48E1D" strokeWidth="3" fill="rgba(245,176,65,0.22)">
              <rect x="59" y="84" width="38" height="28" rx="9" />
              <rect x="123" y="84" width="38" height="28" rx="9" />
              <line x1="97" y1="97" x2="123" y2="97" strokeLinecap="round" />
            </g>
          )}

          {/* Pakaian: Jubah Gamis Putih-Toska */}
          {accessories.jubah && (
            <path
              d="M52 138 Q110 156 168 138 L164 156 Q110 170 56 156 Z"
              fill="#FAF9F6"
              stroke="#48B8A0"
              strokeWidth="2.4"
            />
          )}

          {/* Pakaian: Rompi Emas Hafidz */}
          {accessories.vest && (
            <g>
              <path
                d="M58 136 L86 144 L84 160 L54 152 Z"
                fill="#F5B041"
                stroke="#B9770E"
                strokeWidth="2"
              />
              <path
                d="M162 136 L134 144 L136 160 L166 152 Z"
                fill="#F5B041"
                stroke="#B9770E"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Badan huruf Ba (ب) berbentuk lengkung toska */}
          <path
            d="M32 104 C28 104, 24 114, 26 128 C30 156, 60 168, 110 168 C160 168, 190 156, 194 128 C196 114, 192 104, 188 104 C180 104, 174 112, 170 124 C164 140, 146 146, 110 146 C74 146, 56 140, 50 124 C46 112, 40 104, 32 104 Z"
            fill="url(#baBoatGrad)"
            stroke="#297B6A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Kilau pada badan huruf Ba */}
          <path
            d="M44 134 C56 150, 82 156, 110 156"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.38"
          />

          {/* Titik emas huruf Ba di bawah */}
          <motion.circle
            key={isHappy ? "dot-happy" : "dot-calm"}
            cx="110"
            cy="192"
            r="14.5"
            fill="url(#baDotGrad)"
            stroke="#C87F0A"
            strokeWidth="2.5"
            animate={
              isHappy
                ? { scale: [1, 1.15, 1] }
                : { opacity: [0.95, 1, 0.95] }
            }
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <circle cx="105" cy="187" r="4" fill="#FFF8D6" opacity="0.85" />

          {/* Aksesoris: Peci Toska */}
          {accessories.peci && (
            <g transform="translate(115, 22) rotate(14)">
              <path
                d="M6 26 L12 6 C14 1, 38 1, 40 6 L46 26 C35 31, 17 31, 6 26 Z"
                fill="url(#peciGrad)"
                stroke="#297B6A"
                strokeWidth="2.4"
              />
              <ellipse cx="26" cy="6" rx="14" ry="4" fill="#9CE6DA" stroke="#297B6A" strokeWidth="1.8" />
            </g>
          )}

          {/* Aksesoris: Kopiah Beludru Hitam */}
          {accessories.kopiah && (
            <g transform="translate(78, 22)">
              <path
                d="M8 26 L12 6 C14 2, 50 2, 52 6 L56 26 C42 30, 22 30, 8 26 Z"
                fill="#1F2937"
                stroke="#111827"
                strokeWidth="2.2"
              />
              <path d="M10 22 Q32 26 54 22" fill="none" stroke="#F5B041" strokeWidth="2" />
            </g>
          )}

          {/* Aksesoris: Sorban Putih-Emas */}
          {accessories.sorban && (
            <g transform="translate(66, 20)">
              <ellipse cx="44" cy="24" rx="34" ry="12" fill="#FFFFFF" stroke="#D48E1D" strokeWidth="2.2" />
              <path d="M16 20 Q44 10 72 20" fill="none" stroke="#F5B041" strokeWidth="2.5" />
              <circle cx="44" cy="18" r="4" fill="#F5B041" />
            </g>
          )}

          {/* Aksesoris: Mahkota Bintang */}
          {accessories.crown && (
            <g transform="translate(80, 14)">
              <path
                d="M6 30 L12 10 L22 22 L30 6 L38 22 L48 10 L54 30 Z"
                fill="#F5B041"
                stroke="#B9770E"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="30" cy="22" r="3.5" fill="#48B8A0" />
            </g>
          )}

          {/* Aksesoris: Lentera Ramadhan */}
          {accessories.lantern && (
            <g transform="translate(174, 126)">
              <line x1="12" y1="-10" x2="12" y2="2" stroke="#D48E1D" strokeWidth="2.2" />
              <path d="M5 2 L19 2 L22 10 L2 10 Z" fill="#F5B041" stroke="#A8680B" strokeWidth="1.8" />
              <rect x="4" y="10" width="16" height="18" rx="3" fill="#FFF3C4" stroke="#A8680B" strokeWidth="1.8" />
              <circle cx="12" cy="19" r="4.5" fill="#F5B041" opacity="0.85" />
              <path d="M4 28 L20 28 L16 33 L8 33 Z" fill="#D48E1D" stroke="#A8680B" strokeWidth="1.6" />
            </g>
          )}

          {/* Aksesoris: Tasbih Mutiara */}
          {accessories.tasbih && (
            <g transform="translate(22, 134)">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <circle
                  key={idx}
                  cx={8 + Math.sin(idx * 0.9) * 8}
                  cy={idx * 7}
                  r="4"
                  fill={idx % 2 === 0 ? "#48B8A0" : "#F5B041"}
                  stroke="#297B6A"
                  strokeWidth="1.4"
                />
              ))}
            </g>
          )}

          {/* Aksesoris: Mushaf Mini Emas */}
          {accessories.mushaf && (
            <g transform="translate(166, 86) rotate(10)">
              <rect x="0" y="0" width="26" height="32" rx="4" fill="#359681" stroke="#1F3A36" strokeWidth="2" />
              <rect x="4" y="4" width="18" height="24" rx="2" fill="none" stroke="#F5B041" strokeWidth="1.6" />
              <circle cx="13" cy="16" r="4" fill="#F5B041" />
            </g>
          )}
        </svg>
      </motion.div>
    </div>
  );
}
