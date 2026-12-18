"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import data from "../data/permits.json";
import type { Filters } from "../lib/filters.ts";
import { activeChips, countLabel, SORT_LABEL } from "../lib/labels.ts";
import { filterPermits } from "../lib/query.ts";
import { emptyFilters, parseState, toQuery } from "../lib/url-state.ts";
import { pushQuery, useUrlQuery } from "../lib/use-url-query.ts";
import { DEFAULT_SORT, PAGE_SIZE, type Permit, type SortBy } from "../lib/values.ts";
import { FilterChips } from "./FilterChips.tsx";
import { FilterPanel } from "./FilterPanel.tsx";
import { Pagination } from "./Pagination.tsx";
import { PermitTable } from "./PermitTable.tsx";

const permits = data as Permit[];

export function PermitDashboard() {
  // The URL is the only place filter state lives.
  const search = useUrlQuery();
  const { filters, page: requestedPage } = useMemo(() => parseState(search), [search]);
  const rows = useMemo(() => filterPermits(permits, filters), [filters]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const filtersToggle = useRef<HTMLElement>(null);
  const sort = filters.sort ?? DEFAULT_SORT;

  function go(next: Filters, nextPage = 1) {
    // Applying unchanged values is still answered, otherwise the button seems dead.
    if (!pushQuery(toQuery(next, nextPage))) announce(countLabel(rows.length));
  }

  function sortBy(by: SortBy) {
    const dir = sort.by === by && sort.dir === "asc" ? "desc" : "asc";
    go({ ...filters, sort: { by, dir } });
  }

  const filterKey = toQuery({ ...filters, sort: null });
  const sortKey = filters.sort ? `${filters.sort.by} ${filters.sort.dir}` : "";
  const [announcement, announce] = useAnnouncement({ filterKey, sortKey, page }, (changed) => {
    if (changed === "filters") return countLabel(rows.length);
    if (changed === "page") return `Page ${page} of ${pageCount}`;
    if (!filters.sort) return "Default order, newest first";
    return `Sorted by ${SORT_LABEL[filters.sort.by]}, ${filters.sort.dir === "asc" ? "ascending" : "descending"}`;
  });

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, rows.length);

  return (
    <>
      <FilterPanel filters={filters} onChange={go} toggleRef={filtersToggle} />
      <FilterChips
        chips={activeChips(filters)}
        onRemove={(chip) => go(chip.without)}
        onClear={() => go({ ...emptyFilters(), sort: filters.sort })}
        fallbackFocus={filtersToggle}
      />
      <section id="results" tabIndex={-1} aria-label="Results">
        <p className="result-count">
          {rows.length === 0 ? "No permits found" : `Showing ${first} to ${last} of ${rows.length.toLocaleString("en-US")} permits`}
        </p>
        <PermitTable rows={rows} sort={sort} page={page} onSort={sortBy} />
        {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onPage={(next) => go(filters, next)} />}
      </section>
      <div role="status" className="visually-hidden" data-testid="announcer">
        {/* A new key replaces the node, so the same sentence twice in a row is still announced. */}
        {announcement && <span key={announcement.id}>{announcement.text}</span>}
      </div>
    </>
  );
}

type Snapshot = { filterKey: string; sortKey: string; page: number };

/** Describes what changed since the last render. Silent on first load; also covers the Back button. */
function useAnnouncement(now: Snapshot, describe: (changed: "filters" | "sort" | "page") => string) {
  const previous = useRef(now);
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const announce = (text: string) => setMessage((old) => ({ id: (old?.id ?? 0) + 1, text }));
  useEffect(() => {
    const before = previous.current;
    previous.current = now;
    const changed =
      before.filterKey !== now.filterKey ? "filters"
      : before.sortKey !== now.sortKey ? "sort"
      : before.page !== now.page ? "page"
      : null;
    if (changed) announce(describe(changed));
  });
  return [message, announce] as const;
}
