import type { ReactNode } from "react";
import { formatDate } from "../lib/labels.ts";
import { DEMO_DATE } from "../lib/values.ts";
import { VersionNav } from "./VersionNav.tsx";

export function SiteShell({ current, skip, children }: { current: string; skip: { href: string; label: string }; children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href={skip.href}>{skip.label}</a>
      <header className="site-header">
        <p className="site-name">City of Port Alder</p>
        <VersionNav current={current} />
        <p>Demo date: <time dateTime={DEMO_DATE}>{formatDate(DEMO_DATE).replace("Jan", "January")}</time></p>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <p>Port Alder is a fictional city and all data is invented.</p>
        <p>Built by <a href="https://hectorjimenez.dev">Hector Jimenez</a></p>
      </footer>
    </>
  );
}
