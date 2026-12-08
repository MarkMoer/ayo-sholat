import { Github } from "lucide-react";
import { CitySearch } from "./CitySearch";
import { ThemeToggle } from "./ThemeToggle";

export const Header = ({ onSelectCity }) => (
  <header className="sticky top-0 z-10 border-b border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-800">
    <div className="container mx-auto flex flex-col md:flex-row py-3 px-4 md:px-6 justify-between gap-3 items-stretch md:items-center">
      <a
        href="/"
        className="font-medium text-ink-600 dark:text-white text-[18px] leading-none text-center md:text-left"
      >
        emefka
      </a>
      <nav aria-label="Alat aplikasi" className="flex w-full md:w-auto gap-2 md:gap-3 items-center">
        <CitySearch onSelect={onSelectCity} />
        <ThemeToggle />
        <a
          href="https://github.com/MarkMoer/ayo-sholat"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 shrink-0 rounded-lg border border-ink-200 dark:border-ink-700 hover:bg-ink-100 dark:hover:bg-ink-700 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          aria-label="Repositori GitHub"
          title="Repositori GitHub"
        >
          <Github size={18} aria-hidden="true" className="text-ink-500 dark:text-ink-200" />
        </a>
      </nav>
    </div>
  </header>
);
