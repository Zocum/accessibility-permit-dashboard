"use client";

// DELIBERATE FAULTS. This is the "Before" example; do not copy from it.
// The numbers refer to lib/faults.ts. Everything not numbered is the same as in the repaired version.

import { useState } from "react";
import type { Filters } from "../lib/filters.ts";
import { activeChips, DISTRICT_LABEL, STATUS_LABEL, TYPE_LABEL } from "../lib/labels.ts";
import { emptyFilters } from "../lib/url-state.ts";
import { usePermitView } from "../lib/use-permit-view.ts";
import { DISTRICT, STATUS, TYPE } from "../lib/values.ts";
import { DatesAndFees } from "./FilterPanel.tsx";
import { Pagination } from "./Pagination.tsx";
import { isSortable, SortIcon, usePermitTable, type Props } from "./PermitTable.tsx";

export function FaultyDashboard() {
  const view = usePermitView();
  const { filters, rows, page, pageCount, sort, go } = view;
  const chips = activeChips(filters);

  return (
    <div className="faulty">{/* 5: the class removes every focus outline */}
      <Dropdown filters={filters} onChange={go} />
      {chips.length > 0 && (
        <div className="chips">
          {chips.map((chip) => (
            <span key={chip.key} className="chip">
              {chip.label}
              {/* 10: 16 px, 11: no name */}
              <button type="button" className="chip-x" onClick={() => go(chip.without)}>
                <svg viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2"><path d="M2 2l8 8M10 2l-8 8" /></svg>
              </button>
            </span>
          ))}
          {chips.length >= 2 && (
            <button type="button" className="clear" onClick={() => go({ ...emptyFilters(), sort: filters.sort })}>Clear all</button>
          )}
        </div>
      )}
      <section id="results" tabIndex={-1} aria-label="Results">
        <p className="result-count">{view.summary}</p>{/* 7: changes silently, 9: pale grey */}
        <DivTable rows={rows} sort={sort} page={page} onSort={(by) => go(view.sortedBy(by))} />
        {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onPage={(next) => go(filters, next)} />}
      </section>
    </div>
  );
}

/** 4: a dropdown and options without role, name or state */
function Dropdown({ filters, onChange }: { filters: Filters; onChange: (next: Filters) => void }) {
  const [open, setOpen] = useState(false);

  function group<T extends string>(title: string, all: readonly T[], labels: Record<T, string>, selected: T[], apply: (next: T[]) => void) {
    return (
      <div>
        <div className="group-title">{title}</div>
        {all.map((value) => (
          <Option key={value} on={selected.includes(value)} label={labels[value]}
            onClick={() => apply(all.filter((v) => (v === value) !== selected.includes(v)))} />
        ))}
        {title === "Status" && (
          <Option on={filters.overdue} label="Overdue only" onClick={() => onChange({ ...filters, overdue: !filters.overdue })} />
        )}
      </div>
    );
  }

  return (
    <div className="filters">
      <div className="dropdown" onClick={() => setOpen(!open)}><span className={open ? "caret open" : "caret"} />Filters</div>
      {open && (
        <div className="filter-groups">
          {group("Status", STATUS, STATUS_LABEL, filters.status, (status) => onChange({ ...filters, status }))}
          {group("Type", TYPE, TYPE_LABEL, filters.type, (type) => onChange({ ...filters, type }))}
          {group("District", DISTRICT, DISTRICT_LABEL, filters.district, (district) => onChange({ ...filters, district }))}
          <DatesAndFees filters={filters} onChange={onChange} />
        </div>
      )}
    </div>
  );
}

function Option({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return <div className="check" onClick={onClick}><span className={on ? "box on" : "box"} />{label}</div>;
}

/** 1: a table built from divs */
function DivTable({ rows, sort, page, onSort }: Props) {
  const table = usePermitTable({ rows, sort, page });
  return (
    // The container itself is sound: scrolling it by keyboard is not one of the listed faults.
    <div className="table-scroll" role="region" aria-label="City permits" tabIndex={0}>
      <div className="div-table">
        <div className="div-caption">City permits</div>
        {table.getHeaderGroups().map((group) => (
          <div key={group.id} className="div-row div-head">
            {group.headers.map((header) => {
              const id = header.column.id;
              if (!isSortable(id)) return <div key={header.id} data-column={id}><table.FlexRender header={header} /></div>;
              return (
                // 2: sorting by mouse click only
                <div key={header.id} data-column={id} className="sortable" onClick={() => onSort(id)}>
                  <table.FlexRender header={header} />
                  {/* 3: the direction exists only as a picture */}
                  <SortIcon dir={sort.by === id ? sort.dir : null} />
                </div>
              );
            })}
          </div>
        ))}
        {table.getRowModel().rows.map((row) => (
          <div key={row.id} className="div-row">
            {row.getAllCells().map((cell) => (
              <div key={cell.id} data-column={cell.column.id}>
                {/* 8: status as a coloured dot only */}
                {cell.column.id === "status"
                  ? <span className="status" data-status={row.original.status} />
                  : <table.FlexRender cell={cell} />}
              </div>
            ))}
          </div>
        ))}
        {rows.length === 0 && <div className="div-empty">No permits match these filters. Remove a filter to see more.</div>}
      </div>
    </div>
  );
}
