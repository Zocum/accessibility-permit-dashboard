import { useMemo } from "react";
import data from "../data/permits.json";
import type { Filters } from "./filters.ts";
import { filterPermits } from "./query.ts";
import { parseState, toQuery } from "./url-state.ts";
import { pushQuery, useUrlQuery } from "./use-url-query.ts";
import { DEFAULT_SORT, PAGE_SIZE, type Permit, type SortBy } from "./values.ts";

const permits = data as Permit[];

/** What both versions of the screen show, read from the URL: the only place filter state lives. */
export function usePermitView() {
  const search = useUrlQuery();
  const { filters, page: requestedPage } = useMemo(() => parseState(search), [search]);
  const rows = useMemo(() => filterPermits(permits, filters), [filters]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const sort = filters.sort ?? DEFAULT_SORT;
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, rows.length);

  return {
    filters, rows, page, pageCount, sort,
    summary: rows.length === 0 ? "No permits found" : `Showing ${first} to ${last} of ${rows.length.toLocaleString("en-US")} permits`,
    /** Returns false when nothing changed. */
    go: (next: Filters, nextPage = 1) => pushQuery(toQuery(next, nextPage)),
    sortedBy: (by: SortBy): Filters => ({
      ...filters, sort: { by, dir: sort.by === by && sort.dir === "asc" ? "desc" : "asc" },
    }),
  };
}
