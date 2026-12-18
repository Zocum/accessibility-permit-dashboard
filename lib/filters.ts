import { z } from "zod";
import { DISTRICT, PERIOD, SORT_BY, STATUS, TYPE } from "./values.ts";

const DateFilter = z.union([
  z.object({ kind: z.literal("period"), period: z.enum(PERIOD) }),
  z.object({ kind: z.literal("range"), from: z.iso.date().nullable(), to: z.iso.date().nullable() }),
]);
const Bound = z.object({ amount: z.number().min(0), inclusive: z.boolean() });

/** The one description of a filter: manual controls, URL and (stage 2) AI output. */
export const Filters = z.object({
  status: z.array(z.enum(STATUS)),
  type: z.array(z.enum(TYPE)),
  district: z.array(z.enum(DISTRICT)),
  overdue: z.boolean(), // false = no overdue filter
  submitted: DateFilter.nullable(),
  due: DateFilter.nullable(),
  feeMin: Bound.nullable(), // "over 5000" -> { amount: 5000, inclusive: false }
  feeMax: Bound.nullable(),
  sort: z.object({ by: z.enum(SORT_BY), dir: z.enum(["asc", "desc"]) }).nullable(),
});

export type Filters = z.infer<typeof Filters>;
export type DateFilter = z.infer<typeof DateFilter>;
export type Bound = z.infer<typeof Bound>;
