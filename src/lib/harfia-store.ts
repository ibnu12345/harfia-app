import { BaAccessories } from "@/components/BaMascot";
import { getSupabaseClient } from "./supabase";

export type LevelStatus = "locked" | "unlocked" | "completed";

export interface LevelProgressItem {
  status: LevelStatus;
  stars: number;
}

export interface HarfiaProfile {
  id: string;
  displayName: string;
  username: string;
  harfiaCode: string;
  xp: number;
  streak: number;
  streakFreeze: number;
  hearts: number;
  gems: number;
  league: "Liga Awan" | "Liga Bintang" | "Liga Permata";
  equippedAccessories: BaAccessories;
  unlockedAccessories: string[];
  dailyGoalXp: number;
  activeDates: string[];
  legendaryLevels: number[];
  mistakesIds: string[];
  xpBoostUntil: string | null;
  isGuest: boolean;
}

const GUEST_STORAGE_KEY = "harfia_guest_profile_v1";
const GUEST_PROGRESS_KEY = "harfia_guest_progress_v1";
const GUEST_CHESTS_KEY = "harfia_guest_chests_v1";

export const DEFAULT_GUEST_PROFILE: HarfiaProfile = {
  id: "guest",
  displayName: "Tamu Harfia",
  username: "tamu_harfia",
  harfiaCode: "HRF-TAMU",
  xp: 20,
  streak: 1,
  streakFreeze: 1,
  hearts: 5,
  gems: 50,
  league: "Liga Awan",
  equippedAccessories: { peci: true, glasses: false, lantern: false },
  unlockedAccessories: ["peci"],
  dailyGoalXp: 50,
  activeDates: [],
  legendaryLevels: [],
  mistakesIds: [],
  xpBoostUntil: null,
  isGuest: true,
};

export const DEFAULT_LEVEL_PROGRESS: Record<number, LevelProgressItem> = {
  1: { status: "unlocked", stars: 0 },
  2: { status: "locked", stars: 0 },
  3: { status: "locked", stars: 0 },
  4: { status: "locked", stars: 0 },
  5: { status: "locked", stars: 0 },
  6: { status: "locked", stars: 0 },
  7: { status: "locked", stars: 0 },
  8: { status: "locked", stars: 0 },
};

export function loadGuestProfile(): HarfiaProfile {
  if (typeof window === "undefined") return DEFAULT_GUEST_PROFILE;
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return DEFAULT_GUEST_PROFILE;
    const parsed = JSON.parse(raw) as Partial<HarfiaProfile>;
    return {
      ...DEFAULT_GUEST_PROFILE,
      ...parsed,
      equippedAccessories: {
        ...DEFAULT_GUEST_PROFILE.equippedAccessories,
        ...(parsed.equippedAccessories ?? {}),
      },
      isGuest: true,
    };
  } catch {
    return DEFAULT_GUEST_PROFILE;
  }
}

export function saveGuestProfile(profile: HarfiaProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify({ ...profile, isGuest: true }));
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

export function loadGuestProgress(): Record<number, LevelProgressItem> {
  if (typeof window === "undefined") return DEFAULT_LEVEL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
    if (!raw) return DEFAULT_LEVEL_PROGRESS;
    return { ...DEFAULT_LEVEL_PROGRESS, ...(JSON.parse(raw) as Record<number, LevelProgressItem>) };
  } catch {
    return DEFAULT_LEVEL_PROGRESS;
  }
}

export function saveGuestProgress(progress: Record<number, LevelProgressItem>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

export function loadOpenedChests(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CHESTS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveOpenedChests(chests: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_CHESTS_KEY, JSON.stringify(chests));
  } catch {
    // Abaikan
  }
}

/**
 * Mengambil profil aktif: dari Supabase jika user sudah login,
 * atau dari localStorage jika user memakai Mode Tamu.
 */
export async function fetchActiveProfile(): Promise<HarfiaProfile> {
  const supabase = getSupabaseClient();
  if (!supabase) return loadGuestProfile();

  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return loadGuestProfile();

  const { data, error } = await supabase
    .from("harfia_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    const fallbackName =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Sahabat Harfia";
    const shortId = user.id.replace(/-/g, "").slice(0, 4).toUpperCase();
    const cleanBase = fallbackName.toLowerCase().replace(/[^a-z0-9]/g, "") || "harfia";
    const fallbackUsername = `${cleanBase}_${shortId.toLowerCase()}`;
    const fallbackCode = `HRF-${shortId}`;

    await supabase.from("harfia_profiles").upsert({
      id: user.id,
      display_name: fallbackName,
      username: fallbackUsername,
      harfia_code: fallbackCode,
    });

    return {
      ...DEFAULT_GUEST_PROFILE,
      id: user.id,
      displayName: fallbackName,
      username: fallbackUsername,
      harfiaCode: fallbackCode,
      isGuest: false,
    };
  }

  const shortId = data.id.replace(/-/g, "").slice(0, 4).toUpperCase();
  return {
    id: data.id,
    displayName: data.display_name ?? "Sahabat Harfia",
    username: data.username ?? `harfia_${shortId.toLowerCase()}`,
    harfiaCode: data.harfia_code ?? `HRF-${shortId}`,
    xp: data.xp ?? 0,
    streak: data.streak ?? 1,
    streakFreeze: data.streak_freeze ?? 1,
    hearts: data.hearts ?? 5,
    gems: data.gems ?? 50,
    league: (data.league as HarfiaProfile["league"]) ?? "Liga Awan",
    equippedAccessories: (data.equipped_accessories as BaAccessories) ?? {
      peci: true,
      glasses: false,
      lantern: false,
    },
    unlockedAccessories: (data.unlocked_accessories as string[]) ?? ["peci"],
    dailyGoalXp: data.daily_goal_xp ?? 50,
    activeDates: (data.active_dates as string[]) ?? [],
    legendaryLevels: (data.legendary_levels as number[]) ?? [],
    mistakesIds: (data.mistakes_ids as string[]) ?? [],
    xpBoostUntil: (data.xp_boost_until as string | null) ?? null,
    isGuest: false,
  };
}

