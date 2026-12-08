import { describe, expect, it } from "vitest";
import { buildEntries, formatCountdown, getActivePrayer, getNextPrayer, parseTime, PRAYER_DEFINITIONS } from "./prayer";

const DAY = {
  date: "2025-03-15",
  imsak: "04:20",
  subuh: "04:30",
  terbit: "05:45",
  dhuha: "06:10",
  dzuhur: "11:45",
  ashar: "15:05",
  maghrib: "18:10",
  isya: "19:30",
};

const TOMORROW = { ...DAY, date: "2025-03-16", subuh: "04:29" };

const at = (hh, mm, ss = 0) => new Date(2025, 2, 15, hh, mm, ss);

describe("parseTime", () => {
  it("mengubah 'HH:MM' menjadi menit", () => {
    expect(parseTime("04:30")).toBe(270);
    expect(parseTime("23:59")).toBe(1439);
    expect(parseTime("00:00")).toBe(0);
  });

  it("menerima satu digit jam", () => {
    expect(parseTime("4:05")).toBe(245);
  });

  it("mengabaikan spasi di sekelilingnya", () => {
    expect(parseTime(" 09:15 ")).toBe(555);
  });

  it.each(["24:00", "12:60", "ab:cd", "", "4-30", "04:3", "04:300"])("menolak %s", (value) => {
    expect(parseTime(value)).toBeNull();
  });

  it.each([null, undefined, 270, {}, []])("menolak nilai non-string %s", (value) => {
    expect(parseTime(value)).toBeNull();
  });
});

describe("buildEntries", () => {
  it("mengembalikan array kosong untuk day kosong", () => {
    expect(buildEntries(null)).toEqual([]);
    expect(buildEntries(undefined)).toEqual([]);
  });

  it("membuat 8 entri sesuai PRAYER_DEFINITIONS dengan urutan yang sama", () => {
    const entries = buildEntries(DAY);
    expect(entries.map((entry) => entry.key)).toEqual(PRAYER_DEFINITIONS.map((d) => d.key));
    expect(entries).toHaveLength(8);
  });

  it("mengisi time dan minutes dari data hari", () => {
    const entries = buildEntries(DAY);
    const subuh = entries.find((entry) => entry.key === "subuh");
    expect(subuh.time).toBe("04:30");
    expect(subuh.minutes).toBe(270);
    expect(subuh.kind).toBe("prayer");
  });

  it("membuang kunci yang hilang atau tidak parse-able", () => {
    const entries = buildEntries({
      date: "2025-03-15",
      subuh: "04:30",
      dzuhur: "11:45",
      maghrib: "rusak",
      isya: null,
    });
    expect(entries.map((entry) => entry.key)).toEqual(["subuh", "dzuhur"]);
  });
});

describe("getActivePrayer", () => {
  const entries = buildEntries(DAY);

  it("mengembalikan null untuk entri kosong", () => {
    expect(getActivePrayer([], at(12, 0))).toBeNull();
    expect(getActivePrayer(null, at(12, 0))).toBeNull();
  });

  it("sebelum Subuh, aktif adalah Isya malam sebelumnya", () => {
    expect(getActivePrayer(entries, at(3, 0))?.key).toBe("isya");
    expect(getActivePrayer(entries, at(4, 29))?.key).toBe("isya");
  });

  it("tepat pada waktu sholat, sholat tersebut yang aktif", () => {
    expect(getActivePrayer(entries, at(4, 30))?.key).toBe("subuh");
    expect(getActivePrayer(entries, at(18, 10))?.key).toBe("maghrib");
  });

  it("di tengah rentang, sholat terakhir yang sudah masuk yang aktif", () => {
    expect(getActivePrayer(entries, at(6, 12))?.key).toBe("dhuha");
    expect(getActivePrayer(entries, at(14, 0))?.key).toBe("dzuhur");
    expect(getActivePrayer(entries, at(18, 20))?.key).toBe("maghrib");
  });

  it("setelah Isya, Isya tetap aktif sampai Subuh", () => {
    expect(getActivePrayer(entries, at(23, 59))?.key).toBe("isya");
    expect(getActivePrayer(entries, at(21, 0))?.key).toBe("isya");
  });

  it("tidak pernah mengembalikan Imsak/Terbit (kind info)", () => {
    expect(getActivePrayer(entries, at(4, 25))?.key).toBe("isya");
    expect(getActivePrayer(entries, at(5, 50))?.key).toBe("subuh");
  });
});

describe("getNextPrayer", () => {
  const entries = buildEntries(DAY);

  it("target hari yang sama jika masih ada sholat yang akan datang", () => {
    const next = getNextPrayer(entries, TOMORROW, at(10, 0));
    expect(next.key).toBe("dzuhur");
    expect(next.dayOffset).toBe(0);
    expect(next.at.getHours()).toBe(11);
    expect(next.at.getMinutes()).toBe(45);
    expect(next.at.getSeconds()).toBe(0);
  });

  it("tepat pada waktu sholat, target adalah sholat berikutnya (bukan sholat itu sendiri)", () => {
    const next = getNextPrayer(entries, TOMORROW, at(11, 45));
    expect(next.key).toBe("ashar");
    expect(next.dayOffset).toBe(0);
  });

  it("melewati Imsak/Terbit sebagai target", () => {
    const next = getNextPrayer(entries, TOMORROW, at(3, 0));
    expect(next.key).toBe("subuh");
  });

  it("setelah Isya, target adalah Subuh besok", () => {
    const next = getNextPrayer(entries, TOMORROW, at(20, 0));
    expect(next.key).toBe("subuh");
    expect(next.label).toBe("Subuh");
    expect(next.dayOffset).toBe(1);
    expect(next.time).toBe("04:29");
    expect(next.at.getDate()).toBe(16);
    expect(next.at.getHours()).toBe(4);
    expect(next.at.getMinutes()).toBe(29);
  });

  it("tanpa data besok, at bernilai null tapi dayOffset tetap 1", () => {
    const next = getNextPrayer(entries, null, at(20, 0));
    expect(next.key).toBe("subuh");
    expect(next.dayOffset).toBe(1);
    expect(next.at).toBeNull();
    expect(next.time).toBeNull();
    expect(next.minutes).toBeNull();
  });

  it("dengan hari besok yang tidak punya waktu Subuh valid, at bernilai null", () => {
    const bad = { ...TOMORROW, subuh: "rusak" };
    const next = getNextPrayer(entries, bad, at(20, 0));
    expect(next.at).toBeNull();
    expect(next.dayOffset).toBe(1);
  });
});

describe("formatCountdown", () => {
  it("memformat selisih menjadi HH:MM:SS", () => {
    const now = at(10, 0, 0);
    const target = at(11, 45, 30);
    expect(formatCountdown(target, now)).toBe("01:45:30");
  });

  it("menghitung mundur melewati batas jam", () => {
    const now = at(20, 0, 0);
    const target = new Date(2025, 2, 16, 4, 29, 0);
    expect(formatCountdown(target, now)).toBe("08:29:00");
  });

  it("mengembalikan nol jika target sudah lewat (tidak negatif)", () => {
    expect(formatCountdown(at(9, 0), at(10, 0))).toBe("00:00:00");
  });

  it("mengembalikan null untuk target null", () => {
    expect(formatCountdown(null, at(10, 0))).toBeNull();
    expect(formatCountdown(undefined, at(10, 0))).toBeNull();
  });
});
