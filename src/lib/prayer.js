export const PRAYER_DEFINITIONS = [
  { key: "imsak", label: "Imsak", kind: "info" },
  { key: "subuh", label: "Subuh", kind: "prayer" },
  { key: "terbit", label: "Terbit", kind: "info" },
  { key: "dhuha", label: "Dhuha", kind: "sunnah" },
  { key: "dzuhur", label: "Dzuhur", kind: "prayer" },
  { key: "ashar", label: "Ashar", kind: "prayer" },
  { key: "maghrib", label: "Maghrib", kind: "prayer" },
  { key: "isya", label: "Isya", kind: "prayer" },
];

// Waktu yang ikut disorot sebagai penanda aktif dan target hitung mundur.
// Dhuha termasuk (sunnah), sedangkan Imsak/Terbit hanya informasi.
const trackedOnly = (entries) =>
  (entries || []).filter((entry) => entry.kind !== "info");

export const parseTime = (time) => {
  if (typeof time !== "string") return null;

  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
};

// Semua waktu ditampilkan di daftar harian (termasuk Imsak/Terbit sebagai info).
// Logika aktif/berikutnya menyaring `kind: "info"` sendiri lewat `trackedOnly`.
export const buildEntries = (day) => {
  if (!day) return [];

  return PRAYER_DEFINITIONS.map((definition) => ({
    ...definition,
    time: day[definition.key] || null,
    minutes: parseTime(day[definition.key]),
  })).filter((entry) => entry.minutes !== null);
};

export const getActivePrayer = (entries, now) => {
  const tracked = trackedOnly(entries);
  if (tracked.length === 0) return null;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  for (let index = tracked.length - 1; index >= 0; index -= 1) {
    if (tracked[index].minutes <= currentMinutes) return tracked[index];
  }

  // Sebelum Subuh, pengguna masih berada dalam rentang Isya malam sebelumnya.
  return tracked.find((entry) => entry.key === "isya") || null;
};

export const getNextPrayer = (entries, tomorrowDay, now) => {
  const tracked = trackedOnly(entries);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const upcoming = tracked.find((entry) => entry.minutes > currentMinutes);

  if (upcoming) {
    const at = new Date(now);
    at.setHours(Math.floor(upcoming.minutes / 60), upcoming.minutes % 60, 0, 0);
    return { ...upcoming, at, dayOffset: 0 };
  }

  const subuhMinutes = parseTime(tomorrowDay?.subuh);
  const at = new Date(now);
  at.setDate(at.getDate() + 1);

  if (subuhMinutes !== null) {
    at.setHours(Math.floor(subuhMinutes / 60), subuhMinutes % 60, 0, 0);
  }

  return {
    key: "subuh",
    label: "Subuh",
    kind: "prayer",
    time: tomorrowDay?.subuh || null,
    minutes: subuhMinutes,
    at: subuhMinutes === null ? null : at,
    dayOffset: 1,
  };
};

export const formatCountdown = (target, now) => {
  if (!target) return null;

  const remaining = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
};
