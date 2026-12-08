import { useCallback, useEffect, useRef, useState } from "react";
import { searchCities } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";

const CITY_KEY = "ayo-sholat:city";
const DEFAULT_KEYWORD = "gresik";

const loadSavedCity = () => {
  const saved = readJSON(CITY_KEY, null);
  if (saved && saved.id && saved.lokasi) {
    return { id: String(saved.id), lokasi: saved.lokasi };
  }
  return { id: null, lokasi: "Gresik" };
};

export const useCity = () => {
  const [city, setCity] = useState(loadSavedCity);
  const [status, setStatus] = useState(city.id ? "success" : "loading");
  const [error, setError] = useState(null);
  const controllerRef = useRef(null);

  const resolveDefault = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setStatus("loading");
    setError(null);

    try {
      const results = await searchCities(DEFAULT_KEYWORD, controller.signal);
      if (results.length === 0) {
        throw new Error("Kota default tidak ditemukan. Silakan cari kota secara manual.");
      }
      setCity(results[0]);
      writeJSON(CITY_KEY, results[0]);
      setStatus("success");
    } catch (caught) {
      if (caught.name === "AbortError") return;
      setStatus("error");
      setError(caught.message);
    }
  }, []);

  useEffect(() => {
    if (city.id) return undefined;
    resolveDefault();
    return () => controllerRef.current?.abort();
  }, [city.id, resolveDefault]);

  const selectCity = useCallback((selected) => {
    controllerRef.current?.abort();
    setCity({ id: String(selected.id), lokasi: selected.lokasi });
    writeJSON(CITY_KEY, selected);
    setStatus("success");
    setError(null);
  }, []);

  const reload = useCallback(() => {
    if (city.id) {
      setStatus("success");
      setError(null);
      return;
    }
    resolveDefault();
  }, [city.id, resolveDefault]);

  return { city, status, error, selectCity, reload };
};
