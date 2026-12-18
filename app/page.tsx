import { PermitDashboard } from "../components/PermitDashboard.tsx";
import { SiteShell } from "../components/SiteShell.tsx";

// Rendered per request so that the first HTML already matches the filters in the URL.
export const dynamic = "force-dynamic";

export default function After() {
  return (
    <SiteShell current="/" skip={{ href: "#results", label: "Skip to results" }}>
      <h1>Permits</h1>
      <p className="intro">The repaired version: it works with the keyboard alone and tells screen reader users what changed.</p>
      <PermitDashboard />
    </SiteShell>
  );
}
