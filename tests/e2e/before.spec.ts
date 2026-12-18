import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { FAULTS } from "../../lib/faults.ts";

const PATH = "/before?district=harbor&overdue=1";
const faulty = (page: Page) => page.locator(".faulty");
const fee = (page: Page) => faulty(page).locator(".div-head [data-column=fee]");

test("axe finds exactly the faults that the report credits to it", async ({ page }) => {
  await page.goto(PATH);
  await page.locator(".dropdown").click(); // give axe the open menu as well
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => v.id).sort()).toEqual(FAULTS.flatMap((f) => f.axeRule ?? []).sort());
});

test("is labelled and kept out of search engines", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.getByText("Example with deliberate faults.")).toBeVisible();
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
});

test("Before and After show the same rows and keep the query", async ({ page }) => {
  await page.goto("/before?district=harbor&overdue=1&sort=-fee&page=2");
  const before = await page.locator(".div-row:not(.div-head) [data-column=id]").allTextContents();
  expect(before.length).toBeGreaterThan(0);
  await page.getByRole("link", { name: "After", exact: true }).click();
  await expect(page).toHaveURL(/\/\?district=harbor&overdue=1&sort=-fee&page=2$/);
  expect(await page.locator("tbody th").allTextContents()).toEqual(before);
});

// The faults axe does not report: each one must really be there.
test("faults 1 and 8: no table, and the status cell is empty", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByRole("columnheader")).toHaveCount(0);
  const status = page.locator(".div-row:not(.div-head) [data-column=status]");
  expect(new Set(await status.allTextContents())).toEqual(new Set([""]));
});

test("faults 2, 3 and 7: a mouse can sort, but nothing says so", async ({ page }) => {
  await page.goto(PATH);
  await fee(page).click();
  await expect(page).toHaveURL(/sort=fee$/);
  await expect(page.locator("[aria-sort]")).toHaveCount(0);
  await expect(faulty(page).locator("[role=status], [aria-live]")).toHaveCount(0);
  expect(await fee(page).evaluate((el) => el.tabIndex)).toBe(-1);
});

test("faults 2, 4 and 5: Tab skips headers and filters and shows no focus", async ({ page }) => {
  await page.goto(PATH);
  const reached: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const item = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return el?.closest(".faulty") ? { text: el.textContent!.trim().slice(0, 12), outline: getComputedStyle(el).outlineStyle } : null;
    });
    if (!item) continue;
    reached.push(item.text);
    expect(item.outline).toBe("none");
  }
  expect(reached).toContain("Clear all");
  expect(reached).not.toContain("Filters");
  expect(reached).not.toContain("Fee");
  await expect(page.getByRole("button", { name: "Filters" })).toHaveCount(0);
  await page.locator(".dropdown").click();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
});

for (const path of [PATH, "/report"]) {
  test(`320 px: ${path} does not scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
