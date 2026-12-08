export const PrayerCard = ({ entry, isActive }) => {
  return (
    <li
      aria-current={isActive ? "time" : undefined}
      className={`flex flex-row justify-between items-center px-4 py-3 rounded-xl border ease-unslop transition-colors duration-150
        ${
          isActive
            ? "bg-ink-800 border-ink-700 dark:bg-ink-100 dark:border-ink-200"
            : "bg-white border-ink-200 hover:bg-ink-50 dark:bg-ink-900 dark:border-ink-800 dark:hover:bg-ink-800"
        }`}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={`block h-1.5 w-1.5 rounded-full ${
            isActive ? "bg-gold-500 dark:bg-gold-600" : "bg-transparent"
          }`}
        />
        <h3
          className={`text-[15px] leading-5 font-medium ${
            isActive ? "text-white dark:text-ink-800" : "text-ink-600 dark:text-white"
          }`}
        >
          {entry.label}
        </h3>
        {entry.kind === "sunnah" && (
          <span
            className={`text-[11px] leading-3 px-2 py-0.5 rounded-full ${
              isActive
                ? "bg-gold-100 text-gold-800 dark:bg-gold-100 dark:text-gold-800"
                : "bg-gold-100 text-gold-800 dark:bg-gold-800 dark:text-gold-100"
            }`}
          >
            Sunnah
          </span>
        )}
        {entry.kind === "info" && (
          <span className="text-[11px] leading-3 px-2 py-0.5 rounded-full bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300">
            Info
          </span>
        )}
      </div>
      <div
        className={`rounded-lg px-3 py-1.5 ${
          isActive ? "bg-ink-700 dark:bg-ink-800" : "bg-ink-100 dark:bg-ink-800"
        }`}
      >
        <p
          className={`text-end tabular-nums text-[15px] leading-5 font-jetbrains ${
            isActive ? "text-white dark:text-white" : "text-ink-600 dark:text-ink-200"
          }`}
        >
          {entry.time || "--:--"}
        </p>
      </div>
    </li>
  );
};
