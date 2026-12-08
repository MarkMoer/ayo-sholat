import { Sun, Moon } from "lucide-react";
import { useTheme } from "../lib/theme";

export const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-ink-100 dark:bg-ink-900 text-ink-600 dark:text-ink-100 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
      aria-pressed={isDark}
      aria-label={isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
      title={isDark ? "Tema terang" : "Tema gelap"}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
};
