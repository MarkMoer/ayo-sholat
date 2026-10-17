import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { PrayerList } from "./components/PrayerList";
import { PrayerListSkeleton } from "./components/PrayerListSkeleton";
import { NextPrayerCountdown } from "./components/NextPrayerCountdown";
import { MonthlySchedule } from "./components/MonthlySchedule";
import { Quote } from "./components/Quote";
import { TechBadges } from "./components/TechBadges";
import { Footer } from "./components/Footer";
import { useClock } from "./hooks/useClock";
import { useCity } from "./hooks/useCity";
import { useMonthSchedule } from "./hooks/useMonthSchedule";
import {
  addDays,
  formatClock,
  formatLongDate,
  monthKeyOf,
  shiftMonth,
  toDayKey,
} from "./lib/date";
import { buildEntries, getActivePrayer, getNextPrayer } from "./lib/prayer";

export const Home = () => {
  const clock = useClock();
  const todayKey = toDayKey(clock);
  const currentMonthKey = monthKeyOf(todayKey);

  const { city, status: cityStatus, error: cityError, selectCity, reload: reloadCity } = useCity();
  const [viewMonth, setViewMonth] = useState(currentMonthKey);

  // Saat hari berganti bulan, ikuti bulan berjalan.
  useEffect(() => {
    setViewMonth(currentMonthKey);
  }, [currentMonthKey]);

  const currentMonth = useMonthSchedule(city.id, currentMonthKey);
  // Hindari request ganda saat bulan yang dilihat sama dengan bulan berjalan.
  const otherMonth = useMonthSchedule(
    viewMonth === currentMonthKey ? null : city.id,
    viewMonth,
  );
  const viewedMonth = viewMonth === currentMonthKey ? currentMonth : otherMonth;

  const tomorrowKey = addDays(todayKey, 1);
  const tomorrowMonthKey = monthKeyOf(tomorrowKey);
  // Di hari terakhir bulan, Subuh "besok" ada di data bulan berikutnya.
  const needsNextMonth = tomorrowMonthKey !== currentMonthKey;
  // Bila bulan yang sedang dilihat memang bulan depan, datanya sudah diambil `otherMonth`.
  const nextMonthCoveredByView = viewMonth === tomorrowMonthKey;
  const nextMonth = useMonthSchedule(
    needsNextMonth && !nextMonthCoveredByView ? city.id : null,
    tomorrowMonthKey,
  );
  const nextMonthDays = nextMonthCoveredByView ? otherMonth.days : nextMonth.days;

  const dayMap = useMemo(() => {
    const map = new Map();
    currentMonth.days.forEach((day) => map.set(day.date, day));
    return map;
  }, [currentMonth.days]);

  const todayDay = dayMap.get(todayKey) || null;
  const tomorrowDay =
    dayMap.get(tomorrowKey) ||
    (needsNextMonth ? nextMonthDays.find((day) => day.date === tomorrowKey) : null) ||
    null;
  const entries = useMemo(() => buildEntries(todayDay), [todayDay]);
  const active = getActivePrayer(entries, clock);
  const next = entries.length > 0 ? getNextPrayer(entries, tomorrowDay, clock) : null;

  const hasData = entries.length > 0;
  const isCityError = cityStatus === "error";
  const isScheduleError = currentMonth.status === "error";
  // Skeleton hanya untuk pemuatan awal. Saat berganti bulan, data bulan berikutnya
  // biasanya sudah diambil untuk jadwal "besok", jadi peralihannya singkat.
  const isLoading = !isCityError && !isScheduleError && !hasData && currentMonth.status !== "success";
  const errorMessage = cityError || currentMonth.error;

  const retry = () => {
    if (isCityError) reloadCity();
    else currentMonth.reload();
  };

  // Callback stabil agar navigasi bulan tidak dibuat ulang setiap render.
  const shiftViewMonth = useCallback(
    (amount) => setViewMonth((current) => shiftMonth(current, amount)),
    [],
  );
  const showCurrentMonth = useCallback(() => setViewMonth(currentMonthKey), [currentMonthKey]);

  // Error bulan berjalan sudah diumumkan banner utama; jangan ulangi di tabel
  // agar screen reader tidak mengumumkan alert yang sama dua kali.
  const isViewingCurrentMonth = viewMonth === currentMonthKey;
  let monthlyStatus = viewedMonth.status;
  if (cityStatus === "loading") monthlyStatus = "loading";
  else if (isViewingCurrentMonth && isScheduleError) monthlyStatus = "idle";
  const monthlyError = isViewingCurrentMonth ? null : viewedMonth.error;

  return (
    <div className="font-sans min-h-screen transition-colors duration-300 bg-white dark:bg-slate-950">
      <Header onSelectCity={selectCity} />

      <main className="container mx-auto py-8 px-4 md:px-6 bg-white dark:bg-slate-950">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-slate-800 dark:text-white pb-6 border-b border-slate-200 dark:border-slate-800">
              Ayo Sholat!
            </h1>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center mb-8 px-4 gap-2">
            <h2 className="text-xl md:text-2xl font-medium text-slate-700 dark:text-slate-200">
              {city.lokasi}, {formatLongDate(todayKey)}
            </h2>
            <div className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800">
              <span className="text-xl text-blue-600 dark:text-blue-400 font-medium font-jetbrains">
                <span className="sr-only">Waktu sekarang: </span>
                {formatClock(clock)}
              </span>
            </div>
          </div>

          {(isCityError || isScheduleError) && (
            <div
              className="mb-6 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-red-700 dark:text-red-300"
              role="alert"
            >
              <p>{errorMessage || "Gagal memuat jadwal sholat."}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-2 px-3 py-1.5 rounded-md border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Coba lagi
              </button>
            </div>
          )}

          {isLoading && !hasData && <PrayerListSkeleton />}

          {!isLoading && !isCityError && !isScheduleError && !hasData && (
            <p className="text-center text-slate-600 dark:text-slate-400" aria-live="polite">
              Jadwal sholat untuk hari ini belum tersedia.
            </p>
          )}

          {hasData && (
            <>
              <NextPrayerCountdown next={next} now={clock} />
              <PrayerList entries={entries} activeKey={active?.key} />
            </>
          )}

          <MonthlySchedule
            days={viewedMonth.days}
            monthKey={viewMonth}
            todayKey={todayKey}
            status={monthlyStatus}
            error={monthlyError}
            onRetry={viewedMonth.reload}
            onShiftMonth={shiftViewMonth}
            onToday={showCurrentMonth}
          />

          <Quote
            text="Jagalah Sholatmu, karena ketika kau kehilangannya, kamu akan kehilangan yang lainnya"
            author="Umar bin Khattab"
          />

          <TechBadges />
        </div>
      </main>

      <Footer />
    </div>
  );
};
