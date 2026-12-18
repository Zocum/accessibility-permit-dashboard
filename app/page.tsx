import { PermitDashboard } from "../components/PermitDashboard.tsx";
import { formatDate } from "../lib/labels.ts";
import { DEMO_DATE } from "../lib/values.ts";

// Rendered per request so that the first HTML already matches the filters in the URL.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#results">Skip to results</a>
      <header className="site-header">
        <p className="site-name">City of Port Alder</p>
        <p>Demo date: <time dateTime={DEMO_DATE}>{formatDate(DEMO_DATE).replace("Jan", "January")}</time></p>
      </header>
      <main>
        <h1>Permits</h1>
        <PermitDashboard />
      </main>
      <footer className="site-footer">
        <p>Port Alder is a fictional city and all data is invented.</p>
        <p>Built by <a href="https://hectorjimenez.dev">Hector Jimenez</a></p>
      </footer>
    </>
  );
}
