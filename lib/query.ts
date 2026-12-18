import type { DateFilter, Filters } from "./filters.ts";
import { resolvePeriod } from "./periods.ts";
import { DEMO_DATE, OPEN_STATUS, type Permit } from "./values.ts";

export const isOpen = (permit: Permit) => OPEN_STATUS.includes(permit.status);
export const isOverdue = (permit: Permit, today = DEMO_DATE) => isOpen(permit) && permit.dueOn < today;

function inDates(value: string, filter: DateFilter | null, today: string): boolean {
  if (!filter) return true;
  const { from, to } = filter.kind === "period" ? resolvePeriod(filter.period, today) : filter;
  return (!from || value >= from) && (!to || value <= to);
}

/** Filtering only. Sorting and paging belong to the table. */
export function filterPermits(permits: readonly Permit[], f: Filters, today = DEMO_DATE): Permit[] {
  return permits.filter((p) =>
    (!f.status.length || f.status.includes(p.status)) &&
    (!f.type.length || f.type.includes(p.type)) &&
    (!f.district.length || f.district.includes(p.district)) &&
    (!f.overdue || isOverdue(p, today)) &&
    inDates(p.submittedOn, f.submitted, today) &&
    inDates(p.dueOn, f.due, today) &&
    (!f.feeMin || (f.feeMin.inclusive ? p.fee >= f.feeMin.amount : p.fee > f.feeMin.amount)) &&
    (!f.feeMax || (f.feeMax.inclusive ? p.fee <= f.feeMax.amount : p.fee < f.feeMax.amount)));
}