/**
 * Menyimpan perubahan profil (kostum, XP, permata, dll.) ke Supabase atau localStorage.
 */
export async function saveProfilePatch(
  current: HarfiaProfile,
  patch: Partial<HarfiaProfile>
): Promise<HarfiaProfile> {
  const updated: HarfiaProfile = { ...current, ...patch };

  if (updated.isGuest) {
    saveGuestProfile(updated);
    return updated;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return updated;

  const { error } = await supabase
    .from("harfia_profiles")
    .update({
      display_name: updated.displayName,
      username: updated.username,
      xp: updated.xp,
      streak: updated.streak,
      streak_freeze: updated.streakFreeze,
      hearts: updated.hearts,
      gems: updated.gems,
      league: updated.league,
      equipped_accessories: updated.equippedAccessories,
      unlocked_accessories: updated.unlockedAccessories,
      daily_goal_xp: updated.dailyGoalXp,
      active_dates: updated.activeDates,
      legendary_levels: updated.legendaryLevels,
      mistakes_ids: updated.mistakesIds,
      xp_boost_until: updated.xpBoostUntil,
      updated_at: new Date().toISOString(),
    })
    .eq("id", updated.id);

  if (error) {
    if (error.code === "23505") {
      throw new Error("Username ini sudah dipakai orang lain. Coba username lain ya!");
    }
    throw new Error("Gagal menyimpan perubahan profil.");
  }

  return updated;
}

export async function fetchLevelProgress(
  profile: HarfiaProfile
): Promise<Record<number, LevelProgressItem>> {
  if (profile.isGuest) return loadGuestProgress();

  const supabase = getSupabaseClient();
  if (!supabase) return loadGuestProgress();

  const { data } = await supabase
    .from("harfia_level_progress")
    .select("level_id, status, stars")
    .eq("user_id", profile.id);

  const merged = { ...DEFAULT_LEVEL_PROGRESS };
  if (data) {
    for (const row of data) {
      merged[row.level_id] = {
        status: (row.status as LevelStatus) ?? "unlocked",
        stars: row.stars ?? 0,
      };
    }
  }
  return merged;
}

export async function saveLevelProgressItem(
  profile: HarfiaProfile,
  levelId: number,
  item: LevelProgressItem,
  allProgress: Record<number, LevelProgressItem>
): Promise<void> {
  if (profile.isGuest) {
    saveGuestProgress(allProgress);
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("harfia_level_progress").upsert(
    {
      user_id: profile.id,
      level_id: levelId,
      status: item.status,
      stars: item.stars,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,level_id" }
  );
}

export async function awardBadge(profile: HarfiaProfile, badgeCode: string): Promise<void> {
  if (profile.isGuest) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("harfia_badges").upsert(
    {
      user_id: profile.id,
      badge_code: badgeCode,
    },
    { onConflict: "user_id,badge_code" }
  );
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isXpBoostActive(profile: HarfiaProfile): boolean {
  if (!profile.xpBoostUntil) return false;
  return new Date(profile.xpBoostUntil).getTime() > Date.now();
}

/**
 * Menghitung pembaruan Streak otomatis & mencatat tanggal belajar hari ini ke kalender.
 */
export function buildDailyStudyPatch(profile: HarfiaProfile): Partial<HarfiaProfile> {
  const today = getTodayDateKey();
  const dates = profile.activeDates ?? [];
  if (dates.includes(today)) {
    return {};
  }

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, "0")}-${String(yesterdayDate.getDate()).padStart(2, "0")}`;

  const hadYesterday = dates.includes(yKey);
  const nextStreak =
    dates.length === 0
      ? Math.max(1, profile.streak)
      : hadYesterday
        ? profile.streak + 1
        : profile.streakFreeze > 0
          ? profile.streak + 1
          : 1;

  const nextFreeze =
    dates.length > 0 && !hadYesterday && profile.streakFreeze > 0
      ? profile.streakFreeze - 1
      : profile.streakFreeze;

  return {
    activeDates: [...dates.slice(-60), today],
    streak: nextStreak,
    streakFreeze: nextFreeze,
  };
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  xp: number;
  league: string;
}

export async function fetchRealLeaderboard(): Promise<LeaderboardEntry[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("harfia_profiles")
    .select("id, display_name, xp, league")
    .order("xp", { ascending: false })
    .limit(8);

  if (!data) return [];
  return data.map((r) => ({
    id: r.id,
    displayName: r.display_name ?? "Sahabat Harfia",
    xp: r.xp ?? 0,
    league: r.league ?? "Liga Awan",
  }));
}
