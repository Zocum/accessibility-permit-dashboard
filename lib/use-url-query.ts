import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

const read = () => window.location.search.slice(1);

/**
 * The current query string, updated in the same event that changes it.
 * useSearchParams alone lags behind pushState: a checkbox would flip back for a moment,
 * and a second quick action would start from the old filters.
 */
export function useUrlQuery(): string {
  const onServer = useSearchParams().toString();
  return useSyncExternalStore(subscribe, read, () => onServer);
}

/** Returns false, and adds no history entry, when the query is already current. */
export function pushQuery(query: string): boolean {
  if (query === read()) return false;
  window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
  listeners.forEach((listener) => listener());
  return true;
}
