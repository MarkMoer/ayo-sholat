import { Sun, Moon } from "lucide-react";
import { useTheme } from "../lib/theme";

export const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      aria-pressed={isDark}
      aria-label={isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
      title={isDark ? "Tema terang" : "Tema gelap"}
    >
      {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
};
