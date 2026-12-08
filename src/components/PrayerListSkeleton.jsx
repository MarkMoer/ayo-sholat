export const PrayerListSkeleton = () => (
  <div className="flex flex-col gap-3" aria-hidden="true">
    {Array.from({ length: 8 }).map((_, index) => (
      <div
        key={index}
        className="flex justify-between items-center px-4 py-3 rounded-xl border border-ink-200 dark:border-ink-700"
      >
        <div className="h-5 w-24 rounded bg-ink-200 dark:bg-ink-700 animate-pulse" />
        <div className="h-9 w-20 rounded-lg bg-ink-200 dark:bg-ink-700 animate-pulse" />
      </div>
    ))}
  </div>
);
