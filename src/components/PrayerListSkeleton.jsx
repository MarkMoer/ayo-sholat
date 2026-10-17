export const PrayerListSkeleton = () => (
  <div className="flex flex-col gap-4" aria-hidden="true">
    {Array.from({ length: 8 }).map((_, index) => (
      <div
        key={index}
        className="flex justify-between items-center p-3 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
        <div className="h-9 w-20 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
      </div>
    ))}
  </div>
);
