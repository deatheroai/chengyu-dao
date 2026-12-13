import { test, expect, type Page } from "@playwright/test";

/** Taps tray panels (by their right-order index) into the empty slots. */
async function placeAll(page: Page, panels: number[]): Promise<void> {
  for (const n of panels) await page.locator(`#tray .panel[data-panel="${n}"] .panel-main`).click();
}

test("home → a story; the first panel is locked and 检查 waits for a full strip", async ({ page }) => {
  await page.goto("/story-order.html");
  await expect(page.locator("#home-line")).toContainText("连环画");
  await page.locator("#btn-start").click();
  await expect(page.locator("#view-play")).toBeVisible();
  await expect(page.locator('#strip .slot[data-slot="0"] .panel')).toHaveClass(/locked/);
  await expect(page.locator("#tray .panel")).toHaveCount(3);
  await expect(page.locator("#btn-check")).toBeDisabled();
});

test("a wrong order gets ✓/✗ per pair and 团团's line; fixing it earns 良", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await expect(page.locator("#story-title")).toHaveText("受伤的小猫");

  await placeAll(page, [1, 3, 2]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#strip .gap.right")).toHaveCount(1);
  await expect(page.locator("#strip .gap.wrong")).toHaveCount(2);
  // 3 then 2: the story's own line for that pair.
  await expect(page.locator("#tuan-line")).toContainText("兽医");
  await expect(page.locator("#end")).toBeHidden();

  // Take back the last two, put them right.
  await page.locator('#strip .slot[data-slot="3"] .panel-main').click();
  await page.locator('#strip .slot[data-slot="2"] .panel-main').click();
  await expect(page.locator("#strip .gap.wrong")).toHaveCount(0);
  await expect(page.locator("#btn-check")).toBeDisabled();
  // Slot 2 was tapped last, so it fills first.
  await placeAll(page, [2, 3]);
  await page.locator("#btn-check").click();

  await expect(page.locator("#strip .gap.right")).toHaveCount(3);
  await expect(page.locator("#stamp")).toHaveText("良");
  await expect(page.locator("#tray-wrap")).toBeHidden();
});

test("right on the first 检查 earns 优, and 再排一个 opens the next story", async ({ page }) => {
  await page.goto("/story-order.html?story=pasar-shopping");
  await placeAll(page, [1, 2, 3]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#stamp")).toHaveText("优");
  await page.locator("#btn-next").click();
  await expect(page.locator("#story-title")).toHaveText("生日蛋糕");
  await expect(page.locator("#end")).toBeHidden();
  await expect(page.locator("#tray .panel")).toHaveCount(3);
});
