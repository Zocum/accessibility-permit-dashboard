import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterPermits, isOverdue } from "../../lib/query.ts";
import { parseState } from "../../lib/url-state.ts";
import type { Permit } from "../../lib/values.ts";

const permits: Permit[] = JSON.parse(readFileSync(new URL("../../data/permits.json", import.meta.url), "utf8"));
const run = (query: string) => filterPermits(permits, parseState(query).filters);

const permit = (over: Partial<Permit>): Permit => ({
  id: "PA-2026-00001", type: "building", status: "in_review", district: "harbor", applicant: "A", address: "B",
  submittedOn: "2026-11-01", dueOn: "2027-01-14", fee: 5000, ...over,
});

it("has 1,200 permits with unique ids and valid dates", () => {
  expect(permits.length).toBe(1200);
  expect(new Set(permits.map((p) => p.id)).size).toBe(1200);
  expect(permits.every((p) => p.submittedOn < p.dueOn && p.submittedOn <= "2027-01-15")).toBe(true);
});

it("overdue means open and due before the demo date", () => {
  expect(isOverdue(permit({}))).toBe(true);
  expect(isOverdue(permit({ dueOn: "2027-01-15" }))).toBe(false);
  expect(isOverdue(permit({ status: "approved" }))).toBe(false);
});

it("respects inclusive and exclusive fee limits", () => {
  const count = (query: string) => filterPermits([permit({})], parseState(query).filters).length;
  expect([count("fee_gt=5000"), count("fee_gte=5000"), count("fee_lt=5000"), count("fee_lte=5000")]).toEqual([0, 1, 0, 1]);
});

describe("every section 8 filter returns at least 3 rows", () => {
  for (const query of [
    "district=harbor&overdue=1&submitted=last_quarter&fee_gt=5000",
    "status=waiting_on_applicant",
    "status=submitted,in_review,waiting_on_applicant&type=demolition",
    "type=electrical,plumbing&fee_gte=200&fee_lt=1000",
    "due=2027-01-18..2027-01-22",
    "district=old_town",
    "district=harbor&overdue=1",
  ]) {
    it(query, () => expect(run(query).length >= 3).toBe(true));
  }
});
