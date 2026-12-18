import type { Metadata } from "next";
import { FaultyDashboard } from "../../components/FaultyDashboard.tsx";
import { SiteShell } from "../../components/SiteShell.tsx";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Permits with deliberate faults | City of Port Alder (demo)",
  robots: { index: false },
};

export default function Before() {
  return (
    <SiteShell current="/before" skip={{ href: "#results", label: "Skip to results" }}>
      <h1>Permits</h1>
      <p className="intro"><strong>Example with deliberate faults.</strong> It looks almost the same. Now try sorting the table without a mouse.</p>
      <FaultyDashboard />
    </SiteShell>
  );
}
