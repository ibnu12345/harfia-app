"use client";

import React, { useState } from "react";
import { Gem, CheckCircle2, Lock, Shirt, Sparkles } from "lucide-react";
import { BaMascot, BaAccessories } from "@/components/BaMascot";
import { playSoftChime } from "@/lib/audio";

interface CostumeWardrobeProps {
  gems: number;
  xp: number;
  equipped: BaAccessories;
  unlocked: string[];
  onToggleEquip: (key: keyof BaAccessories) => void;
  onBuyAccessory: (key: keyof BaAccessories, cost: number) => void;
}

type Category = "semua" | "kepala" | "pakaian" | "mata" | "aksesoris";

interface CostumeItem {
  key: keyof BaAccessories;
  category: Exclude<Category, "semua">;
  name: string;
  desc: string;
  cost: number;
  minXp?: number;
}

const COSTUME_ITEMS: CostumeItem[] = [
  {
    key: "peci",
    category: "kepala",
    name: "Peci Toska",
    desc: "Peci khas sahabat Harfia yang rapi dan ceria.",
    cost: 0,
  },
  {
    key: "kopiah",
    category: "kepala",
    name: "Kopiah Beludru Hitam",
    desc: "Kopiah klasik beraksen garis emas yang gagah.",
    cost: 35,
  },
  {
    key: "sorban",
    category: "kepala",
    name: "Sorban Putih-Emas",
    desc: "Sorban putih bersih dengan hiasan pin emas.",
    cost: 45,
    minXp: 60,
  },
  {
    key: "crown",
    category: "kepala",
    name: "Mahkota Bintang",
    desc: "Mahkota emas khusus pejuang mengaji! (Butuh 150 XP)",
    cost: 70,
    minXp: 150,
  },
  {
    key: "jubah",
    category: "pakaian",
    name: "Jubah Gamis Putih",
    desc: "Pakaian gamis putih bersih dengan kerah toska.",
    cost: 40,
  },
  {
    key: "vest",
    category: "pakaian",
    name: "Rompi Emas Hafidz",
    desc: "Rompi kehormatan untuk penghafal Al-Qur'an! (Butuh 120 XP)",
    cost: 65,
    minXp: 120,
  },
  {
    key: "glasses",
    category: "mata",
    name: "Kacamata Pintar",
    desc: "Gratis dari Peti Harta Karun Level 2 atau tukar Permata!",
    cost: 30,
  },
  {
    key: "starGlasses",
    category: "mata",
    name: "Kacamata Bintang Emas",
    desc: "Kacamata bingkai emas bergaya ceria.",
    cost: 55,
    minXp: 80,
  },
  {
    key: "lantern",
    category: "aksesoris",
    name: "Lentera Ramadhan",
    desc: "Gratis dari Peti Level 5 atau tukar Permata!",
    cost: 50,
  },
  {
    key: "tasbih",
    category: "aksesoris",
    name: "Tasbih Mutiara",
    desc: "Untaian tasbih toska-emas pengingat dzikir.",
    cost: 35,
  },
  {
    key: "mushaf",
    category: "aksesoris",
    name: "Mushaf Mini Emas",
    desc: "Mushaf kecil di sisi Maskot 'Ba' yang semangat membaca.",
    cost: 60,
    minXp: 100,
  },
];

export function CostumeWardrobe({
  gems,
  xp,
  equipped,
  unlocked,
  onToggleEquip,
  onBuyAccessory,
}: CostumeWardrobeProps) {
  const [category, setCategory] = useState<Category>("semua");

  const filteredItems =
    category === "semua"
      ? COSTUME_ITEMS
      : COSTUME_ITEMS.filter((item) => item.category === category);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681] flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
            <Shirt className="h-3.5 w-3.5" />
            Lemari Kostum &amp; Pakaian &apos;Ba&apos;
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
            Koleksi {COSTUME_ITEMS.length} Gaya Keren!
          </h1>
        </div>
        <div className="rounded-2xl bg-white/20 px-4 py-2 text-center shrink-0">
          <p className="text-[11px] font-bold">{xp} XP</p>
          <p className="text-base font-extrabold flex items-center justify-center gap-1">
            <Gem className="h-4 w-4" /> {gems}
          </p>
        </div>
      </div>

      {/* Preview Maskot */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 flex flex-col items-center">
        <BaMascot
          mood="happy"
          accessories={equipped}
          size={180}
          speechBubble="Pilih pakaian, topi, dan aksesoris sesukamu ya! ✨"
        />
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "semua", label: "Semua" },
            { id: "kepala", label: "Topi & Mahkota" },
            { id: "pakaian", label: "Pakaian" },
            { id: "mata", label: "Kacamata" },
            { id: "aksesoris", label: "Aksesoris" },
          ] as { id: Category; label: string }[]
        ).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`cursor-pointer rounded-2xl px-3.5 py-2 text-xs font-extrabold border-2 transition-colors ${
              category === c.id
                ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                : "bg-white border-[#E5E7E2] text-[#5E7671]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Daftar Kostum */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const isUnlocked = unlocked.includes(item.key) || item.cost === 0;
          const isEquipped = Boolean(equipped[item.key]);
          const meetsXp = !item.minXp || xp >= item.minXp;
          const canAfford = gems >= item.cost && meetsXp;

          return (
            <div
              key={item.key}
              className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-[#1F3A36]">
                    {item.name}
                  </h3>
                  {item.minXp && !isUnlocked && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E4] px-2.5 py-0.5 text-[10px] font-extrabold text-[#B9770E]">
                      <Sparkles className="h-3 w-3 text-[#F5B041]" />
                      Min. {item.minXp} XP
                    </span>
                  )}
                </div>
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
                  {isEquipped ? "Sedang Dipakai ✓" : "Pakai Sekarang"}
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
                  {!meetsXp
                    ? `Butuh ${item.minXp} XP`
                    : `Buka (${item.cost} Permata)`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
