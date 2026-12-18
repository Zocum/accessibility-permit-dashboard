// Writes data/permits.json. Same seed, same rows. Run: node scripts/generate-permits.ts
import { writeFileSync } from "node:fs";
import { addDays } from "../lib/periods.ts";
import { DEMO_DATE, DISTRICT, type District, type Permit, type PermitType, type Status } from "../lib/values.ts";

const COUNT = 1200;
let seed = 20270115;
function random(): number { // mulberry32
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const pick = <T>(items: readonly T[]): T => items[int(0, items.length - 1)]!;
function weighted<T>(items: readonly (readonly [T, number])[]): T {
  let roll = random() * items.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [item, weight] of items) if ((roll -= weight) < 0) return item;
  return items[0]![0];
}

const FEES: Record<PermitType, [number, number]> = {
  building: [450, 18000], electrical: [90, 2400], plumbing: [80, 1900], demolition: [600, 12500], event: [50, 3200],
};
const STREETS: Record<District, string[]> = {
  north: ["Larkfield Ave", "Juniper Hill Rd", "Northgate Blvd", "Tamarack Ln"],
  harbor: ["Pier St", "Netmaker Row", "Breakwater Dr", "Saltworks Ave"],
  old_town: ["Founders St", "Cooper Alley", "Assembly Sq", "Lantern St"],
  west: ["Millrace Rd", "Orchard Bend", "Westmoor Ave", "Quarry St"],
  airport: ["Hangar Way", "Runway Park Dr", "Beacon Field Rd", "Cargo Loop"],
};
const FIRST = ["Maya", "Owen", "Priya", "Luis", "Grace", "Tomasz", "Aisha", "Daniel", "Noor", "Elena", "Marcus", "Wen"];
const LAST = ["Aldren", "Bexley", "Castellan", "Dorrow", "Ekström", "Farrowby", "Galvane", "Hollis", "Imrie", "Jorvane"];
const NAME = ["Alderline", "Bluepier", "Copperfin", "Driftmark", "Eastmoor", "Fernhollow", "Gullwing", "Highmast"];
const TRADE: Record<PermitType, string[]> = {
  building: ["Builders LLC", "Construction Co.", "Homes Inc."],
  electrical: ["Electric LLC", "Power & Light Co."],
  plumbing: ["Plumbing Inc.", "Pipeworks LLC"],
  demolition: ["Demolition Co.", "Site Clearing LLC"],
  event: ["Events LLC", "Festival Group"],
};

function makePermit(): Omit<Permit, "id"> {
  // Squaring favours recent dates, as in a live system.
  const submittedOn = addDays(DEMO_DATE, -Math.floor(random() ** 1.6 * 560));
  const dueOn = addDays(submittedOn, int(21, 90));
  const type = weighted<PermitType>([["building", 34], ["electrical", 24], ["plumbing", 20], ["demolition", 9], ["event", 13]]);
  // Most old permits are settled. Those that fell due recently are often still open.
  const status = weighted<Status>(dueOn < addDays(DEMO_DATE, -60)
    ? [["approved", 78], ["rejected", 17], ["in_review", 2], ["waiting_on_applicant", 3]]
    : dueOn < DEMO_DATE
    ? [["approved", 42], ["rejected", 10], ["in_review", 24], ["waiting_on_applicant", 18], ["submitted", 6]]
    : [["submitted", 30], ["in_review", 32], ["waiting_on_applicant", 16], ["approved", 18], ["rejected", 4]]);
  const district = weighted(DISTRICT.map((d) => [d, d === "harbor" ? 2 : 1] as const));
  const [low, high] = FEES[type];
  return {
    type, status, district,
    applicant: random() < 0.62 ? `${pick(NAME)} ${pick(TRADE[type])}` : `${pick(FIRST)} ${pick(LAST)}`,
    address: `${int(1, 989)} ${pick(STREETS[district])}`,
    submittedOn, dueOn,
    fee: Math.round((low + random() ** 1.2 * (high - low)) / 5) * 5,
  };
}

const perYear: Record<string, number> = {};
const permits: Permit[] = Array.from({ length: COUNT }, makePermit)
  .sort((a, b) => (a.submittedOn < b.submittedOn ? -1 : a.submittedOn > b.submittedOn ? 1 : 0))
  .map((permit) => {
    const year = permit.submittedOn.slice(0, 4);
    perYear[year] = (perYear[year] ?? 0) + 1;
    return { id: `PA-${year}-${String(perYear[year]).padStart(5, "0")}`, ...permit };
  })
  .reverse(); // newest first is the default order of the table

const target = new URL("../data/permits.json", import.meta.url);
writeFileSync(target, `[\n${permits.map((p) => JSON.stringify(p)).join(",\n")}\n]\n`);
console.log(`Wrote ${permits.length} permits`);
