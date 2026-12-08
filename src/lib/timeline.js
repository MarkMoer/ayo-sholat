// Batas sumbu waktu garis hari (menit sejak tengah malam).
export const DAY_START = 3 * 60; // 03:00
export const DAY_END = 22 * 60; // 22:00
export const DAY_SPAN = DAY_END - DAY_START;

// Lebar minimal kotak label (px) — dipakai untuk menahan label agar
// tidak bertumpuk di layar sempit. Angka ini diset dari layout yang
// didukung (desktop): label "Dzuhur" ~50px pada 11–12px font.
const MIN_LABEL_PX = 56;

// Batas aman kiri–kanan garis agar label pertama/terakhir tidak terpotong.
const EDGE_PADDING_PX = 28;

/**
 * Menghitung posisi (%) tiap titik sholat pada sumbu 03:00–22:00.
 * Mengurangi kerapatan bila label bertumpuk, dengan jarak paling
 * aman untuk layar sempit — dkk.
 *
 * Kembali `points` yang sudah digeser ke posisi yang dipadatkan,
 * dan `nowrap` agar label panjang tidak dipotong.
 */
export const layoutTimeline = (tracked, containerWidth) => {
  const scale = (minutes) => Math.min(100, Math.max(0, ((minutes - DAY_START) / DAY_SPAN) * 100));

  let points = tracked.map((entry) => ({
    key: entry.key,
    label: entry.label,
    time: entry.time,
    percent: scale(entry.minutes),
    // Posisi ideal dalam px — bisa dipakai untuk menahan label.
    px: (scale(entry.minutes) / 100) * containerWidth,
  }));

  // Jika tidak ada lebar, kembalikan posisi persen apa adanya.
  if (!containerWidth || containerWidth <= 0) {
    return points.map((point) => ({ ...point, displayPercent: point.percent, nowrap: false }));
  }

  // Algoritma sederhana: label tidak boleh lebih dekat dari MIN_LABEL_PX
  // dari label sebelumnya; bila terlalu rapat, geser ke kanan sebisa mungkin.
  const placed = [];
  for (const point of points) {
    let px = point.px;
    const prev = placed[placed.length - 1];
    if (prev) {
      const expected = prev.px + MIN_LABEL_PX;
      if (px < expected) px = expected;
    }
    placed.push({ ...point, displayPx: px });
  }

  // Bila label terakhir melewati batas kanan, geser ulang dari kanan agar muat.
  const rightLimit = containerWidth - MIN_LABEL_PX / 2 - 4;
  const last = placed[placed.length - 1];
  if (last && last.displayPx > rightLimit) {
    // Mundurkan dari kanan
    let candidate = last.displayPx - (last.displayPx - rightLimit);
    placed[placed.length - 1] = { ...last, displayPx: candidate };
    for (let i = placed.length - 2; i >= 0; i -= 1) {
      const following = placed[i + 1];
      if (placed[i].displayPx > following.displayPx - MIN_LABEL_PX) {
        placed[i] = { ...placed[i], displayPx: following.displayPx - MIN_LABEL_PX };
      }
    }
    // Jika tetap negatif, bagi rata ruang yang tersedia.
    if (placed[0].displayPx < 0) {
      const span = containerWidth - 2 * EDGE_PADDING_PX;
      const step = placed.length > 1 ? span / (placed.length - 1) : 0;
      placed.forEach((point, idx) => {
        placed[idx] = { ...point, displayPx: EDGE_PADDING_PX + idx * step };
      });
    }
  } else if (placed[0] && placed[0].displayPx < EDGE_PADDING_PX) {
    // Geser dari kiri agar tidak terpotong
    const shift = EDGE_PADDING_PX - placed[0].displayPx;
    placed.forEach((point, idx) => {
      placed[idx] = { ...point, displayPx: point.displayPx + shift };
    });
  }

  return placed.map((point) => ({
    ...point,
    displayPercent: (point.displayPx / containerWidth) * 100,
    nowrap: false,
  }));
};

// Util untuk aksesibilitas & debug: hitung posisi persen dari menit.
export const minuteToPercent = (minutes) =>
  Math.min(100, Math.max(0, ((minutes - DAY_START) / DAY_SPAN) * 100));

export const minuteToDisplayPercent = (minutes, containerWidth) => {
  if (!containerWidth || containerWidth <= 0) return minuteToPercent(minutes);
  const px = (minuteToPercent(minutes) / 100) * containerWidth;
  const clampedPx = Math.min(containerWidth - EDGE_PADDING_PX, Math.max(EDGE_PADDING_PX, px));
  return (clampedPx / containerWidth) * 100;
};
