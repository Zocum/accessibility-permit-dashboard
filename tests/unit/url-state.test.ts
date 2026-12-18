import { describe, expect, it } from "vitest";
import { emptyFilters, parseState, toQuery } from "../../lib/url-state.ts";

describe("URL round trip", () => {
  for (const query of [
    "",
    "status=submitted,in_review",
    "district=harbor&overdue=1&submitted=last_quarter&fee_gt=5000",
    "type=electrical,plumbing&fee_gte=200&fee_lt=1000",
    "due=2027-01-18..2027-01-22",
    "due=2027-01-18..",
    "submitted=..2026-12-31&fee_lte=99.5",
    "status=approved&sort=-fee&page=2",
    "sort=due",
  ]) {
    it(query || "(empty)", () => {
      const { filters, page } = parseState(query);
      expect(toQuery(filters, page)).toBe(query);
    });
  }
  it("resets the page when none is given", () => {
    expect(toQuery(parseState("sort=fee&page=7").filters)).toBe("sort=fee");
  });
});

describe("invalid parameters are dropped", () => {
  for (const query of [
    "status=bogus", "overdue=yes", "due=someday", "due=..", "due=2027-02-30..", "due=2027-01-22..2027-01-18",
    "fee_gt=-5", "fee_gt=abc", "fee_gt=", "sort=applicant", "sort=--fee", "page=0", "page=1.5", "page=-2", "foo=bar",
  ]) {
    it(query, () => expect(parseState(query)).toEqual({ filters: emptyFilters(), page: 1 }));
  }
  it("keeps the valid part of a list, once", () => {
    expect(parseState("status=approved,nope,submitted,approved").filters.status).toEqual(["submitted", "approved"]);
  });
});
