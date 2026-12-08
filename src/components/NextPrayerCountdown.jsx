import { formatCountdown } from "../lib/prayer";

/**
 * Momen layar ini: angka hitung mundur sebagai satu elemen terang.
 * Angka besar mono dengan `tabular-nums`, satu aksen emas.
 */
export const NextPrayerCountdown = ({ next, now }) => {
  if (!next) {
    return (
      <div className="my-6 rounded-xl border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-900 px-4 py-3 text-center text-ink-500 dark:text-ink-300">
        Menunggu jadwal sholat berikutnya…
      </div>
    );
  }

  const countdown = formatCountdown(next.at, now);
  const targetLabel = `${next.label}${next.kind === "sunnah" ? " (sunnah)" : ""}${next.dayOffset > 0 ? " besok" : ""}`;

  return (
    <div className="my-6 rounded-xl border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-900 px-4 py-4 text-center">
      {/* Hanya perubahan target yang diumumkan, bukan hitungan per detik. */}
      <p className="sr-only" aria-live="polite">
        Sholat berikutnya: {targetLabel}
      </p>

      <p className="text-ink-500 dark:text-ink-300" aria-hidden="true">
        Menuju{" "}
        <span className="font-medium text-ink-600 dark:text-white">{next.label}</span>
        {next.kind === "sunnah" && (
          <span className="ml-2 text-[11px] leading-3 px-2 py-0.5 rounded-full bg-gold-100 text-gold-800 dark:bg-gold-800 dark:text-gold-100">
            Sunnah
          </span>
        )}
        {next.dayOffset > 0 && <span className="text-ink-400 dark:text-ink-400"> (besok)</span>}
      </p>
      <p
        className="font-jetbrains tabular-nums text-[32px] leading-none mt-2 text-gold-600 dark:text-gold-300"
        aria-hidden="true"
      >
        {countdown ?? "--:--:--"}
      </p>
    </div>
  );
};
