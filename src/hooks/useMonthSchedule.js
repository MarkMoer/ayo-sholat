import { useCallback, useEffect, useState } from "react";
import { fetchMonthSchedule, invalidateMonthSchedule } from "../lib/api";

const cache = new Map();
const CACHE_LIMIT = 12;

const readCache = (key) => cache.get(key) || null;

const writeCache = (key, value) => {
  if (cache.size >= CACHE_LIMIT) {
    cache.delete(cache.keys().next().value);
  }
  cache.set(key, value);
};

const EMPTY_STATE = { key: null, days: [], status: "idle", error: null };
// Referensi tetap agar prop `days` tidak berubah identitas saat masih memuat.
const NO_DAYS = [];

export const useMonthSchedule = (cityId, monthKey) => {
  const cacheKey = cityId && monthKey ? `${cityId}:${monthKey}` : null;
  const [retryToken, setRetryToken] = useState(0);
  const [state, setState] = useState(EMPTY_STATE);

  useEffect(() => {
    if (!cacheKey) {
      setState(EMPTY_STATE);
      return undefined;
    }

    const cached = readCache(cacheKey);
    if (cached) {
      setState({ key: cacheKey, days: cached, status: "success", error: null });
      return undefined;
    }

    const controller = new AbortController();
    const [year, month] = monthKey.split("-").map(Number);

    setState({ key: cacheKey, days: [], status: "loading", error: null });

    fetchMonthSchedule(cityId, year, month, controller.signal)
      .then((days) => {
        writeCache(cacheKey, days);
        setState({ key: cacheKey, days, status: "success", error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({ key: cacheKey, days: [], status: "error", error: error.message });
      });

    return () => controller.abort();
  }, [cacheKey, cityId, monthKey, retryToken]);

  const reload = useCallback(() => {
    if (!cacheKey) return;

    const [year, month] = monthKey.split("-").map(Number);
    cache.delete(cacheKey);
    invalidateMonthSchedule(cityId, year, month);
    setRetryToken((token) => token + 1);
  }, [cacheKey, cityId, monthKey]);

  const isCurrent = state.key === cacheKey;

  return {
    days: isCurrent ? state.days : NO_DAYS,
    status: isCurrent ? state.status : "loading",
    error: isCurrent ? state.error : null,
    reload,
  };
};
