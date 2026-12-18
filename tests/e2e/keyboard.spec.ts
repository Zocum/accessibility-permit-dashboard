import { expect, test, type Page } from "@playwright/test";

const announcer = (page: Page) => page.getByTestId("announcer");
const remove = (page: Page, label: string) => page.getByRole("button", { name: `Remove filter: ${label}`, exact: true });

/** Tab until the element has focus, so the test proves it can be reached by keyboard. */
async function tabTo(page: Page, name: string, key = "Tab") {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press(key);
    const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim());
    if (focused === name) return;
  }
  throw new Error(`Never reached "${name}" with ${key}`);
}

test("Tab follows the visual order and nothing is announced on load", async ({ page }) => {
  await page.goto("/?district=harbor&type=event");
  await expect(announcer(page)).toHaveText("");
  for (const name of [
    "Skip to results", "Before", "After", "Report", "Filters", "Remove filter: Type Event", "Remove filter: District Harbor", "Clear all",
  ]) await pressTab(page, name);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("region", { name: "City permits" })).toBeFocused();
  for (const name of ["Status", "Submitted", "Due", "Fee", "Previous", "Page 1"]) await pressTab(page, name);
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Previous" })).toBeFocused();
  await expect(announcer(page)).toHaveText("");
});

async function pressTab(page: Page, name: string) {
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim())).toBe(name);
}

test("Enter and Space sort, keep focus and are announced", async ({ page }) => {
  await page.goto("/?page=3");
  await tabTo(page, "Fee");
  const header = page.getByRole("columnheader", { name: "Fee" });
  await page.keyboard.press("Enter");
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  await expect(page).toHaveURL(/\?sort=fee$/); // page reset to 1
  await expect(announcer(page)).toHaveText("Sorted by fee, ascending");
  await page.keyboard.press("Space");
  await expect(header).toHaveAttribute("aria-sort", "descending");
  await expect(announcer(page)).toHaveText("Sorted by fee, descending");
  await expect(page.locator("th[aria-sort]")).toHaveCount(1);
  await expect(header.getByRole("button")).toBeFocused();
  const fees = (await page.locator("td[data-column=fee]").allTextContents()).map((t) => Number(t.replace(/[$,]/g, "")));
  expect(fees).toHaveLength(25);
  expect(fees).toEqual([...fees].sort((a, b) => b - a));
});

test("removing chips moves focus to next, previous, then the Filters control", async ({ page }) => {
  await page.goto("/?type=event&district=harbor,west");
  await remove(page, "District Harbor").focus();
  await page.keyboard.press("Enter");
  await expect(remove(page, "District Harbor")).toHaveCount(0);
  await expect(remove(page, "District West")).toBeFocused();
  await expect(announcer(page)).toHaveText(/^\d+ permits found\.$/);
  await page.keyboard.press("Space");
  await expect(remove(page, "Type Event")).toBeFocused();
  await expect(page.getByRole("button", { name: "Clear all" })).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.locator("summary")).toBeFocused();
  await expect(announcer(page)).toHaveText("1,200 permits found.");
  await expect(page).toHaveURL(/\/$/);
});

test("Clear all keeps the sort and a sensible focus", async ({ page }) => {
  await page.goto("/?type=event&district=harbor&sort=-fee");
  await tabTo(page, "Clear all");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?sort=-fee$/);
  await expect(page.locator("summary")).toBeFocused();
});

test("pages are announced, keep focus and stop at the ends", async ({ page }) => {
  await page.goto("/");
  await tabTo(page, "Next");
  await page.keyboard.press("Enter");
  await expect(announcer(page)).toHaveText("Page 2 of 48");
  await expect(page.getByRole("button", { name: "Next" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Page 2", exact: true })).toHaveAttribute("aria-current", "page");
  const previous = page.getByRole("button", { name: "Previous" });
  await previous.focus();
  await page.keyboard.press("Enter");
  await expect(announcer(page)).toHaveText("Page 1 of 48");
  await page.keyboard.press("Enter"); // already on the first page
  await expect(previous).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});

test("filters work by keyboard; Back and reload restore them", async ({ page }) => {
  await page.goto("/");
  await tabTo(page, "Filters");
  await page.keyboard.press("Enter");
  const harbor = page.getByRole("checkbox", { name: "Harbor" });
  await harbor.focus();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/\?district=harbor$/);
  await expect(harbor).toBeFocused();
  await page.getByLabel("Fee at least ($)").focus();
  await page.keyboard.type("5,000");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?district=harbor&fee_gte=5000$/);
  await expect(remove(page, "Fee at least $5,000")).toBeVisible();
  await page.goBack();
  await expect(remove(page, "Fee at least $5,000")).toHaveCount(0);
  await expect(page.getByLabel("Fee at least ($)")).toHaveValue("");
  await expect(remove(page, "District Harbor")).toBeVisible();
  await page.reload();
  await expect(remove(page, "District Harbor")).toBeVisible();
  await expect(announcer(page)).toHaveText("");
});

test("the same result twice is announced again", async ({ page }) => {
  await page.goto("/?fee_gt=900000&type=event,building");
  await remove(page, "Type Event").press("Enter");
  await expect(announcer(page)).toHaveText("No permits found.");
  await announcer(page).locator("span").evaluate((el) => el.setAttribute("data-old", ""));
  await remove(page, "Type Building").press("Enter");
  await expect(announcer(page).locator("span:not([data-old])")).toHaveText("No permits found.");
});

test("invalid parameters and pages past the end do not break the page", async ({ page }) => {
  await page.goto("/?status=bogus&due=nonsense&page=999");
  await expect(page.getByRole("button", { name: "Page 48", exact: true })).toHaveAttribute("aria-current", "page");
});

test("the first HTML already contains the filtered rows", async ({ request }) => {
  const html = await (await request.get("/?district=harbor&type=event")).text();
  expect(html).toContain("Remove filter: District Harbor");
});

for (const width of [320, 1100, 1280]) {
  test(`focused sort buttons are fully visible after scrolling (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const region = page.getByRole("region", { name: "City permits" });
    for (const name of ["Status", "Submitted", "Due", "Fee", "Status"]) {
      await region.evaluate((el) => el.scrollTo(el.scrollLeft, 400));
      const button = page.getByRole("button", { name, exact: true });
      await button.focus();
      await expect.poll(() => button.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [box.left + 1, box.right - 1].every((x) => el.contains(document.elementFromPoint(x, box.y + box.height / 2)));
      }), { message: name }).toBe(true);
    }
  });
}

test("at 1280 px every column fits, also with overdue rows", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const path of ["/", "/?overdue=1"]) {
    await page.goto(path);
    const extra = await page.getByRole("region", { name: "City permits" }).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});

for (const path of ["/", "/?type=event,building&district=harbor,old_town&due=2027-01-18..2027-01-22&page=2"]) {
  test(`320 px: only the table scrolls sideways, targets are at least 24 px (${path})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await page.locator("summary").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const small = await page.locator("button, summary, select, label.check, .field input").evaluateAll((all) =>
      all.map((el) => [el.textContent, el.getBoundingClientRect()] as const)
        .filter(([, box]) => box.width < 24 || box.height < 24).map(([text]) => text));
    expect(small).toEqual([]);
  });
}
