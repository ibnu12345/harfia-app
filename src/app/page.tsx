"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { LogOut, ShieldCheck, Download, Pencil, Check, Copy, Award, BarChart3, BookOpen, BookMarked, Sparkles, HeartHandshake } from "lucide-react";
import { AdaptiveShell, NavTab } from "@/components/AdaptiveShell";
import { BaVideoCard } from "@/components/BaVideoCard";
import { DailyInspirationCard } from "@/components/DailyInspirationCard";
import { BaMascot, BaAccessories } from "@/components/BaMascot";
import { AuthPanel } from "@/components/AuthPanel";
import { LevelMap } from "@/components/LevelMap";
import { LessonViewer } from "@/components/LessonViewer";
import { MetodeModal } from "@/components/MetodeModal";
import { TahfidzMode } from "@/components/TahfidzMode";
import { PracticeArena } from "@/components/PracticeArena";
import { MiniGameArena } from "@/components/MiniGameArena";
import { CostumeWardrobe } from "@/components/CostumeWardrobe";
import { GamificationPanel } from "@/components/GamificationPanel";
import { RewardToastModal, RewardPopupData } from "@/components/RewardToastModal";
import { GlobalAudioBar } from "@/components/GlobalAudioBar";
import { PrayerAdzanPanel } from "@/components/PrayerAdzanPanel";
import { InstallAppModals, usePwaInstall } from "@/components/InstallAppPrompt";
import { FriendsChatPanel } from "@/components/FriendsChatPanel";
import { CertificateModal, CertificateData } from "@/components/CertificateModal";
import { MushafReader } from "@/components/MushafReader";
import { AsmaulHusnaPanel, ShortHadithPanel } from "@/components/AsmaulHadithPanel";
import { SplashIntro, QuickTourModal, ProgressReportModal } from "@/components/SplashAndHelp";
import { LevelUnit, TreasureChest, HARFIA_LEVELS } from "@/data/curriculum";
import { TahfidzSurah } from "@/data/tahfidz";
import { playSoftChime } from "@/lib/audio";
import { getSupabaseClient } from "@/lib/supabase";
import {
  DEFAULT_GUEST_PROFILE,
  DEFAULT_LEVEL_PROGRESS,
  HarfiaProfile,
  LevelProgressItem,
  awardBadge,
  buildDailyStudyPatch,
  fetchActiveProfile,
  fetchLevelProgress,
  isXpBoostActive,
  loadOpenedChests,
  saveLevelProgressItem,
  saveOpenedChests,
  saveProfilePatch,
} from "@/lib/harfia-store";

