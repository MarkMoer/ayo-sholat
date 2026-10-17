import { Github } from "lucide-react";
import { CitySearch } from "./CitySearch";
import { ThemeToggle } from "./ThemeToggle";

export const Header = ({ onSelectCity }) => (
  <header className="sticky top-0 z-10 border-b bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm">
    <div className="container mx-auto flex flex-col md:flex-row py-3 px-4 md:px-6 justify-between gap-3 items-center">
      <a href="/" className="font-bold text-slate-800 dark:text-white text-xl">
        emefka
      </a>
      <nav aria-label="Alat aplikasi" className="flex w-full md:w-auto gap-3 items-center">
        <CitySearch onSelect={onSelectCity} />
        <ThemeToggle />
        <a
          href="https://github.com/MarkMoer/ayo-sholat"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Repositori GitHub"
          title="Repositori GitHub"
        >
          <Github size={20} aria-hidden="true" className="text-slate-800 dark:text-white" />
        </a>
      </nav>
    </div>
  </header>
);
