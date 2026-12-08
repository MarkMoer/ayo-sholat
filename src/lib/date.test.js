import { describe, expect, it } from "vitest";
import {
  addDays,
  formatClock,
  formatLongDate,
  formatMonthLabel,
  formatShortDay,
  monthKeyOf,
  shiftMonth,
  toDayKey,
} from "./date";

describe("toDayKey", () => {
  it("membuat 'YYYY-MM-DD' dengan padding nol", () => {
    expect(toDayKey(new Date(2025, 0, 5))).toBe("2025-01-05");
    expect(toDayKey(new Date(2024, 11, 31))).toBe("2024-12-31");
  });
});

describe("monthKeyOf", () => {
  it("mengambil 7 karakter pertama dari day key", () => {
    expect(monthKeyOf("2025-03-15")).toBe("2025-03");
  });
});

describe("addDays", () => {
  it("menambah satu hari dalam bulan yang sama", () => {
    expect(addDays("2025-03-15", 1)).toBe("2025-03-16");
  });

  it("berpindah bulan saat di akhir bulan", () => {
    expect(addDays("2025-03-31", 1)).toBe("2025-04-01");
  });

  it("berpindah tahun saat di akhir tahun", () => {
    expect(addDays("2025-12-31", 1)).toBe("2026-01-01");
  });

  it("mendukung amount negatif", () => {
    expect(addDays("2025-03-01", -1)).toBe("2025-02-28");
    expect(addDays("2025-01-01", -1)).toBe("2024-12-31");
  });
});

describe("shiftMonth", () => {
  it("menggeser bulan ke depan dan belakang", () => {
    expect(shiftMonth("2025-03", 1)).toBe("2025-04");
    expect(shiftMonth("2025-03", -1)).toBe("2025-02");
  });

  it("berpindah tahun saat melewati Januari/Desember", () => {
    expect(shiftMonth("2025-01", -1)).toBe("2024-12");
    expect(shiftMonth("2025-12", 1)).toBe("2026-01");
  });

  it("mendukung amount nol dan lebih dari satu", () => {
    expect(shiftMonth("2025-03", 0)).toBe("2025-03");
    expect(shiftMonth("2025-03", 12)).toBe("2026-03");
  });
});

describe("formatLongDate", () => {
  it("mengembalikan tanggal panjang Bahasa Indonesia", () => {
    expect(formatLongDate("2025-03-15")).toBe("15 Maret 2025");
  });
});

describe("formatShortDay", () => {
  it("mengembalikan tanggal singkat Bahasa Indonesia", () => {
    expect(formatShortDay("2025-03-15")).toBe("15 Mar");
  });
});

describe("formatMonthLabel", () => {
  it("mengembalikan nama bulan dan tahun", () => {
    expect(formatMonthLabel("2025-03")).toBe("Maret 2025");
    expect(formatMonthLabel("2025-01")).toBe("Januari 2025");
  });
});

describe("formatClock", () => {
  it('memformat jam dengan ":" sebagai pemisah (bukan ".")', () => {
    expect(formatClock(new Date(2025, 2, 15, 4, 5, 9))).toBe("04:05:09");
  });

  it("menangani tengah malam dan tengah hari", () => {
    expect(formatClock(new Date(2025, 2, 15, 0, 0, 0))).toBe("00:00:00");
    expect(formatClock(new Date(2025, 2, 15, 23, 59, 59))).toBe("23:59:59");
  });
});
