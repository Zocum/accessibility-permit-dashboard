import type { Metadata } from "next";
import { SiteShell } from "../../components/SiteShell.tsx";
import { FAULTS } from "../../lib/faults.ts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Sample accessibility report | City of Port Alder (demo)",
  description: "The faults in a typical data table, what they mean for users, how they were fixed and how the fixes were tested.",
};

const REPO = "https://github.com/Zocum/accessibility-permit-dashboard";
const EXAMPLE = "?district=harbor&overdue=1";

const CHECKS = [
  ["axe, WCAG 2.2 A and AA rules", "Repaired screen: default, filtered, empty, last page, and the filter panel with errors. Also this report.", "every push", "0 violations"],
  ["axe on the faulty screen", "Proof that the checker works, and the count above.", "every push", "Finds exactly the faults marked below"],
  ["Keyboard tests in Chromium", "Tab order, sorting, removing filters, paging, focus position, visible focus, announcement texts.", "every push", "Passed"],
  ["Layout at 320 px", "Only the table scrolls sideways. Targets are at least 24 by 24 px.", "every push", "Passed"],
  ["VoiceOver with Safari on macOS", "Walkthrough by hand: reading the table, sorting, filtering, removing filters and paging.", "December 18, 2026", "No problems found"],
  ["200% zoom, high contrast, reduced motion", "Checked by hand in Chrome. High contrast was emulated, not tested on Windows.", "December 18, 2026", "No problems found"],
  ["NVDA with Chrome on Windows", "The same walkthrough with a second screen reader.", "before release", "Not done yet"],
] as const;

export default function Report() {
  const byAxe = FAULTS.filter((fault) => fault.axeRule).length;
  return (
    <SiteShell current="/report" skip={{ href: "#faults", label: "Skip to the faults" }}>
      <article className="report">
        <h1>Sample report: permit table</h1>
        <p className="lead">
          The automated checker axe finds <strong>{byAxe} of {FAULTS.length}</strong> faults on the faulty screen.
          The other <strong>{FAULTS.length - byAxe}</strong> need someone who knows what to look for.
        </p>
        <p>
          Both screens show the same permits. Compare the <a href={`/before${EXAMPLE}`}>screen with faults</a> and
          the <a href={`/${EXAMPLE}`}>repaired screen</a>, each with two filters set.
        </p>

        <h2 id="faults" tabIndex={-1}>Faults, effects and fixes</h2>
        {FAULTS.map((fault, index) => (
          <section key={fault.id} className="fault" aria-labelledby={`fault-${fault.id}`}>
            <h3 id={`fault-${fault.id}`}>{index + 1}. {fault.title}</h3>
            <p className="fault-meta">WCAG {fault.wcag}. {fault.axeRule ? <>Found by axe (<code>{fault.axeRule}</code>).</> : "Not found by axe."}</p>
            <p>{fault.effect}</p>
            <p><strong>Fix:</strong> {fault.fix}</p>
            <dl className="code-pair">
              <div><dt>Before</dt><dd><code>{fault.before}</code></dd></div>
              <div><dt>After</dt><dd><code>{fault.after}</code></dd></div>
            </dl>
          </section>
        ))}

        <h2>Test results</h2>
        <p>Tested against WCAG 2.2 AA with the checks listed here. Automated checks find only part of the problems.</p>
        <ul className="checks">
          {CHECKS.map(([name, covers, when, result]) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{covers}</p>
              <p><strong>{result}</strong> ({when})</p>
            </li>
          ))}
        </ul>
        <p>The <a href={`${REPO}/actions`}>test runs</a> and the <a href={REPO}>source code</a> are public.</p>

        <h2>Does your table have these faults?</h2>
        <p>I find and repair them in existing products, and leave the tests behind. <a href="https://hectorjimenez.dev">Contact Hector Jimenez</a></p>
      </article>
    </SiteShell>
  );
}
