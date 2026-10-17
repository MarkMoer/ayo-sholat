import { PrayerCard } from "./PrayerCard";

export const PrayerList = ({ entries, activeKey }) => {
  if (entries.length === 0) {
    return (
      <p className="text-center text-slate-600 dark:text-slate-400">
        Jadwal sholat belum tersedia.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {entries.map((entry) => (
        <PrayerCard key={entry.key} entry={entry} isActive={entry.key === activeKey} />
      ))}
    </ul>
  );
};
