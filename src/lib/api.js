const DEFAULT_BASE_URL = "https://api.myquran.com";

const BASE_URL = (import.meta.env.VITE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");

const CACHE_LIMIT = 12;
const monthCache = new Map();

// ------------------------------------------------------------------
// Cache persisten (localStorage)
//
// Jadwal sebulannya tidak berubah setelah terbit, jadi aman disimpan
// agar aplikasi tetap bisa dibuka saat API tidak terjangkau. Batas
// jumlah entri disamakan dengan cache memori (12 bulan terakhir)
// supaya quota localStorage tidak membengkak. Nilai disimpan bersama
// stempel `savedAt` agar entri yang umurnya melewati batas bisa dibuang.
// ------------------------------------------------------------------

const PERSISTED_CACHE_LIMIT = 12;
const PERSISTED_KEY_PREFIX = "ayo-sholat:schedule:";

const getStorage = () => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

const persistKey = (cityId, monthKey) => `${PERSISTED_KEY_PREFIX}${cityId}:${monthKey}`;

const readPersisted = (cityId, monthKey) => {
  const storage = getStorage();
  if (!storage) return null;

  const raw = storage.getItem(persistKey(cityId, monthKey));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.days)) return null;
    return { days: parsed.days, savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : 0 };
  } catch {
    return null;
  }
};

const writePersisted = (cityId, monthKey, days) => {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(persistKey(cityId, monthKey), JSON.stringify({ days, savedAt: Date.now() }));
    enforcePersistedLimit(storage);
  } catch {
    // Storage bisa penuh atau diblokir (mode privat); abaikan agar UI tetap jalan.
  }
};

const enforcePersistedLimit = (storage) => {
  const keys = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key && key.startsWith(PERSISTED_KEY_PREFIX)) keys.push(key);
  }

  if (keys.length <= PERSISTED_CACHE_LIMIT) return;

  const withAge = keys.map((key) => {
    let savedAt = 0;
    try {
      const parsed = JSON.parse(storage.getItem(key) || "null");
      savedAt = typeof parsed?.savedAt === "number" ? parsed.savedAt : 0;
    } catch {
      savedAt = 0;
    }
    return { key, savedAt };
  });

  withAge.sort((a, b) => a.savedAt - b.savedAt);
  const overflow = withAge.length - PERSISTED_CACHE_LIMIT;
  for (let index = 0; index < overflow; index += 1) {
    storage.removeItem(withAge[index].key);
  }
};

const pad2 = (value) => String(value).padStart(2, "0");

const remember = (key, value) => {
  if (monthCache.size >= CACHE_LIMIT) {
    monthCache.delete(monthCache.keys().next().value);
  }
  monthCache.set(key, value);
};

const request = async (path, signal, { allowNotFound = false } = {}) => {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Tidak dapat terhubung ke server jadwal sholat. Periksa koneksi internet.");
  }

  // Pencarian tanpa hasil bisa dikembalikan sebagai 404; itu bukan kegagalan.
  if (allowNotFound && response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Server jadwal sholat mengembalikan error ${response.status}.`);
  }

  try {
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Respons server jadwal sholat tidak valid.");
  }
};

export const searchCities = async (keyword, signal) => {
  const query = keyword.trim().toLowerCase();
  if (!query) return [];

  const payload = await request(`/v2/sholat/kota/cari/${encodeURIComponent(query)}`, signal, { allowNotFound: true });

  // API mengembalikan status false saat tidak ada hasil; itu bukan error jaringan.
  if (!payload?.status || !Array.isArray(payload.data)) return [];

  return payload.data.map((city) => ({ id: String(city.id), lokasi: city.lokasi }));
};

const monthPath = (cityId, year, month) => `/v2/sholat/jadwal/${cityId}/${year}/${pad2(month)}`;

export const fetchMonthSchedule = async (cityId, year, month, signal) => {
  const monthKey = `${year}-${pad2(month)}`;
  const cacheKey = `${cityId}:${monthKey}`;
  const cached = monthCache.get(cacheKey);
  if (cached) return cached;

  // Belum pernah diambil sesi ini tapi tersimpan dari kunjungan sebelumnya.
  const persisted = readPersisted(cityId, monthKey);
  if (persisted) {
    remember(cacheKey, persisted.days);
    return persisted.days;
  }

  const payload = await request(monthPath(cityId, year, month), signal);
  const days = Array.isArray(payload?.data?.jadwal) ? payload.data.jadwal : [];

  if (!payload?.status || days.length === 0) {
    throw new Error("Jadwal bulan ini tidak tersedia untuk kota tersebut.");
  }

  remember(cacheKey, days);
  writePersisted(cityId, monthKey, days);
  return days;
};

export const invalidateMonthSchedule = (cityId, year, month) => {
  const monthKey = `${year}-${pad2(month)}`;
  monthCache.delete(`${cityId}:${monthKey}`);

  try {
    getStorage()?.removeItem(persistKey(cityId, monthKey));
  } catch {
    // Abaikan storage yang diblokir.
  }
};
