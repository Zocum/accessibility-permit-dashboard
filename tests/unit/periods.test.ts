import { describe, expect, it } from "vitest";
import { isCalendarDate, resolvePeriod } from "../../lib/periods.ts";
import { DEMO_DATE, type Period } from "../../lib/values.ts";

describe("resolvePeriod on the demo date", () => {
  const expected: Record<Period, [string, string]> = {
    today: ["2027-01-15", "2027-01-15"],
    this_week: ["2027-01-10", "2027-01-16"],
    last_week: ["2027-01-03", "2027-01-09"],
    this_month: ["2027-01-01", "2027-01-31"],
    last_month: ["2026-12-01", "2026-12-31"],
    this_quarter: ["2027-01-01", "2027-03-31"],
    last_quarter: ["2026-10-01", "2026-12-31"],
    this_year: ["2027-01-01", "2027-12-31"],
    last_year: ["2026-01-01", "2026-12-31"],
    last_7_days: ["2027-01-09", "2027-01-15"],
    last_30_days: ["2026-12-17", "2027-01-15"],
    last_90_days: ["2026-10-18", "2027-01-15"],
  };
  for (const [period, [from, to]] of Object.entries(expected)) {
    it(period, () => expect(resolvePeriod(period as Period, DEMO_DATE)).toEqual({ from, to }));
  }
});

it("handles leap years and rejects dates that do not exist", () => {
  expect(resolvePeriod("last_month", "2028-03-31")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  expect(isCalendarDate("2028-02-29")).toBe(true);
  expect(isCalendarDate("2027-02-29")).toBe(false);
  expect(isCalendarDate("2027-13-01")).toBe(false);
});
