"use client";

import React from "react";
import { Gem, CheckCircle2, Lock, Shirt } from "lucide-react";
import { BaMascot, BaAccessories } from "@/components/BaMascot";
import { playSoftChime } from "@/lib/audio";

interface CostumeWardrobeProps {
  gems: number;
  equipped: BaAccessories;
  unlocked: string[];
  onToggleEquip: (key: keyof BaAccessories) => void;
  onBuyAccessory: (key: keyof BaAccessories, cost: number) => void;
}

const COSTUME_ITEMS: {
  key: keyof BaAccessories;
  name: string;
  desc: string;
  cost: number;
}[] = [
  {
    key: "peci",
    name: "Peci Toska",
    desc: "Peci khas sahabat Harfia yang rapi dan ceria.",
    cost: 0,
  },
  {
    key: "glasses",
    name: "Kacamata Pintar",
    desc: "Bisa didapat gratis dari Peti Harta Karun setelah Level 2, atau tukar Permata!",
    cost: 30,
  },
  {
    key: "lantern",
    name: "Lentera Ramadhan",
    desc: "Lentera cahaya hangat! Bisa didapat dari Peti setelah Level 5, atau tukar Permata!",
    cost: 50,
  },
];

export function CostumeWardrobe({
  gems,
  equipped,
  unlocked,
  onToggleEquip,
  onBuyAccessory,
}: CostumeWardrobeProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681] flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
            <Shirt className="h-3.5 w-3.5" />
            Lemari Kostum Maskot &apos;Ba&apos;
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
            Dandani Sahabat Ngajimu!
          </h1>
        </div>
        <div className="rounded-2xl bg-white/20 px-4 py-2 text-center shrink-0">
          <p className="text-xs font-bold">Permatamu</p>
          <p className="text-lg font-extrabold flex items-center justify-center gap-1">
            <Gem className="h-4 w-4" /> {gems}
          </p>
        </div>
      </div>

      {/* Preview Maskot */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 flex flex-col items-center">
        <BaMascot
          mood="happy"
          accessories={equipped}
          size={175}
          speechBubble="Bagaimana penampilanku sekarang? Keren kan! ✨"
        />
      </div>

      {/* Daftar Kostum */}
      <div className="space-y-3">
        {COSTUME_ITEMS.map((item) => {
          const isUnlocked = unlocked.includes(item.key) || item.cost === 0;
          const isEquipped = Boolean(equipped[item.key]);
          const canAfford = gems >= item.cost;

          return (
            <div
              key={item.key}
              className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-base font-extrabold text-[#1F3A36]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#5E7671] mt-0.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              {isUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    playSoftChime("tap");
                    onToggleEquip(item.key);
                  }}
                  className={`btn-harfia cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-xs sm:text-sm font-extrabold border-2 ${
                    isEquipped
                      ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                      : "bg-white border-[#E5E7E2] text-[#1F3A36]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isEquipped ? "Sedang Dipakai ✓" : "Pakai Kostum"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => {
                    playSoftChime("chest");
                    onBuyAccessory(item.key, item.cost);
                  }}
                  className={`btn-harfia shrink-0 inline-flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-xs sm:text-sm font-extrabold ${
                    canAfford
                      ? "cursor-pointer bg-[#F5B041] text-white shadow-[0_4px_0_#D48E1D]"
                      : "cursor-not-allowed bg-[#E5E7E2] text-[#8A9794]"
                  }`}
                >
                  {canAfford ? <Gem className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  Buka ({item.cost} Permata)
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
