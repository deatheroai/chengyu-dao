import { test, expect, type Page } from "@playwright/test";

/** The panels in the strip, top to bottom, as right-order indices. */
async function order(page: Page): Promise<number[]> {
  const ids = await page.locator("#strip .panel").evaluateAll((els) =>
    els.map((el) => Number((el as HTMLElement).dataset.panel)),
  );
  return ids;
}

/** Puts the strip in the given order by tapping pairs to swap them. */
async function tapInto(page: Page, want: number[]): Promise<void> {
  for (let slot = 0; slot < want.length; slot++) {
    const now = await order(page);
    const at = now.indexOf(want[slot]);
    if (at === slot) continue;
    await page.locator("#strip .panel").nth(slot).click();
    await page.locator("#strip .panel").nth(at).click();
  }
  expect(await order(page)).toEqual(want);
}

/** Drags the panel in slot `from` onto slot `to` with the mouse. */
async function drag(page: Page, from: number, to: number): Promise<void> {
  const a = await page.locator("#strip .panel").nth(from).boundingBox();
  const b = await page.locator("#strip .panel").nth(to).boundingBox();
  if (!a || !b) throw new Error("panel not on screen");
  const x = a.x + 20;
  await page.mouse.move(x, a.y + a.height / 2);
  await page.mouse.down();
  const endY = b.y + b.height / 2 + (to > from ? 10 : -10);
  await page.mouse.move(x, (a.y + endY) / 2, { steps: 5 });
  await page.mouse.move(x, endY, { steps: 5 });
  await page.mouse.up();
}

test("home → a story: every panel jumbled in the strip, nothing locked", async ({ page }) => {
  await page.goto("/story-order.html");
  await expect(page.locator("#home-line")).toContainText("连环画");
  await page.locator("#btn-start").click();
  await expect(page.locator("#view-play")).toBeVisible();
  await expect(page.locator("#strip .panel")).toHaveCount(4);
  const o = await order(page);
  expect([...o].sort()).toEqual([0, 1, 2, 3]);
  expect(o).not.toEqual([0, 1, 2, 3]);
});

test("dragging a panel moves it and shifts the others", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await tapInto(page, [3, 0, 1, 2]);
  await drag(page, 0, 3);
  expect(await order(page)).toEqual([0, 1, 2, 3]);
  await drag(page, 2, 0);
  expect(await order(page)).toEqual([2, 0, 1, 3]);
});

test("a wrong order gets ✓/✗ per pair and 团团's line; fixing it earns 良", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await expect(page.locator("#story-title")).toHaveText("受伤的小猫");
  await tapInto(page, [0, 1, 3, 2]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#strip .gap-mark.right")).toHaveCount(1);
  await expect(page.locator("#strip .gap-mark.wrong")).toHaveCount(2);
  // 3 then 2: the story's own line for that pair.
  await expect(page.locator("#tuan-line")).toContainText("兽医");
  await expect(page.locator("#end")).toBeHidden();

  await tapInto(page, [0, 1, 2, 3]);
  await expect(page.locator("#strip .gap-mark")).toHaveCount(0);
  await page.locator("#btn-check").click();
  await expect(page.locator("#strip .gap-mark.right")).toHaveCount(3);
  await expect(page.locator("#stamp")).toHaveText("良");
  await expect(page.locator("#play-actions")).toBeHidden();
});

test("right on the first 检查 earns 优, and 再排一个 opens the next story", async ({ page }) => {
  await page.goto("/story-order.html?story=pasar-shopping");
  await tapInto(page, [0, 1, 2, 3]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#stamp")).toHaveText("优");
  await page.locator("#btn-next").click();
  await expect(page.locator("#story-title")).toHaveText("生日蛋糕");
  await expect(page.locator("#end")).toBeHidden();
  await expect(page.locator("#strip .panel")).toHaveCount(4);
});
