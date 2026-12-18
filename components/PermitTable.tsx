"use client";

import {
  createColumnHelper, createPaginatedRowModel, createSortedRowModel,
  rowPaginationFeature, rowSortingFeature, tableFeatures, useTable,
} from "@tanstack/react-table";
import { useEffect, useRef } from "react";
import type { Filters } from "../lib/filters.ts";
import { DISTRICT_LABEL, formatDate, formatFee, STATUS_LABEL, TYPE_LABEL } from "../lib/labels.ts";
import { isOverdue } from "../lib/query.ts";
import { PAGE_SIZE, SORT_BY, STATUS, type Permit, type SortBy } from "../lib/values.ts";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

const compare = <T extends string | number>(a: T, b: T) => (a < b ? -1 : a > b ? 1 : 0);
const helper = createColumnHelper<typeof features, Permit>();

// Ids of sortable columns are the SORT_BY values from the filter schema.
const columns = helper.columns([
  helper.accessor("id", { header: "Permit" }),
  helper.accessor("type", { header: "Type", cell: (c) => TYPE_LABEL[c.getValue()] }),
  helper.accessor("status", {
    id: "status",
    header: "Status",
    // Workflow order, not alphabetical
    sortFn: (a, b) => STATUS.indexOf(a.original.status) - STATUS.indexOf(b.original.status),
    cell: (c) => <span className="status" data-status={c.getValue()}>{STATUS_LABEL[c.getValue()]}</span>,
  }),
  helper.accessor("district", { header: "District", cell: (c) => DISTRICT_LABEL[c.getValue()] }),
  helper.accessor("applicant", { header: "Applicant" }),
  helper.accessor("address", { header: "Address" }),
  helper.accessor("submittedOn", {
    id: "submitted",
    header: "Submitted",
    sortFn: (a, b) => compare(a.original.submittedOn, b.original.submittedOn),
    cell: (c) => <time dateTime={c.getValue()}>{formatDate(c.getValue())}</time>,
  }),
  helper.accessor("dueOn", {
    id: "due",
    header: "Due",
    sortFn: (a, b) => compare(a.original.dueOn, b.original.dueOn),
    cell: (c) => (
      <>
        <time dateTime={c.getValue()}>{formatDate(c.getValue())}</time>
        {isOverdue(c.row.original) && <strong className="overdue"> Overdue</strong>}
      </>
    ),
  }),
  helper.accessor("fee", {
    id: "fee",
    header: "Fee",
    sortFn: (a, b) => compare(a.original.fee, b.original.fee),
    cell: (c) => formatFee(c.getValue()),
  }),
]);

export const isSortable = (id: string): id is SortBy => (SORT_BY as readonly string[]).includes(id);

export type Props = { rows: Permit[]; sort: NonNullable<Filters["sort"]>; page: number; onSort: (by: SortBy) => void };

/** Sorting and paging without any markup. Both versions of the screen use it. */
export function usePermitTable({ rows, sort, page }: Omit<Props, "onSort">) {
  return useTable({
    features,
    columns,
    data: rows,
    getRowId: (permit) => permit.id,
    autoResetPageIndex: false, // the URL decides the page
    state: {
      sorting: [{ id: sort.by, desc: sort.dir === "desc" }],
      pagination: { pageIndex: page - 1, pageSize: PAGE_SIZE },
    },
  });
}

export function PermitTable({ rows, sort, page, onSort }: Props) {
  const table = usePermitTable({ rows, sort, page });

  // New rows start at the top. Sideways scrolling stays where the reader left it.
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => { region.current?.scrollTo({ top: 0 }); }, [rows, sort.by, sort.dir, page]);

  return (
    <div ref={region} className="table-scroll" role="region" aria-labelledby="permit-caption" tabIndex={0}>
      <table>
        <caption id="permit-caption">City permits</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const id = header.column.id;
                const dir = sort.by === id ? sort.dir : null;
                const ariaSort = dir ? (dir === "asc" ? "ascending" : "descending") : undefined;
                return (
                  <th key={header.id} scope="col" aria-sort={ariaSort} data-column={id}>
                    {isSortable(id) ? (
                      <button
                        type="button"
                        className="sort"
                        onClick={() => onSort(id)}
                        // Browsers leave a half-visible button where it is; bring all of it into view.
                        onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon dir={dir} />
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getAllCells().map((cell) =>
                cell.column.id === "id" ? (
                  <th key={cell.id} scope="row"><table.FlexRender cell={cell} /></th>
                ) : (
                  <td key={cell.id} data-column={cell.column.id}><table.FlexRender cell={cell} /></td>
                ),
              )}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="empty">No permits match these filters. Remove a filter to see more.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function SortIcon({ dir }: { dir: "asc" | "desc" | null }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 14" fill="currentColor">
      {dir !== "desc" && <path d="M5 0l4.5 5.5h-9z" />}
      {dir !== "asc" && <path d="M5 14L.5 8.5h9z" />}
    </svg>
  );
}
