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
        <div className="hidden md:block overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Jadwal sholat bulan {formatMonthLabel(monthKey)}
            </caption>
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium">Tanggal</th>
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
                    className={isToday
                      ? "bg-slate-800 font-medium text-white dark:bg-slate-700 dark:text-white"
                      : "odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900 dark:even:bg-slate-950 text-slate-700 dark:text-slate-300"}
                  >
                    <th scope="row" className="px-3 py-2 text-left whitespace-nowrap font-normal">
                      {formatShortDay(day.date)}
                    </th>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className="px-3 py-2 text-center font-jetbrains">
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
                className={`rounded-lg border p-3 ${
                  isToday
                    ? "border-slate-800 bg-slate-800 text-white dark:border-blue-500 dark:bg-slate-700"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                }`}
              >
                <p className={`font-medium mb-2 ${isToday ? "text-white" : "text-slate-800 dark:text-white"}`}>
                  {formatShortDay(day.date)}{isToday ? " · Hari ini" : ""}
                </p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {COLUMNS.map((column) => (
                    <div key={column.key} className="flex justify-between">
                      <dt className={isToday ? "text-slate-300" : "text-slate-600 dark:text-slate-400"}>{column.label}</dt>
                      <dd className={`font-jetbrains ${isToday ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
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
        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
          Jadwal {formatMonthLabel(monthKey)}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShiftMonth(-1)}
            className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Bulan sebelumnya"
          >
            ‹ Bulan lalu
          </button>
          <button
            type="button"
            onClick={onToday}
            className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => onShiftMonth(1)}
            className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Bulan berikutnya"
          >
            Bulan depan ›
          </button>
        </div>
      </div>

      {isError && (
        <div className="mb-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-red-700 dark:text-red-300" role="alert">
          <p>{error || "Gagal memuat jadwal bulan ini."}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 px-3 py-1.5 rounded-md border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}

      {isLoading && days.length === 0 && (
        <p className="text-center text-slate-600 dark:text-slate-400" aria-live="polite">
          Memuat jadwal bulan ini...
        </p>
      )}

      {isEmpty && (
        <p className="text-center text-slate-600 dark:text-slate-400">
          Jadwal bulan ini belum tersedia.
        </p>
      )}

      {table}
    </div>
  );
};