function computeLeague(xp: number): HarfiaProfile["league"] {
  if (xp >= 250) return "Liga Permata";
  if (xp >= 100) return "Liga Bintang";
  return "Liga Awan";
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<NavTab>("belajar");
  const [profile, setProfile] = useState<HarfiaProfile>(DEFAULT_GUEST_PROFILE);
  const [progress, setProgress] = useState<Record<number, LevelProgressItem>>(
    DEFAULT_LEVEL_PROGRESS
  );
  const [openedChests, setOpenedChests] = useState<string[]>([]);
  const [activeLevel, setActiveLevel] = useState<LevelUnit | null>(null);
  const [showMetode, setShowMetode] = useState(false);
  const [rewardPopup, setRewardPopup] = useState<RewardPopupData | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [boostActive, setBoostActive] = useState(false);
  const [learnSubTab, setLearnSubTab] = useState<"peta" | "asmaul" | "hadits">("peta");
  const [quranSubTab, setQuranSubTab] = useState<"tahfidz" | "mushaf">("tahfidz");
  const [showHelp, setShowHelp] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const pwaInstall = usePwaInstall();

  useEffect(() => {
    setBoostActive(isXpBoostActive(profile));
  }, [profile]);

  useEffect(() => {
    let mounted = true;
    const loadAll = async () => {
      const loadedProfile = await fetchActiveProfile();
      const loadedProgress = await fetchLevelProgress(loadedProfile);
      if (mounted) {
        setProfile(loadedProfile);
        setProgress(loadedProgress);
        setOpenedChests(loadOpenedChests());
      }
    };
    loadAll();

    const supabase = getSupabaseClient();
    if (!supabase) return () => { mounted = false; };

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadAll();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleCompleteLevel = async (level: LevelUnit, asLegendary: boolean) => {
    const nextProgress = { ...progress };
    nextProgress[level.id] = { status: "completed", stars: 3 };

    const nextLevelId = level.id + 1;
    if (nextLevelId <= HARFIA_LEVELS.length && nextProgress[nextLevelId]?.status === "locked") {
      nextProgress[nextLevelId] = { status: "unlocked", stars: 0 };
    }
    setProgress(nextProgress);

    await saveLevelProgressItem(profile, level.id, nextProgress[level.id], nextProgress);
    if (nextLevelId <= HARFIA_LEVELS.length) {
      await saveLevelProgressItem(profile, nextLevelId, nextProgress[nextLevelId], nextProgress);
    }

    const baseGain = asLegendary ? 50 : level.xpReward;
    const gain = isXpBoostActive(profile) ? baseGain * 2 : baseGain;
    const nextXp = profile.xp + gain;
    const nextLegendary = asLegendary && !profile.legendaryLevels.includes(level.id)
      ? [...profile.legendaryLevels, level.id]
      : profile.legendaryLevels;
    const dailyPatch = buildDailyStudyPatch(profile);

    const updated = await saveProfilePatch(profile, {
      ...dailyPatch,
      xp: nextXp,
      legendaryLevels: nextLegendary,
      league: computeLeague(nextXp),
    });
    setProfile(updated);
    playSoftChime("levelUp");

    if (level.id === HARFIA_LEVELS.length) {
      setCertificate({
        recipientName: updated.displayName,
        achievementTitle: "Khatam Kurikulum Dasar & Tajwid Level 1–8",
        dateText: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      });
    } else {
      setRewardPopup({
        title: asLegendary ? `Level ${level.id} Legendaris! 👑` : `Level ${level.id} Lulus!`,
        subtitle: `Kamu mendapatkan +${gain} XP${isXpBoostActive(profile) ? " (2x XP Boost!)" : ""} dan membuka tahap berikutnya.`,
        badgeText: `+${gain} XP • ${updated.league}`,
      });
    }
  };

  const handleOpenChest = async (chest: TreasureChest) => {
    if (openedChests.includes(chest.id)) return;
    playSoftChime("chest");

    const nextChests = [...openedChests, chest.id];
    setOpenedChests(nextChests);
    saveOpenedChests(nextChests);

    const nextUnlocked = [...profile.unlockedAccessories];
    const nextEquipped = { ...profile.equippedAccessories };
    if (chest.accessoryUnlock && !nextUnlocked.includes(chest.accessoryUnlock.key)) {
      nextUnlocked.push(chest.accessoryUnlock.key);
      nextEquipped[chest.accessoryUnlock.key] = true;
    }

    const updated = await saveProfilePatch(profile, {
      gems: profile.gems + chest.gemsReward,
      unlockedAccessories: nextUnlocked,
      equippedAccessories: nextEquipped,
    });
    setProfile(updated);

    setRewardPopup({
      title: `Harta Karun Terbuka!`,
      subtitle: `Kamu mendapat +${chest.gemsReward} Permata${
        chest.accessoryUnlock ? ` & Kostum "${chest.accessoryUnlock.label}" untuk Maskot Ba!` : "!"
      }`,
      badgeText: `+${chest.gemsReward} Permata 💎`,
    });
  };

  const handlePlacementUnlock = async (unlockUpToLevel: number) => {
    const nextProgress = { ...progress };
    for (let id = 1; id <= HARFIA_LEVELS.length; id++) {
      if (id < unlockUpToLevel) {
        nextProgress[id] = { status: "completed", stars: 3 };
      } else if (id === unlockUpToLevel && nextProgress[id]?.status === "locked") {
        nextProgress[id] = { status: "unlocked", stars: 0 };
      }
      await saveLevelProgressItem(profile, id, nextProgress[id], nextProgress);
    }
    setProgress(nextProgress);
    playSoftChime("success");
  };

  const handleCompleteSurah = async (surah: TahfidzSurah) => {
    const gain = isXpBoostActive(profile) ? surah.xpReward * 2 : surah.xpReward;
    const nextXp = profile.xp + gain;
    const dailyPatch = buildDailyStudyPatch(profile);
    const updated = await saveProfilePatch(profile, {
      ...dailyPatch,
      xp: nextXp,
      league: computeLeague(nextXp),
    });
    setProfile(updated);
    await awardBadge(updated, `tahfidz_${surah.id}`);
    setCertificate({
      recipientName: updated.displayName,
      achievementTitle: `Hafalan Full Surat ${surah.name}`,
      dateText: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    });
  };

  const handleEarnReward = async (xpAdd: number, gemsAdd = 0) => {
    const gain = isXpBoostActive(profile) ? xpAdd * 2 : xpAdd;
    const nextXp = profile.xp + gain;
    const dailyPatch = buildDailyStudyPatch(profile);
    const updated = await saveProfilePatch(profile, {
      ...dailyPatch,
      xp: nextXp,
      gems: profile.gems + gemsAdd,
      league: computeLeague(nextXp),
    });
    setProfile(updated);
  };

  const handleRecordMistake = async (questionId: string) => {
    if (profile.mistakesIds.includes(questionId)) return;
    const updated = await saveProfilePatch(profile, {
      mistakesIds: [...profile.mistakesIds, questionId],
    });
    setProfile(updated);
  };

  const handleClearMistake = async (questionId: string) => {
    if (!profile.mistakesIds.includes(questionId)) return;
    const updated = await saveProfilePatch(profile, {
      mistakesIds: profile.mistakesIds.filter((id) => id !== questionId),
    });
    setProfile(updated);
  };

  const handleBuyXpBoost = async () => {
    if (profile.gems < 30) return;
    const until = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const updated = await saveProfilePatch(profile, {
      gems: profile.gems - 30,
      xpBoostUntil: until,
    });
    setProfile(updated);
  };

  const handleBuyFullHearts = async () => {
    if (profile.gems < 20) return;
    const updated = await saveProfilePatch(profile, {
      gems: profile.gems - 20,
      hearts: 5,
    });
    setProfile(updated);
  };

  const handleChangeDailyGoal = async (goal: number) => {
    const updated = await saveProfilePatch(profile, { dailyGoalXp: goal });
    setProfile(updated);
  };

  const handleLoseHeart = async () => {
    if (profile.hearts <= 1) return;
    const updated = await saveProfilePatch(profile, {
      hearts: Math.max(1, profile.hearts - 1),
    });
    setProfile(updated);
  };

  const handleRefillHeart = async () => {
    const updated = await saveProfilePatch(profile, {
      hearts: Math.min(5, profile.hearts + 1),
    });
    setProfile(updated);
  };

  const handleBuyStreakFreeze = async () => {
    if (profile.gems < 25) return;
    const updated = await saveProfilePatch(profile, {
      gems: profile.gems - 25,
      streakFreeze: profile.streakFreeze + 1,
    });
    setProfile(updated);
  };

  const handleToggleAccessory = async (key: keyof BaAccessories) => {
    const nextAcc: BaAccessories = {
      ...profile.equippedAccessories,
      [key]: !profile.equippedAccessories[key],
    };
    const updated = await saveProfilePatch(profile, {
      equippedAccessories: nextAcc,
    });
    setProfile(updated);
  };

  const handleBuyAccessory = async (key: keyof BaAccessories, cost: number) => {
    if (profile.gems < cost) return;
    const nextUnlocked = profile.unlockedAccessories.includes(key)
      ? profile.unlockedAccessories
      : [...profile.unlockedAccessories, key];
    const nextAcc: BaAccessories = {
      ...profile.equippedAccessories,
      [key]: true,
    };
    const updated = await saveProfilePatch(profile, {
      gems: profile.gems - cost,
      unlockedAccessories: nextUnlocked,
      equippedAccessories: nextAcc,
    });
    setProfile(updated);
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    const guest = await fetchActiveProfile();
    const guestProg = await fetchLevelProgress(guest);
    setProfile(guest);
    setProgress(guestProg);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const trimmedName = nameInput.trim();
    const cleanedUsername = usernameInput
      .trim()
      .toLowerCase()
      .replace(/^@+/, "")
      .replace(/[^a-z0-9_]/g, "");

    if (!trimmedName) return;
    if (cleanedUsername.length < 3) {
      setProfileError("Username minimal 3 huruf/angka (hanya huruf kecil, angka, atau _).");
      return;
    }

    try {
      const updated = await saveProfilePatch(profile, {
        displayName: trimmedName,
        username: cleanedUsername,
      });
      setProfile(updated);
      setEditingName(false);
      playSoftChime("success");
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Username sudah dipakai, coba yang lain."
      );
    }
  };

  const handleCopyId = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(profile.harfiaCode).catch(() => {});
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const gamificationWidget = (
    <GamificationPanel
      displayName={profile.displayName}
      xp={profile.xp}
      streak={profile.streak}
      streakFreeze={profile.streakFreeze}
      hearts={profile.hearts}
      gems={profile.gems}
      league={profile.league}
      dailyGoalXp={profile.dailyGoalXp}
      activeDates={profile.activeDates}
      xpBoostActive={boostActive}
      onBuyStreakFreeze={handleBuyStreakFreeze}
      onBuyXpBoost={handleBuyXpBoost}
      onBuyFullHearts={handleBuyFullHearts}
      onChangeDailyGoal={handleChangeDailyGoal}
      onRefillHeart={handleRefillHeart}
    />
  );

  return (
    <AdaptiveShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== "belajar") setActiveLevel(null);
      }}
      xp={profile.xp}
      streak={profile.streak}
      hearts={profile.hearts}
      gems={profile.gems}
      league={profile.league}
      displayName={profile.displayName}
      isGuest={profile.isGuest}
      onOpenAuth={() => setActiveTab("profil")}
      onDownloadApp={pwaInstall.triggerInstall}
      onOpenHelp={() => setShowHelp(true)}
      rightPanel={gamificationWidget}
    >
      <SplashIntro />
      <GlobalAudioBar />
      <QuickTourModal open={showHelp} onClose={() => setShowHelp(false)} />
      <ProgressReportModal
        open={showReport}
        profile={profile}
        progress={progress}
        accessories={profile.equippedAccessories}
        onClose={() => setShowReport(false)}
      />
      <InstallAppModals
        showInitialModal={pwaInstall.showInitialModal}
        showManualGuide={pwaInstall.showManualGuide}
        onInstall={pwaInstall.triggerInstall}
        onDismissInitial={pwaInstall.dismissInitialModal}
        onCloseManual={() => pwaInstall.setShowManualGuide(false)}
      />
      <MetodeModal open={showMetode} onClose={() => setShowMetode(false)} />
      <RewardToastModal
        data={rewardPopup}
        accessories={profile.equippedAccessories}
        onClose={() => setRewardPopup(null)}
      />
      <CertificateModal
        data={certificate}
        accessories={profile.equippedAccessories}
        onClose={() => setCertificate(null)}
      />

      {activeTab === "belajar" ? (
        activeLevel ? (
          <LessonViewer
            level={activeLevel}
            isCompleted={progress[activeLevel.id]?.status === "completed"}
            isLegendary={profile.legendaryLevels.includes(activeLevel.id)}
            accessories={profile.equippedAccessories}
            onBack={() => setActiveLevel(null)}
            onCompleteLevel={handleCompleteLevel}
          />
        ) : (
          <div className="space-y-6">
            {/* Banner Resmi Harfia dari Canva */}
            <div className="relative w-full aspect-[16/7] sm:aspect-[16/5] overflow-hidden rounded-3xl border-2 border-[#48B8A0]/30 shadow-sm bg-[#48B8A0]">
              <Image
                src="/media/harfia-canva-banner.png"
                alt="Harfia — Belajar Mengaji Seru Setiap Hari!"
                fill
                priority
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 672px"
              />
            </div>

            <BaVideoCard
              greetingTitle={`Assalamu'alaikum, ${profile.displayName}! 👋`}
              greetingSubtitle="Pilih level di Peta Petualangan atau buka Mode Tahfidz untuk menyusun ayat!"
            />

            <DailyInspirationCard />

            {/* Sub-Menu Belajar: Peta Level | 99 Asmaul Husna | Hadits Anak */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLearnSubTab("peta")}
                className={`btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold ${
                  learnSubTab === "peta"
                    ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                    : "bg-white border-[#E5E7E2] text-[#5E7671]"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Peta Level 1–8
              </button>
              <button
                type="button"
                onClick={() => setLearnSubTab("asmaul")}
                className={`btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold ${
                  learnSubTab === "asmaul"
                    ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
                    : "bg-white border-[#E5E7E2] text-[#5E7671]"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                99 Asmaul Husna
              </button>
              <button
                type="button"
                onClick={() => setLearnSubTab("hadits")}
                className={`btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold ${
                  learnSubTab === "hadits"
                    ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                    : "bg-white border-[#E5E7E2] text-[#5E7671]"
                }`}
              >
                <HeartHandshake className="h-4 w-4" />
                Hadits Anak
              </button>
            </div>

            {learnSubTab === "asmaul" ? (
              <AsmaulHusnaPanel />
            ) : learnSubTab === "hadits" ? (
              <ShortHadithPanel />
            ) : (
              <LevelMap
                progress={progress}
                legendaryLevels={profile.legendaryLevels}
                openedChests={openedChests}
                onSelectLevel={(lvl) => setActiveLevel(lvl)}
                onOpenChest={handleOpenChest}
                onOpenMetode={() => setShowMetode(true)}
                onPlacementUnlock={handlePlacementUnlock}
              />
            )}
          </div>
        )
      ) : activeTab === "tahfidz" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setQuranSubTab("tahfidz")}
              className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
                quranSubTab === "tahfidz"
                  ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                  : "bg-white border-[#E5E7E2] text-[#5E7671]"
              }`}
            >
              <BookMarked className="h-4 w-4" />
              Mode Tahfidz (Susun)
            </button>
            <button
              type="button"
              onClick={() => setQuranSubTab("mushaf")}
              className={`btn-harfia cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-xs sm:text-sm font-extrabold ${
                quranSubTab === "mushaf"
                  ? "bg-[#FEF5E4] border-[#F5B041] text-[#B9770E]"
                  : "bg-white border-[#E5E7E2] text-[#5E7671]"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Baca Mushaf &amp; Cari Ayat
            </button>
          </div>

          {quranSubTab === "tahfidz" ? (
            <TahfidzMode
              accessories={profile.equippedAccessories}
              onCompleteSurah={handleCompleteSurah}
            />
          ) : (
            <MushafReader />
          )}
        </div>
      ) : activeTab === "latihan" ? (
        <PracticeArena
          accessories={profile.equippedAccessories}
          mistakesIds={profile.mistakesIds}
          onEarnXp={(amt) => handleEarnReward(amt, 0)}
          onLoseHeart={handleLoseHeart}
          onRecordMistake={handleRecordMistake}
          onClearMistake={handleClearMistake}
        />
      ) : activeTab === "sholat" ? (
        <PrayerAdzanPanel />
      ) : activeTab === "game" ? (
        <MiniGameArena
          accessories={profile.equippedAccessories}
          onReward={handleEarnReward}
        />
      ) : activeTab === "teman" ? (
        <FriendsChatPanel
          profile={profile}
          onOpenAuth={() => setActiveTab("profil")}
        />
      ) : activeTab === "kostum" ? (
        <CostumeWardrobe
          gems={profile.gems}
          xp={profile.xp}
          equipped={profile.equippedAccessories}
          unlocked={profile.unlockedAccessories}
          onToggleEquip={handleToggleAccessory}
          onBuyAccessory={handleBuyAccessory}
        />
      ) : (
        <div className="space-y-6">
          {profile.isGuest ? (
            <AuthPanel
              onSuccess={async () => {
                const updated = await fetchActiveProfile();
                const updatedProg = await fetchLevelProgress(updated);
                setProfile(updated);
                setProgress(updatedProg);
                setActiveTab("belajar");
              }}
              onContinueGuest={() => setActiveTab("belajar")}
            />
          ) : (
            <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <BaMascot
                  mood="happy"
                  accessories={profile.equippedAccessories}
                  size={120}
                />
                <div className="text-center sm:text-left flex-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-extrabold text-[#2B8270] mb-2">
                    <ShieldCheck className="h-4 w-4" />
                    Akun Tersinkronisasi
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#1F3A36]">
                    {profile.displayName}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="rounded-xl bg-[#FAF9F6] border border-[#E5E7E2] px-2.5 py-0.5 text-xs font-extrabold text-[#359681]">
                      @{profile.username}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#FEF5E4] border border-[#F5B041]/50 px-2.5 py-0.5 text-xs font-extrabold text-[#B9770E]"
                      title="Klik untuk salin ID"
                    >
                      ID: {profile.harfiaCode}
                      {copiedId ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                  <p className="text-sm text-[#5E7671] mt-1.5">
                    {profile.league} • {profile.xp} XP • {profile.gems} Permata
                  </p>

                  {editingName ? (
                    <form onSubmit={handleSaveName} className="mt-3 space-y-2.5 max-w-sm">
                      <div>
                        <label className="block text-[11px] font-bold text-[#5E7671] mb-1">
                          Nama Panggilan
                        </label>
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          placeholder="Nama panggilan..."
                          maxLength={32}
                          className="w-full rounded-xl border-2 border-[#48B8A0] bg-[#FAF9F6] px-3 py-1.5 text-sm font-bold text-[#1F3A36] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#5E7671] mb-1">
                          Username Unik (tanpa spasi, huruf kecil/angka/_)
                        </label>
                        <div className="flex items-center rounded-xl border-2 border-[#48B8A0] bg-[#FAF9F6] px-3 py-1.5">
                          <span className="text-sm font-extrabold text-[#359681] mr-1">@</span>
                          <input
                            type="text"
                            value={usernameInput}
                            onChange={(e) =>
                              setUsernameInput(
                                e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                              )
                            }
                            placeholder="username_kamu"
                            maxLength={24}
                            className="w-full bg-transparent text-sm font-bold text-[#1F3A36] outline-none"
                          />
                        </div>
                      </div>
                      {profileError && (
                        <p className="text-xs font-bold text-[#B83B3B]">{profileError}</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-[#48B8A0] px-3.5 py-1.5 text-xs font-extrabold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingName(false);
                            setProfileError(null);
                          }}
                          className="cursor-pointer rounded-xl border border-[#E5E7E2] px-3.5 py-1.5 text-xs font-bold text-[#5E7671]"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(profile.displayName);
                        setUsernameInput(profile.username);
                        setProfileError(null);
                        setEditingName(true);
                      }}
                      className="mt-2.5 cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7E2] bg-[#FAF9F6] px-3 py-1.5 text-xs font-extrabold text-[#359681] hover:border-[#48B8A0]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah Nama &amp; Username
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E5E7E2]">
                <button
                  type="button"
                  onClick={() => setActiveTab("belajar")}
                  className="btn-harfia cursor-pointer rounded-2xl bg-[#48B8A0] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
                >
                  Lanjut Belajar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCertificate({
                      recipientName: profile.displayName,
                      achievementTitle: `Pejuang Mengaji Harfia (${profile.xp} XP)`,
                      dateText: new Date().toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }),
                    })
                  }
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl border-2 border-[#F5B041] bg-[#FEF5E4] px-5 py-3 text-sm font-extrabold text-[#B9770E]"
                >
                  <Award className="h-4 w-4" />
                  Sertifikat Saya
                </button>
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl border-2 border-[#48B8A0] bg-[#E7F7F3] px-5 py-3 text-sm font-extrabold text-[#2B8270]"
                >
                  <BarChart3 className="h-4 w-4" />
                  Laporan Belajar
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl border-2 border-[#E5E7E2] bg-white px-5 py-3 text-sm font-extrabold text-[#5E7671] shadow-[0_4px_0_#E5E7E2]"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar ke Mode Tamu
                </button>
              </div>
            </div>
          )}

          {/* Tombol Download / Install Aplikasi PWA */}
          <div className="rounded-3xl border-2 border-[#48B8A0]/35 bg-[#E7F7F3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#1F3A36]">
                Pasang Aplikasi Harfia di HP / Laptop
              </h3>
              <p className="text-xs text-[#5E7671] mt-0.5">
                Pasang langsung ke layar utama seperti aplikasi APK tanpa perlu lewat Play Store.
              </p>
            </div>
            <button
              type="button"
              onClick={pwaInstall.triggerInstall}
              className="btn-harfia cursor-pointer shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#48B8A0] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_4px_0_#359681]"
            >
              <Download className="h-4 w-4" />
              Download Aplikasi / APK
            </button>
          </div>

          {/* Panel Misi, Lencana, Liga & Misi Bareng untuk layar HP/Tablet */}
          <div className="lg:hidden">{gamificationWidget}</div>
        </div>
      )}
    </AdaptiveShell>
  );
}
