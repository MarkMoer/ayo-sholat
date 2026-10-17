export const toDayKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const monthKeyOf = (dayKey) => dayKey.slice(0, 7);

export const addDays = (dayKey, amount) => {
  const [year, month, day] = dayKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
};

export const shiftMonth = (monthKey, amount) => {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const dateFromDayKey = (dayKey) => {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// Formatter dibuat sekali agar tidak diulang untuk setiap baris jadwal.
const longDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDayFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
});

export const formatLongDate = (dayKey) => longDateFormatter.format(dateFromDayKey(dayKey));

export const formatShortDay = (dayKey) => shortDayFormatter.format(dateFromDayKey(dayKey));

export const formatMonthLabel = (monthKey) =>
  monthFormatter.format(new Date(Number(monthKey.slice(0, 4)), Number(monthKey.slice(5, 7)) - 1, 1));

// Format manual agar pemisah jam selalu ":" (id-ID memakai ".").
export const formatClock = (date) =>
  [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
