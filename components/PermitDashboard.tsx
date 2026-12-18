"use client";

import { useEffect, useRef, useState } from "react";
import type { Filters } from "../lib/filters.ts";
import { activeChips, countLabel, SORT_LABEL } from "../lib/labels.ts";
import { emptyFilters, toQuery } from "../lib/url-state.ts";
import { usePermitView } from "../lib/use-permit-view.ts";
import { FilterChips } from "./FilterChips.tsx";
import { FilterPanel } from "./FilterPanel.tsx";
import { Pagination } from "./Pagination.tsx";
import { PermitTable } from "./PermitTable.tsx";

export function PermitDashboard() {
  const view = usePermitView();
  const { filters, rows, page, pageCount, sort } = view;
  const filtersToggle = useRef<HTMLElement>(null);

  function go(next: Filters, nextPage = 1) {
    // Applying unchanged values is still answered, otherwise the button seems dead.
    if (!view.go(next, nextPage)) announce(countLabel(rows.length));
  }

  const filterKey = toQuery({ ...filters, sort: null });
  const sortKey = filters.sort ? `${filters.sort.by} ${filters.sort.dir}` : "";
  const [announcement, announce] = useAnnouncement({ filterKey, sortKey, page }, (changed) => {
    if (changed === "filters") return countLabel(rows.length);
    if (changed === "page") return `Page ${page} of ${pageCount}`;
    if (!filters.sort) return "Default order, newest first";
    return `Sorted by ${SORT_LABEL[filters.sort.by]}, ${filters.sort.dir === "asc" ? "ascending" : "descending"}`;
  });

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
          {view.summary}
        </p>
        <PermitTable rows={rows} sort={sort} page={page} onSort={(by) => go(view.sortedBy(by))} />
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
