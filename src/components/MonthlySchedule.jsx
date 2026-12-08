import { useMemo } from "react";
import { formatShortDay, formatMonthLabel } from "../lib/date";
import { PRAYER_DEFINITIONS } from "../lib/prayer";

const COLUMNS = PRAYER_DEFINITIONS;

export const MonthlySchedule = ({
  days,
  monthKey,
  todayKey,
  status = "success",
  error = null,
  onRetry,
  onShiftMonth,
  onToday,
}) => {
  // "idle" berarti belum ada kota/data; biarkan kosong agar tidak menampilkan
  // status memuat yang tidak pernah selesai saat kota gagal dimuat.
  const isLoading = status === "loading";
  const isError = status === "error";
  const isEmpty = status === "success" && days.length === 0;

  // Tabel dirender ulang hanya saat datanya berubah, bukan setiap detik jam berdetak.
  const table = useMemo(() => {
    if (days.length === 0) return null;

    return (
      <>
        {/* Tabel untuk layar lebar */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-ink-200 dark:border-ink-800">
          <table className="w-full text-sm">
            <caption className="sr-only">Jadwal sholat bulan {formatMonthLabel(monthKey)}</caption>
            <thead className="bg-ink-100 dark:bg-ink-900 text-ink-500 dark:text-ink-200">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium">
                  Tanggal
                </th>
                {COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className="px-3 py-2 text-center font-medium">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const isToday = day.date === todayKey;
                return (
                  <tr
                    key={day.date}
                    aria-current={isToday ? "date" : undefined}
                    className={
                      isToday
                        ? "bg-ink-800 font-medium text-white dark:bg-ink-100 dark:text-ink-800"
                        : "odd:bg-white even:bg-ink-50 dark:odd:bg-ink-800 dark:even:bg-ink-900 text-ink-500 dark:text-ink-200"
                    }
                  >
                    <th scope="row" className="px-3 py-2 text-left whitespace-nowrap font-normal">
                      {formatShortDay(day.date)}
                    </th>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className="px-3 py-2 text-center font-jetbrains tabular-nums">
                        {day[column.key] || "--:--"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Kartu ringkas untuk layar sempit */}
        <ul className="md:hidden flex flex-col gap-3">
          {days.map((day) => {
            const isToday = day.date === todayKey;
            return (
              <li
                key={day.date}
                aria-current={isToday ? "date" : undefined}
                className={`rounded-xl border p-4 ${
                  isToday
                    ? "border-ink-800 bg-ink-800 text-white dark:border-ink-100 dark:bg-ink-100 dark:text-ink-800"
                    : "border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900"
                }`}
              >
                <p className={`font-medium mb-2 ${isToday ? "text-white dark:text-ink-800" : "text-ink-600 dark:text-white"}`}>
                  {formatShortDay(day.date)}
                  {isToday ? " · Hari ini" : ""}
                </p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {COLUMNS.map((column) => (
                    <div key={column.key} className="flex justify-between">
                      <dt className={isToday ? "text-ink-300 dark:text-ink-500" : "text-ink-500 dark:text-ink-300"}>
                        {column.label}
                      </dt>
                      <dd
                        className={`font-jetbrains tabular-nums ${
                          isToday ? "text-white dark:text-ink-800" : "text-ink-600 dark:text-ink-100"
                        }`}
                      >
                        {day[column.key] || "--:--"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      </>
    );
  }, [days, todayKey, monthKey]);

  return (
    <div className="mt-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-medium text-ink-600 dark:text-white">Jadwal {formatMonthLabel(monthKey)}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShiftMonth(-1)}
            className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-ink-500 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-900 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            aria-label="Bulan sebelumnya"
          >
            ‹ Bulan lalu
          </button>
          <button
            type="button"
            onClick={onToday}
            className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-ink-500 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-900 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => onShiftMonth(1)}
            className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-ink-500 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-900 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            aria-label="Bulan berikutnya"
          >
            Bulan depan ›
          </button>
        </div>
      </div>

      {isError && (
        <div
          className="mb-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-red-700 dark:text-red-300"
          role="alert"
        >
          <p>{error || "Gagal memuat jadwal bulan ini."}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}

      {isLoading && days.length === 0 && (
        <p className="text-center text-ink-500 dark:text-ink-300" aria-live="polite">
          Memuat jadwal bulan ini…
        </p>
      )}

      {isEmpty && <p className="text-center text-ink-500 dark:text-ink-300">Jadwal bulan ini belum tersedia.</p>}

      {table}
    </div>
  );
};
