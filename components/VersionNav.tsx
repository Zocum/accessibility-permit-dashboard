"use client";

import { useUrlQuery } from "../lib/use-url-query.ts";

const PAGES = [["/before", "Before"], ["/", "After"], ["/report", "Report"]] as const;

/** Ordinary links with the current query, so every page shows the same filtered rows. */
export function VersionNav({ current }: { current: string }) {
  const query = useUrlQuery();
  return (
    <nav aria-label="Versions of this screen">
      <ul className="versions">
        {PAGES.map(([path, label]) => (
          <li key={path}>
            <a href={query ? `${path}?${query}` : path} aria-current={path === current ? "page" : undefined}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
