const DEFAULT_BASE_URL = "https://api.myquran.com";

const BASE_URL = (import.meta.env.VITE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");

const CACHE_LIMIT = 12;
const monthCache = new Map();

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

  const payload = await request(
    `/v2/sholat/kota/cari/${encodeURIComponent(query)}`,
    signal,
    { allowNotFound: true },
  );

  // API mengembalikan status false saat tidak ada hasil; itu bukan error jaringan.
  if (!payload?.status || !Array.isArray(payload.data)) return [];

  return payload.data.map((city) => ({ id: String(city.id), lokasi: city.lokasi }));
};

const monthPath = (cityId, year, month) =>
  `/v2/sholat/jadwal/${cityId}/${year}/${pad2(month)}`;

export const fetchMonthSchedule = async (cityId, year, month, signal) => {
  const cacheKey = `${cityId}:${year}-${pad2(month)}`;
  const cached = monthCache.get(cacheKey);
  if (cached) return cached;

  const payload = await request(monthPath(cityId, year, month), signal);
  const days = Array.isArray(payload?.data?.jadwal) ? payload.data.jadwal : [];

  if (!payload?.status || days.length === 0) {
    throw new Error("Jadwal bulan ini tidak tersedia untuk kota tersebut.");
  }

  remember(cacheKey, days);
  return days;
};

export const invalidateMonthSchedule = (cityId, year, month) => {
  monthCache.delete(`${cityId}:${year}-${pad2(month)}`);
};
