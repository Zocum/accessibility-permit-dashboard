// The allowed filter values. The Zod schema in filters.ts is built from these lists.
export const STATUS = ["submitted", "in_review", "waiting_on_applicant", "approved", "rejected"] as const;
export const TYPE = ["building", "electrical", "plumbing", "demolition", "event"] as const;
export const DISTRICT = ["north", "harbor", "old_town", "west", "airport"] as const;
export const PERIOD = [
  "today", "this_week", "last_week", "this_month", "last_month",
  "this_quarter", "last_quarter", "this_year", "last_year",
  "last_7_days", "last_30_days", "last_90_days",
] as const;
export const SORT_BY = ["submitted", "due", "fee", "status"] as const;

export type Status = (typeof STATUS)[number];
export type PermitType = (typeof TYPE)[number];
export type District = (typeof DISTRICT)[number];
export type Period = (typeof PERIOD)[number];
export type SortBy = (typeof SORT_BY)[number];

export const OPEN_STATUS: readonly Status[] = ["submitted", "in_review", "waiting_on_applicant"];

/** "Today" is fixed so that relative periods always match the generated data. */
export const DEMO_DATE = "2027-01-15";
export const PAGE_SIZE = 25;
/** The order of data/permits.json. Shown in the table header when the URL names no sort. */
export const DEFAULT_SORT: { by: SortBy; dir: "asc" | "desc" } = { by: "submitted", dir: "desc" };

export type Permit = {
  id: string;
  type: PermitType;
  status: Status;
  district: District;
  applicant: string;
  address: string;
  submittedOn: string;
  dueOn: string;
  fee: number;
};
