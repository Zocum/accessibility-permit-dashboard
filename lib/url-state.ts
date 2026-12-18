import type { Bound, DateFilter, Filters } from "./filters.ts";
import { isCalendarDate } from "./periods.ts";
import { DISTRICT, PERIOD, SORT_BY, STATUS, TYPE } from "./values.ts";

export type ViewState = { filters: Filters; page: number };

export const emptyFilters = (): Filters => ({
  status: [], type: [], district: [], overdue: false,
  submitted: null, due: null, feeMin: null, feeMax: null, sort: null,
});

const member = <T extends string>(allowed: readonly T[], value: string): value is T =>
  (allowed as readonly string[]).includes(value);

// Filtering the allowed list also removes duplicates and gives every URL one canonical order.
function list<T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]): T[] {
  const given = (params.get(key) ?? "").split(",");
  return allowed.filter((value) => given.includes(value));
}

function date(params: URLSearchParams, key: string): DateFilter | null {
  const raw = params.get(key) ?? "";
  if (member(PERIOD, raw)) return { kind: "period", period: raw };
  const parts = raw.split("..");
  if (parts.length !== 2) return null;
  const [from, to] = parts as [string, string];
  if (!from && !to) return null;
  if ((from && !isCalendarDate(from)) || (to && !isCalendarDate(to))) return null;
  if (from && to && from > to) return null;
  return { kind: "range", from: from || null, to: to || null };
}

/** A fee as typed or as found in the URL. Null when it is not a usable amount. */
export function parseAmount(raw: string): number | null {
  return /^\d{1,9}(\.\d{1,2})?$/.test(raw) ? Number(raw) : null;
}

function bound(params: URLSearchParams, exclusive: string, inclusive: string): Bound | null {
  for (const key of [exclusive, inclusive]) {
    const amount = parseAmount(params.get(key) ?? "");
    if (amount !== null) return { amount, inclusive: key === inclusive };
  }
  return null;
}

function sort(params: URLSearchParams): Filters["sort"] {
  const raw = params.get("sort") ?? "";
  const by = raw.replace(/^-/, "");
  return member(SORT_BY, by) ? { by, dir: raw.startsWith("-") ? "desc" : "asc" } : null;
}

/** Unknown or invalid values are dropped without an error. */
export function parseState(search: string | URLSearchParams): ViewState {
  const params = new URLSearchParams(search);
  const page = params.get("page") ?? "";
  return {
    filters: {
      status: list(params, "status", STATUS),
      type: list(params, "type", TYPE),
      district: list(params, "district", DISTRICT),
      overdue: params.get("overdue") === "1",
      submitted: date(params, "submitted"),
      due: date(params, "due"),
      feeMin: bound(params, "fee_gt", "fee_gte"),
      feeMax: bound(params, "fee_lt", "fee_lte"),
      sort: sort(params),
    },
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

/** Call without a page after any filter or sort change: that resets it to 1. */
export function toQuery(filters: Filters, page = 1): string {
  const out: string[] = [];
  const add = (key: string, value: string | number) => out.push(`${key}=${value}`);
  const addDate = (key: string, value: DateFilter | null) => {
    if (!value) return;
    if (value.kind === "period") add(key, value.period);
    else if (value.from || value.to) add(key, `${value.from ?? ""}..${value.to ?? ""}`);
  };

  if (filters.status.length) add("status", filters.status.join(","));
  if (filters.type.length) add("type", filters.type.join(","));
  if (filters.district.length) add("district", filters.district.join(","));
  if (filters.overdue) add("overdue", 1);
  addDate("submitted", filters.submitted);
  addDate("due", filters.due);
  if (filters.feeMin) add(filters.feeMin.inclusive ? "fee_gte" : "fee_gt", filters.feeMin.amount);
  if (filters.feeMax) add(filters.feeMax.inclusive ? "fee_lte" : "fee_lt", filters.feeMax.amount);
  if (filters.sort) add("sort", `${filters.sort.dir === "desc" ? "-" : ""}${filters.sort.by}`);
  if (page > 1) add("page", page);
  return out.join("&");
}
