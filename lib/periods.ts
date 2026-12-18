import type { Period } from "./values.ts";

export type DateRange = { from: string; to: string };

// Calendar dates only. UTC is used purely for arithmetic, never the local time zone.
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return iso(y, m - 1, d + days);
}

export function isCalendarDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= "1000" && addDays(value, 0) === value;
}

/** Both ends are included. Weeks start on Sunday. */
export function resolvePeriod(period: Period, today: string): DateRange {
  const [y, month] = today.split("-").map(Number) as [number, number, number];
  const m = month - 1;
  const q = Math.floor(m / 3) * 3;
  const sunday = addDays(today, -new Date(`${today}T00:00:00Z`).getUTCDay());

  switch (period) {
    case "today": return { from: today, to: today };
    case "this_week": return { from: sunday, to: addDays(sunday, 6) };
    case "last_week": return { from: addDays(sunday, -7), to: addDays(sunday, -1) };
    case "this_month": return { from: iso(y, m, 1), to: iso(y, m + 1, 0) };
    case "last_month": return { from: iso(y, m - 1, 1), to: iso(y, m, 0) };
    case "this_quarter": return { from: iso(y, q, 1), to: iso(y, q + 3, 0) };
    case "last_quarter": return { from: iso(y, q - 3, 1), to: iso(y, q, 0) };
    case "this_year": return { from: iso(y, 0, 1), to: iso(y, 11, 31) };
    case "last_year": return { from: iso(y - 1, 0, 1), to: iso(y - 1, 11, 31) };
    case "last_7_days": return { from: addDays(today, -6), to: today };
    case "last_30_days": return { from: addDays(today, -29), to: today };
    case "last_90_days": return { from: addDays(today, -89), to: today };
  }
}
