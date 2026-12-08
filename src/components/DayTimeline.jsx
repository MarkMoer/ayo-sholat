import { useEffect, useRef, useState } from "react";
import { minuteToDisplayPercent } from "../lib/timeline";

/**
 * Signature detail: satu hari dipotret sebagai garis waktu.
 * Titik Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, Isya ditata
 * di sepanjang sumbu waktu 03:00–22:00. Penanda emas menunjukkan
 * posisi sekarang dan sholat aktif.
 *
 * Label sholat diposisikan dengan menahan jarak minimal agar tidak
 * bertumpuk di layar sempit, dan wadah bisa di-scroll secara horizontal
 * bila perlu.
 */
export const DayTimeline = ({ entries, activeKey, now, nextKey }) => {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;

    const update = () => setWidth(node.clientWidth);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!entries || entries.length === 0) return null;

  const tracked = entries.filter((entry) => entry.kind !== "info");
  if (tracked.length === 0) return null;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const nowPercent = minuteToDisplayPercent(currentMinutes, width);

  const points = tracked.map((entry) => ({
    entry,
    percent: minuteToDisplayPercent(entry.minutes, width),
  }));

  // Jaga jarak label yang berdekatan: label tidak boleh lebih dekat
  // dari 56 px dari label sebelumnya di layar sempit.
  const MIN_LABEL_PX = 56;
  const EDGE = 28;
  const placed = [];
  for (const point of points) {
    let px = (point.percent / 100) * (width || 0);
    const prev = placed[placed.length - 1];
    if (prev && width) {
      const needed = prev.px + MIN_LABEL_PX;
      if (px < needed) px = needed;
    }
    placed.push({ ...point, px });
  }

  if (width) {
    const rightLimit = width - EDGE;
    const last = placed[placed.length - 1];
    if (last && last.px > rightLimit) {
      last.px = rightLimit;
      for (let i = placed.length - 2; i >= 0; i -= 1) {
        const following = placed[i + 1];
        if (placed[i].px > following.px - MIN_LABEL_PX) {
          placed[i] = { ...placed[i], px: following.px - MIN_LABEL_PX };
        }
      }
    }
    const first = placed[0];
    if (first && first.px < EDGE) {
      const shift = EDGE - first.px;
      placed.forEach((point, idx) => {
        placed[idx] = { ...point, px: point.px + shift };
      });
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-900 px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-ink-500 dark:text-ink-300">Garis hari ini</p>
        <p className="text-xs tabular-nums text-ink-400 dark:text-ink-400" aria-hidden="true">
          03.00 – 22.00
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative mt-3 h-16 overflow-x-auto overflow-y-visible"
        role="img"
        aria-label="Garis waktu sholat hari ini"
      >
        <div className="relative h-16 min-w-[352px]">
          {/* Sumbu */}
          <div className="absolute left-0 right-0 top-8 h-px bg-ink-200 dark:bg-ink-700" />

          {/* Penanda sekarang */}
          <div className="absolute top-0 h-16" style={{ left: `${nowPercent}%` }} aria-hidden="true">
            <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold-500 dark:bg-gold-300" />
            <span className="absolute left-1/2 top-2 h-[calc(100%-8px)] w-px -translate-x-1/2 bg-gold-400/60 dark:bg-gold-300/60" />
          </div>

          {placed.map(({ entry, px, percent }, idx) => {
            const isActive = entry.key === activeKey;
            const isNext = entry.key === nextKey;
            const displayPercent = width ? (px / width) * 100 : percent;
            return (
              <div
                key={entry.key}
                className="absolute top-0"
                style={{ left: `${displayPercent}%` }}
                data-index={idx}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-[26px] block h-2.5 w-2.5 -translate-x-1/2 rounded-full border ${
                    isActive
                      ? "border-gold-600 bg-gold-500 dark:border-gold-300 dark:bg-gold-300"
                      : isNext
                        ? "border-ink-400 bg-white dark:border-ink-300 dark:bg-ink-900"
                        : "border-ink-300 bg-white dark:border-ink-400 dark:bg-ink-900"
                  }`}
                />
                <span
                  className={`absolute left-1/2 top-[40px] -translate-x-1/2 whitespace-nowrap text-[11px] leading-3 ${
                    isActive ? "font-medium text-gold-700 dark:text-gold-300" : "text-ink-500 dark:text-ink-300"
                  }`}
                >
                  {entry.label}
                </span>
                <span
                  className={`absolute left-1/2 top-[56px] -translate-x-1/2 whitespace-nowrap font-jetbrains text-[10px] leading-3 tabular-nums ${
                    isActive ? "text-gold-700 dark:text-gold-300" : "text-ink-400 dark:text-ink-400"
                  }`}
                >
                  {entry.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="sr-only">Sekarang menunjukkan posisi waktu berjalan pada garis sholat hari ini.</p>
    </div>
  );
};
