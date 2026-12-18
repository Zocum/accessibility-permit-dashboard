import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
}

for (const [name, path] of [
  ["default", "/"],
  ["filtered and sorted", "/?district=harbor&overdue=1&submitted=last_quarter&fee_gt=5000&sort=-fee"],
  ["empty", "/?fee_gt=900000"],
  ["last page", "/?page=48"],
  ["report", "/report"],
] as const) {
  test(`axe: ${name}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoViolations(page);
  });
}

test("axe: filter panel open with errors", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Filters", { exact: true }).click();
  await page.getByLabel("Due", { exact: true }).selectOption("range");
  await page.getByLabel("Fee at least ($)").fill("lots");
  await page.getByRole("button", { name: "Apply dates and fees" }).click();
  await expect(page.getByLabel("Due from")).toBeFocused();
  await expect(page.getByLabel("Due from")).toHaveAccessibleDescription("Enter a start date, an end date or both.");
  await expectNoViolations(page);
});
