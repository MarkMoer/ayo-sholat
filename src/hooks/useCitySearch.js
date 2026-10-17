import { useEffect, useState } from "react";
import { searchCities } from "../lib/api";

const DEBOUNCE_MS = 300;

export const useCitySearch = (keyword) => {
  const [state, setState] = useState({ results: [], status: "idle", error: null });

  useEffect(() => {
    const query = keyword.trim();
    if (query.length < 2) {
      setState({ results: [], status: "idle", error: null });
      return undefined;
    }

    const controller = new AbortController();
    setState({ results: [], status: "loading", error: null });

    const timer = setTimeout(() => {
      searchCities(query, controller.signal)
        .then((results) => {
          setState({ results, status: results.length ? "success" : "empty", error: null });
        })
        .catch((error) => {
          if (error.name === "AbortError") return;
          setState({ results: [], status: "error", error: error.message });
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [keyword]);

  return state;
};
