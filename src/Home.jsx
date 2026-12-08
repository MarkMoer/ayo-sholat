import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { PrayerList } from "./components/PrayerList";
import { PrayerListSkeleton } from "./components/PrayerListSkeleton";
import { NextPrayerCountdown } from "./components/NextPrayerCountdown";
import { DayTimeline } from "./components/DayTimeline";
import { MonthlySchedule } from "./components/MonthlySchedule";
import { Quote } from "./components/Quote";
import { Footer } from "./components/Footer";
import { useClock } from "./hooks/useClock";
import { useCity } from "./hooks/useCity";
import { useMonthSchedule } from "./hooks/useMonthSchedule";
import { addDays, formatClock, formatLongDate, monthKeyOf, shiftMonth, toDayKey } from "./lib/date";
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
  const otherMonth = useMonthSchedule(viewMonth === currentMonthKey ? null : city.id, viewMonth);
  const viewedMonth = viewMonth === currentMonthKey ? currentMonth : otherMonth;

  const tomorrowKey = addDays(todayKey, 1);
  const tomorrowMonthKey = monthKeyOf(tomorrowKey);
  // Di hari terakhir bulan, Subuh "besok" ada di data bulan berikutnya.
  const needsNextMonth = tomorrowMonthKey !== currentMonthKey;
  // Bila bulan yang sedang dilihat memang bulan depan, datanya sudah diambil `otherMonth`.
  const nextMonthCoveredByView = viewMonth === tomorrowMonthKey;
  const nextMonth = useMonthSchedule(needsNextMonth && !nextMonthCoveredByView ? city.id : null, tomorrowMonthKey);
  const nextMonthDays = nextMonthCoveredByView ? otherMonth.days : nextMonth.days;

  const dayMap = useMemo(() => {
    const map = new Map();
    currentMonth.days.forEach((day) => map.set(day.date, day));
    return map;
  }, [currentMonth.days]);

  const todayDay = dayMap.get(todayKey) || null;
  const tomorrowDay =
    dayMap.get(tomorrowKey) || (needsNextMonth ? nextMonthDays.find((day) => day.date === tomorrowKey) : null) || null;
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
  const shiftViewMonth = useCallback((amount) => setViewMonth((current) => shiftMonth(current, amount)), []);
  const showCurrentMonth = useCallback(() => setViewMonth(currentMonthKey), [currentMonthKey]);

  // Error bulan berjalan sudah diumumkan banner utama; jangan ulangi di tabel
  // agar screen reader tidak mengumumkan alert yang sama dua kali.
  const isViewingCurrentMonth = viewMonth === currentMonthKey;
  let monthlyStatus = viewedMonth.status;
  if (cityStatus === "loading") monthlyStatus = "loading";
  else if (isViewingCurrentMonth && isScheduleError) monthlyStatus = "idle";
  const monthlyError = isViewingCurrentMonth ? null : viewedMonth.error;

  return (
    <div className="font-sans min-h-screen ease-unslop transition-colors duration-300 bg-ink-50 dark:bg-ink-800">
      <Header onSelectCity={selectCity} />

      <main className="container mx-auto py-8 px-4 md:px-6 bg-ink-50 dark:bg-ink-800">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-[28px] leading-tight md:text-[36px] md:leading-none font-medium text-ink-600 dark:text-white">
              Ayo Sholat
            </h1>
            <p className="mt-2 text-sm leading-5 text-ink-500 dark:text-ink-300">
              Jadwal sholat harian dan bulanan untuk kota terpilih, dengan hitung mundur ke waktu
              berikutnya
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center mb-8 px-4 gap-3">
            <h2 className="text-[15px] leading-5 font-medium text-ink-600 dark:text-ink-200">
              {city.lokasi}, {formatLongDate(todayKey)}
            </h2>
            <div className="px-3 py-1.5 rounded-lg bg-ink-100 dark:bg-ink-900">
              <span className="text-[15px] leading-5 tabular-nums text-ink-600 dark:text-ink-100 font-medium font-jetbrains">
                <span className="sr-only">Waktu sekarang: </span>
                {formatClock(clock)}
              </span>
            </div>
          </div>

          {(isCityError || isScheduleError) && (
            <div
              className="mb-6 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-red-700 dark:text-red-300"
              role="alert"
            >
              <p>{errorMessage || "Gagal memuat jadwal sholat."}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-2 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 ease-unslop transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                Coba lagi
              </button>
            </div>
          )}

          {isLoading && !hasData && <PrayerListSkeleton />}

          {!isLoading && !isCityError && !isScheduleError && !hasData && (
            <p className="text-center text-ink-500 dark:text-ink-300" aria-live="polite">
              Jadwal sholat untuk hari ini belum tersedia.
            </p>
          )}

          {hasData && (
            <>
              <NextPrayerCountdown next={next} now={clock} />
              {/* Jarak timeline ke daftar diperlebar agar tidak mepet */}
              <DayTimeline entries={entries} activeKey={active?.key} now={clock} nextKey={next?.key} />
              <div className="mt-4">
                <PrayerList entries={entries} activeKey={active?.key} />
              </div>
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
        </div>
      </main>

      <Footer />
    </div>
  );
};
