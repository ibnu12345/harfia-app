"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { BaMascot, BaAccessories } from "@/components/BaMascot";

export interface RewardPopupData {
  title: string;
  subtitle: string;
  badgeText?: string;
}

interface RewardToastModalProps {
  data: RewardPopupData | null;
  accessories: BaAccessories;
  onClose: () => void;
}

const CONFETTI_DOTS = [
  { x: -110, y: -70, color: "#F5B041" },
  { x: 115, y: -60, color: "#48B8A0" },
  { x: -85, y: 40, color: "#EF6F6C" },
  { x: 95, y: 50, color: "#F5B041" },
  { x: -45, y: -95, color: "#48B8A0" },
  { x: 50, y: -90, color: "#F5B041" },
];

/**
 * Pop-up perayaan animasi ceria untuk hadiah Peti Harta Karun, Naik Level, atau Lencana.
 */
export function RewardToastModal({
  data,
  accessories,
  onClose,
}: RewardToastModalProps) {
  return (
    <AnimatePresence>
      {data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ scale: 0.85, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative w-full max-w-sm rounded-3xl border-4 border-[#F5B041]/60 bg-white p-6 text-center shadow-2xl overflow-hidden"
          >
            {/* Konfeti lembut */}
            {CONFETTI_DOTS.map((dot, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                animate={{
                  scale: [0, 1.2, 1],
                  x: dot.x,
                  y: dot.y,
                  opacity: [0, 1, 0.7],
                }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-1/3 h-3 w-3 rounded-full"
                style={{ backgroundColor: dot.color }}
              />
            ))}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pop-up"
              className="absolute right-4 top-4 cursor-pointer rounded-xl p-1.5 text-[#5E7671] hover:bg-[#FAF9F6]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex justify-center pt-2">
              <BaMascot mood="celebrate" accessories={accessories} size={135} />
            </div>

            {data.badgeText && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E4] border border-[#F5B041]/50 px-3.5 py-1 text-xs font-extrabold text-[#B9770E]">
                <Sparkles className="h-3.5 w-3.5 text-[#F5B041]" />
                {data.badgeText}
              </div>
            )}

            <h2 className="mt-3 text-xl font-extrabold text-[#1F3A36]">
              {data.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#5E7671] leading-relaxed">
              {data.subtitle}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="btn-harfia mt-5 w-full cursor-pointer rounded-2xl bg-[#48B8A0] py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
            >
              Alhamdulillah, Lanjut! 🎉
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
