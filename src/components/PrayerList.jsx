import { PrayerCard } from "./PrayerCard";

export const PrayerList = ({ entries, activeKey }) => {
  if (entries.length === 0) {
    return <p className="text-center text-ink-500 dark:text-ink-300">Jadwal sholat belum tersedia.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {entries.map((entry) => (
        <PrayerCard key={entry.key} entry={entry} isActive={entry.key === activeKey} />
      ))}
    </ul>
  );
};
