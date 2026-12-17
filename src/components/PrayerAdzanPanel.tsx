"use client";

import React, { useEffect, useState } from "react";
import { Bell, BellRing, Clock, MapPin, Volume2, Loader2, Compass, BookOpen } from "lucide-react";
import { playQariAudio } from "@/lib/audio";
import { QiblaCompass, TasbihCounter, WorshipGuide } from "@/components/WorshipExtras";

interface PrayerTimes {
  imsak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

const DEFAULT_PRAYERS: PrayerTimes = {
  imsak: "04:05",
  subuh: "04:15",
  dzuhur: "11:48",
  ashar: "15:10",
  maghrib: "17:58",
  isya: "19:12",
};

const PRAYER_LOC_KEY = "harfia_prayer_location_v1";
const ADZAN_ENABLED_KEY = "harfia_adzan_auto_v1";
const ADZAN_AUDIO_URL = "https://www.islamcan.com/audio/adhan/azan1.mp3";

export function PrayerAdzanPanel() {
  const [worshipSubTab, setWorshipSubTab] = useState<
    "jadwal" | "kiblat" | "panduan" | "tasbih"
  >("jadwal");
  const [provinces, setProvinces] = useState<string[]>(["DKI Jakarta", "Jawa Barat", "Jawa Tengah", "Jawa Timur"]);
  const [cities, setCities] = useState<string[]>(["Kota Jakarta"]);
  const [selectedProvince, setSelectedProvince] = useState("DKI Jakarta");
  const [selectedCity, setSelectedCity] = useState("Kota Jakarta");
  const [prayers, setPrayers] = useState<PrayerTimes>(DEFAULT_PRAYERS);
  const [loading, setLoading] = useState(false);
  const [autoAdzan, setAutoAdzan] = useState(true);
  const [nowText, setNowText] = useState("");
  const [lastTriggeredMinute, setLastTriggeredMinute] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedLoc = window.localStorage.getItem(PRAYER_LOC_KEY);
        if (savedLoc) {
          const parsed = JSON.parse(savedLoc) as { province?: string; city?: string };
          if (parsed.province) setSelectedProvince(parsed.province);
          if (parsed.city) setSelectedCity(parsed.city);
        }
        const savedAdzan = window.localStorage.getItem(ADZAN_ENABLED_KEY);
        if (savedAdzan !== null) setAutoAdzan(savedAdzan === "true");
      } catch {
        // Abaikan
      }
    }

    fetch("https://equran.id/api/v2/shalat/provinsi")
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          setProvinces(json.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(
      `https://equran.id/api/v2/shalat/kabkota?provinsi=${encodeURIComponent(
        selectedProvince
      )}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          setCities(json.data);
          if (!json.data.includes(selectedCity)) {
            setSelectedCity(json.data[0]);
          }
        }
      })
      .catch(() => {});
  }, [selectedProvince, selectedCity]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        PRAYER_LOC_KEY,
        JSON.stringify({ province: selectedProvince, city: selectedCity })
      );
    }

    const now = new Date();
    const bulan = now.getMonth() + 1;
    const tahun = now.getFullYear();
    const hari = now.getDate();

    setLoading(true);
    fetch(
      `https://equran.id/api/v2/shalat?provinsi=${encodeURIComponent(
        selectedProvince
      )}&kabkota=${encodeURIComponent(selectedCity)}&bulan=${bulan}&tahun=${tahun}`
    )
      .then((r) => r.json())
      .then((json) => {
        const jadwalList = json?.data?.jadwal;
        if (Array.isArray(jadwalList) && jadwalList.length > 0) {
          const today =
            jadwalList.find((j: { tanggal: number }) => j.tanggal === hari) ??
            jadwalList[0];
          if (today) {
            setPrayers({
              imsak: today.imsak ?? DEFAULT_PRAYERS.imsak,
              subuh: today.subuh ?? DEFAULT_PRAYERS.subuh,
              dzuhur: today.dzuhur ?? DEFAULT_PRAYERS.dzuhur,
              ashar: today.ashar ?? DEFAULT_PRAYERS.ashar,
              maghrib: today.maghrib ?? DEFAULT_PRAYERS.maghrib,
              isya: today.isya ?? DEFAULT_PRAYERS.isya,
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedProvince, selectedCity]);

  // Jam real-time & cek waktu adzan otomatis
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const hhmm = `${hh}:${mm}`;
      setNowText(`${hh}:${mm}:${String(d.getSeconds()).padStart(2, "0")}`);

      if (autoAdzan && lastTriggeredMinute !== hhmm) {
        const entries: [string, string][] = [
          ["Subuh", prayers.subuh],
          ["Dzuhur", prayers.dzuhur],
          ["Ashar", prayers.ashar],
          ["Maghrib", prayers.maghrib],
          ["Isya", prayers.isya],
        ];
        const match = entries.find(([, time]) => time === hhmm);
        if (match) {
          setLastTriggeredMinute(hhmm);
          playQariAudio(
            ADZAN_AUDIO_URL,
            `Allahu Akbar Allahu Akbar. Telah masuk waktu sholat ${match[0]}`,
            1,
            `Adzan ${match[0]} (${selectedCity})`
          );
          if (
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
          ) {
            new Notification(`Waktunya Sholat ${match[0]}!`, {
              body: `Untuk wilayah ${selectedCity} (${hhmm})`,
              icon: "/icons/icon-192x192.png",
            });
          }
        }
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [autoAdzan, prayers, selectedCity, lastTriggeredMinute]);

  const toggleAutoAdzan = async () => {
    const next = !autoAdzan;
    setAutoAdzan(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ADZAN_ENABLED_KEY, next ? "true" : "false");
    }
    if (
      next &&
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Abaikan
      }
    }
  };

  const playTestAdzan = () => {
    playQariAudio(
      ADZAN_AUDIO_URL,
      "Allahu Akbar, Allahu Akbar. Asyhadu alla ilaha illallah.",
      1,
      "Kumandang Adzan"
    );
  };

  const prayerRows = [
    { name: "Imsak", time: prayers.imsak },
    { name: "Subuh", time: prayers.subuh },
    { name: "Dzuhur", time: prayers.dzuhur },
    { name: "Ashar", time: prayers.ashar },
    { name: "Maghrib", time: prayers.maghrib },
    { name: "Isya", time: prayers.isya },
  ];

  return (
    <div className="space-y-6">
      {/* Header Jadwal Sholat */}
      <div className="rounded-3xl bg-[#48B8A0] p-5 text-white shadow-[0_5px_0_#359681] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
            <Clock className="h-3.5 w-3.5" />
            Jadwal Sholat Resmi Kemenag RI
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold">
            Waktu Sholat &amp; Adzan
          </h1>
          <p className="text-xs sm:text-sm text-white/95 mt-0.5">
            {selectedCity}, {selectedProvince}
          </p>
        </div>
        <div className="rounded-2xl bg-white/20 px-4 py-2.5 text-center shrink-0">
          <p className="text-[11px] font-bold">Jam Sekarang</p>
          <p className="text-lg font-extrabold tracking-wider">{nowText || "--:--"}</p>
        </div>
      </div>

      {/* Sub-Menu Ibadah: Jadwal, Kiblat, Panduan Wudhu/Sholat, Tasbih */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "jadwal", label: "Jadwal & Adzan", icon: Clock },
          { id: "kiblat", label: "Arah Kiblat", icon: Compass },
          { id: "panduan", label: "Wudhu & Sholat", icon: BookOpen },
          { id: "tasbih", label: "Tasbih Digital", icon: Bell },
        ].map((t) => {
          const Icon = t.icon;
          const active = worshipSubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setWorshipSubTab(t.id as typeof worshipSubTab)}
              className={`btn-harfia cursor-pointer inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
                active
                  ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                  : "bg-white border-[#E5E7E2] text-[#5E7671]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {worshipSubTab === "kiblat" ? (
        <QiblaCompass />
      ) : worshipSubTab === "panduan" ? (
        <WorshipGuide />
      ) : worshipSubTab === "tasbih" ? (
        <TasbihCounter />
      ) : (
        <>
          {/* Pilih Wilayah */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#359681] uppercase">
          <MapPin className="h-4 w-4" />
          Pilih Wilayah Anda
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="provinsi" className="block text-xs font-bold text-[#5E7671] mb-1">
              Provinsi
            </label>
            <select
              id="provinsi"
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1F3A36] outline-none focus:border-[#48B8A0]"
            >
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="kota" className="block text-xs font-bold text-[#5E7671] mb-1">
              Kabupaten / Kota
            </label>
            <select
              id="kota"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1F3A36] outline-none focus:border-[#48B8A0]"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pengaturan Adzan Otomatis */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E7E2]">
          <button
            type="button"
            onClick={toggleAutoAdzan}
            className={`btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold ${
              autoAdzan
                ? "bg-[#E7F7F3] border-[#48B8A0] text-[#2B8270]"
                : "bg-[#FAF9F6] border-[#E5E7E2] text-[#5E7671]"
            }`}
          >
            {autoAdzan ? <BellRing className="h-4 w-4 text-[#48B8A0]" /> : <Bell className="h-4 w-4" />}
            {autoAdzan ? "Suara Adzan Otomatis: Aktif" : "Suara Adzan Otomatis: Mati"}
          </button>

          <button
            type="button"
            onClick={playTestAdzan}
            className="btn-harfia cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-[#F5B041] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#D48E1D]"
          >
            <Volume2 className="h-4 w-4" />
            Tes Bunyi Adzan
          </button>
        </div>
      </div>

      {/* Tabel Waktu Sholat Hari Ini */}
      <div className="rounded-3xl border-2 border-[#E5E7E2] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#1F3A36]">
            Jadwal Sholat Hari Ini
          </h2>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-[#48B8A0]" />}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {prayerRows.map((row) => (
            <div
              key={row.name}
              className="rounded-2xl border-2 border-[#E5E7E2] bg-[#FAF9F6] p-4 text-center"
            >
              <p className="text-xs font-extrabold text-[#5E7671]">{row.name}</p>
              <p className="mt-1 text-xl font-extrabold text-[#359681]">{row.time}</p>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#5E7671] leading-relaxed pt-1">
          💡 <strong>Tips:</strong> Pasang Harfia ke layar utama HP (*Install Aplikasi*) dan aktifkan notifikasi agar pengingat &amp; adzan berbunyi saat aplikasi dibuka pada waktunya.
        </p>
      </div>
        </>
      )}
    </div>
  );
}
