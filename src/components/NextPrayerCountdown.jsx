import { formatCountdown } from "../lib/prayer";

export const NextPrayerCountdown = ({ next, now }) => {
  if (!next) {
    return (
      <div className="my-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-center text-slate-600 dark:text-slate-400">
        Menunggu jadwal sholat berikutnya...
      </div>
    );
  }

  const countdown = formatCountdown(next.at, now);
  const targetLabel = `${next.label}${next.kind === "sunnah" ? " (sunnah)" : ""}${
    next.dayOffset > 0 ? " besok" : ""
  }`;

  return (
    <div className="my-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3">
      {/* Hanya perubahan target yang diumumkan, bukan hitungan per detik. */}
      <p className="sr-only" aria-live="polite">
        Sholat berikutnya: {targetLabel}
      </p>

      <p className="text-center text-slate-700 dark:text-slate-300" aria-hidden="true">
        Menuju{" "}
        <span className="font-semibold text-slate-900 dark:text-white">{next.label}</span>
        {next.kind === "sunnah" && (
          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200">
            Sunnah
          </span>
        )}
        {next.dayOffset > 0 && <span className="text-slate-500 dark:text-slate-400"> (besok)</span>}
      </p>
      <p
        className="text-center font-jetbrains text-2xl mt-1 text-blue-600 dark:text-blue-400"
        aria-hidden="true"
      >
        {countdown ?? "--:--:--"}
      </p>
    </div>
  );
};
