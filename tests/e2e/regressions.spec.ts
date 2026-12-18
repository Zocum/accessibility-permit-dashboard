import { expect, test, type Page } from "@playwright/test";

const announcer = (page: Page) => page.getByTestId("announcer");
const region = (page: Page) => page.getByRole("region", { name: "City permits" });

test("a checkbox never flips back, and quick changes are all kept", async ({ page }) => {
  await page.goto("/");
  await page.locator("summary").click();
  const states = await page.evaluate(() => {
    const box = (name: string) =>
      [...document.querySelectorAll("label.check")].find((l) => l.textContent?.trim() === name)!.querySelector("input")!;
    box("Harbor").click();
    const harbor = box("Harbor").checked;
    box("West").click();
    return [harbor, box("Harbor").checked, box("West").checked];
  });
  expect(states).toEqual([true, true, true]);
  await expect(page).toHaveURL(/\?district=harbor,west$/);
});

test("every quick press on Next counts", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Next" }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?page=4$/);
  await expect(announcer(page)).toHaveText("Page 4 of 48");
});

test("a new page or sort order starts at the top of the table", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/");
  for (const name of ["Next", "Fee"]) {
    await region(page).evaluate((el) => el.scrollTo(9999, 9999));
    const left = await region(page).evaluate((el) => el.scrollLeft);
    await page.getByRole("button", { name, exact: true }).click();
    await expect.poll(() => region(page).evaluate((el) => el.scrollTop), { message: name }).toBe(0);
    expect(await region(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(left - 60);
  }
});

test("applying unchanged values is announced and adds no history entry", async ({ page }) => {
  await page.goto("/?fee_gte=5000");
  await page.locator("summary").click();
  const entries = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: "Apply dates and fees" }).click();
  await expect(announcer(page)).toHaveText(/^[\d,]+ permits found\.$/);
  expect(await page.evaluate(() => history.length)).toBe(entries);
});

test("the default order is shown in the header", async ({ page }) => {
  await page.goto("/");
  const ids = () => page.locator("tbody th").allTextContents();
  const submitted = page.getByRole("columnheader", { name: "Submitted" });
  await expect(submitted).toHaveAttribute("aria-sort", "descending");
  const before = await ids();
  await page.goto("/?sort=-submitted");
  expect(await ids()).toEqual(before);
  await submitted.getByRole("button").click();
  await expect(submitted).toHaveAttribute("aria-sort", "ascending");
});

test("every control shows a visible focus ring", async ({ page }) => {
  await page.goto("/?district=harbor&type=event");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter"); // open the filters
  const missing: string[] = [];
  for (let i = 0; i < 45; i++) {
    await page.keyboard.press("Tab");
    const result = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (!el || el === document.body) return null;
      const { outlineStyle, outlineWidth } = getComputedStyle(el);
      return { name: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? el.tagName, ok: outlineStyle !== "none" && parseFloat(outlineWidth) >= 2 };
    });
    if (!result) break;
    if (!result.ok) missing.push(result.name);
  }
  expect(missing).toEqual([]);
});

test("status is written as text, never shown by colour alone", async ({ page }) => {
  await page.goto("/");
  const allowed = ["Submitted", "In review", "Waiting on applicant", "Approved", "Rejected"];
  const shown = await page.locator("td[data-column=status]").allInnerTexts();
  expect(shown).toHaveLength(25);
  expect(shown.filter((text) => !allowed.includes(text.trim()))).toEqual([]);
});
