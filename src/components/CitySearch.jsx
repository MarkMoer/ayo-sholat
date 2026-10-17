import { useEffect, useId, useRef, useState } from "react";
import { Search, LoaderCircle } from "lucide-react";
import { useCitySearch } from "../hooks/useCitySearch";

export const CitySearch = ({ onSelect }) => {
  const listboxId = useId();
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const { results, status, error } = useCitySearch(keyword);
  const visibleResults = results.slice(0, 8);

  const showPanel = isOpen && keyword.trim().length >= 2;
  const hasListbox = showPanel && visibleResults.length > 0;

  useEffect(() => {
    if (!showPanel) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showPanel]);

  useEffect(() => {
    // Jangan menyorot otomatis: Enter tanpa panah tidak boleh memilih kota pertama.
    setHighlighted(-1);
  }, [results]);

  const choose = (city) => {
    onSelect(city);
    setKeyword("");
    setIsOpen(false);
    setHighlighted(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (visibleResults.length > 0) {
        setIsOpen(true);
        setHighlighted((index) => (index + 1) % visibleResults.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (visibleResults.length > 0) {
        setHighlighted((index) => (index <= 0 ? visibleResults.length - 1 : index - 1));
      }
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (showPanel && highlighted >= 0 && visibleResults[highlighted]) {
        choose(visibleResults[highlighted]);
      } else {
        setIsOpen(true);
      }
    }
  };

  const activeOptionId =
    showPanel && highlighted >= 0 && visibleResults[highlighted]
      ? `${listboxId}-option-${visibleResults[highlighted].id}`
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full md:w-72">
      <label htmlFor={`${listboxId}-input`} className="sr-only">
        Cari kota
      </label>
      <input
        id={`${listboxId}-input`}
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={hasListbox ? listboxId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        placeholder="Cari kota..."
        autoComplete="off"
        value={keyword}
        onChange={(event) => {
          setKeyword(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className="w-full p-2 pl-3 pr-10 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div
        className="pointer-events-none absolute top-2.5 right-3 text-slate-500 dark:text-slate-400"
        aria-hidden="true"
      >
        {status === "loading" ? <LoaderCircle size={18} className="animate-spin" /> : <Search size={18} />}
      </div>

      {showPanel && (
        <div className="absolute z-20 mt-1 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg">
          {visibleResults.length > 0 && (
            <ul id={listboxId} role="listbox" aria-label="Hasil pencarian kota" className="max-h-64 overflow-y-auto py-1">
              {visibleResults.map((city, index) => (
                <li
                  key={city.id}
                  id={`${listboxId}-option-${city.id}`}
                  role="option"
                  aria-selected={index === highlighted}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(city)}
                  onMouseEnter={() => setHighlighted(index)}
                  className={`px-3 py-2 text-sm cursor-pointer ${
                    index === highlighted
                      ? "bg-blue-50 dark:bg-slate-700 text-slate-900 dark:text-white"
                      : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {city.lokasi}
                </li>
              ))}
            </ul>
          )}

          {status === "loading" && (
            <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              Mencari kota...
            </p>
          )}

          {status === "empty" && (
            <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              Kota tidak ditemukan.
            </p>
          )}

          {status === "error" && (
            <p className="px-3 py-2 text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
