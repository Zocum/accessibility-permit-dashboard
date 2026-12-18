import type { DateFilter, Filters } from "./filters.ts";
import type { District, Period, PermitType, SortBy, Status } from "./values.ts";

export const STATUS_LABEL: Record<Status, string> = {
  submitted: "Submitted", in_review: "In review", waiting_on_applicant: "Waiting on applicant",
  approved: "Approved", rejected: "Rejected",
};
export const TYPE_LABEL: Record<PermitType, string> = {
  building: "Building", electrical: "Electrical", plumbing: "Plumbing", demolition: "Demolition", event: "Event",
};
export const DISTRICT_LABEL: Record<District, string> = {
  north: "North", harbor: "Harbor", old_town: "Old Town", west: "West", airport: "Airport",
};
export const PERIOD_LABEL: Record<Period, string> = {
  today: "Today", this_week: "This week", last_week: "Last week", this_month: "This month", last_month: "Last month",
  this_quarter: "This quarter", last_quarter: "Last quarter", this_year: "This year", last_year: "Last year",
  last_7_days: "Last 7 days", last_30_days: "Last 30 days", last_90_days: "Last 90 days",
};
export const SORT_LABEL: Record<SortBy, string> = {
  submitted: "submission date", due: "due date", fee: "fee", status: "status",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export const formatFee = (amount: number) =>
  `$${amount.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 })}`;

export const countLabel = (count: number) =>
  count === 0 ? "No permits found." : `${count.toLocaleString("en-US")} ${count === 1 ? "permit" : "permits"} found.`;

function dateLabel(filter: DateFilter): string {
  if (filter.kind === "period") return PERIOD_LABEL[filter.period].toLowerCase();
  const { from, to } = filter;
  if (from && to) return from === to ? formatDate(from) : `${formatDate(from)} to ${formatDate(to)}`;
  return from ? `from ${formatDate(from)}` : `up to ${formatDate(to!)}`;
}

export type Chip = { key: string; label: string; without: Filters };

/** One chip per active filter, each with the filters that remain once it is removed. */
export function activeChips(f: Filters): Chip[] {
  const chips: Chip[] = [];
  const add = (key: string, label: string, change: Partial<Filters>) =>
    chips.push({ key, label, without: { ...f, ...change } });

  for (const v of f.status) add(`status-${v}`, `Status ${STATUS_LABEL[v]}`, { status: f.status.filter((x) => x !== v) });
  for (const v of f.type) add(`type-${v}`, `Type ${TYPE_LABEL[v]}`, { type: f.type.filter((x) => x !== v) });
  for (const v of f.district) add(`district-${v}`, `District ${DISTRICT_LABEL[v]}`, { district: f.district.filter((x) => x !== v) });
  if (f.overdue) add("overdue", "Overdue", { overdue: false });
  if (f.submitted) add("submitted", `Submitted ${dateLabel(f.submitted)}`, { submitted: null });
  if (f.due) add("due", `Due ${dateLabel(f.due)}`, { due: null });
  if (f.feeMin) add("feeMin", `Fee ${f.feeMin.inclusive ? "at least" : "over"} ${formatFee(f.feeMin.amount)}`, { feeMin: null });
  if (f.feeMax) add("feeMax", `Fee ${f.feeMax.inclusive ? "up to" : "under"} ${formatFee(f.feeMax.amount)}`, { feeMax: null });
  return chips;
}
