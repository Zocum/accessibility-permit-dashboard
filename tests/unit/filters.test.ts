import { expect, it } from "vitest";
import { Filters } from "../../lib/filters.ts";
import { activeChips } from "../../lib/labels.ts";
import { parseState } from "../../lib/url-state.ts";

it("everything the URL parser produces is valid for the schema", () => {
  for (const query of ["", "status=approved&type=event&overdue=1&submitted=today&due=2027-01-18..&fee_gt=1&fee_lte=9.5&sort=-due"]) {
    const { filters } = parseState(query);
    expect(Filters.parse(filters)).toEqual(filters);
  }
});

it("the schema rejects negative fees and unknown values", () => {
  const { filters } = parseState("");
  expect(Filters.safeParse({ ...filters, feeMin: { amount: -1, inclusive: true } }).success).toBe(false);
  expect(Filters.safeParse({ ...filters, status: ["urgent"] }).success).toBe(false);
});

it("names each chip and removes only its own filter", () => {
  const chips = activeChips(parseState("district=harbor,west&fee_gt=5000&submitted=last_quarter").filters);
  expect(chips.map((c) => c.label)).toEqual(["District Harbor", "District West", "Submitted last quarter", "Fee over $5,000"]);
  expect(chips[0]!.without.district).toEqual(["west"]);
  expect(chips[0]!.without.feeMin).toEqual({ amount: 5000, inclusive: false });
});
