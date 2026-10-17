export const PrayerCard = ({ entry, isActive }) => {
  return (
    <li
      aria-current={isActive ? "time" : undefined}
      className={`flex flex-row justify-between items-center p-3 rounded-lg border transition-all
        ${isActive
          ? "bg-slate-800 border-slate-700 dark:bg-white dark:border-slate-200"
          : "bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800"
        }`}
    >
      <div className="flex items-center gap-2">
        <h3 className={`text-lg font-medium ${isActive ? "text-white dark:text-slate-900" : "text-slate-800 dark:text-white"}`}>
          {entry.label}
        </h3>
        {entry.kind === "sunnah" && (
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            isActive
              ? "bg-slate-700 text-slate-100 dark:bg-slate-100 dark:text-slate-700"
              : "bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200"
          }`}>
            Sunnah
          </span>
        )}
        {entry.kind === "info" && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            Info
          </span>
        )}
      </div>
      <div className={`rounded-xl px-4 py-2 ${isActive ? "bg-slate-700 dark:bg-slate-100" : "bg-slate-100 dark:bg-slate-800"}`}>
        <p className={`text-end text-lg font-jetbrains ${isActive ? "text-slate-100 dark:text-slate-800" : "text-slate-800 dark:text-slate-200"}`}>
          {entry.time || "--:--"}
        </p>
      </div>
    </li>
  );
};
