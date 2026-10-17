import { useEffect, useState } from "react";
import { ThemeContext } from "../lib/theme";
import { readJSON, writeJSON } from "../lib/storage";

const THEME_KEY = "ayo-sholat:theme";
const prefersDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = readJSON(THEME_KEY, null);
    return typeof saved === "boolean" ? saved : prefersDark();
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      // Ikuti OS hanya selama pengguna belum memilih tema secara manual.
      if (readJSON(THEME_KEY, null) === null) {
        setIsDark(event.matches);
      }
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const toggleTheme = () => {
    setIsDark((previous) => {
      const next = !previous;
      writeJSON(THEME_KEY, next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
