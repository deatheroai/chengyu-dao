import { test, expect } from "@playwright/test";

/** The 我们要搬家啦 strip on chengyu-dao's writing games (SPLIT-PLAN.md). */
const WITH_BANNER = [
  "/story-builder.html",
  "/story-writer.html",
  "/sentence-grower.html",
  "/sharp-eyes.html",
  "/story-order.html",
  "/de-di-de.html",
];
const WITHOUT_BANNER = ["/feelings-star.html", "/idiom-door.html", "/move.html"];

for (const path of WITH_BANNER) {
  test(`${path} shows the moving strip, linking to the move page`, async ({ page }) => {
    await page.goto(path);
    const bar = page.locator("#move-banner");
    await expect(bar).toBeVisible();
    await expect(bar).toContainText("我们要搬家啦");
    await expect(bar.locator("a")).toHaveAttribute("href", "/move.html");
  });
}

for (const path of WITHOUT_BANNER) {
  test(`${path} has no moving strip`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("load");
    await expect(page.locator("#move-banner")).toHaveCount(0);
  });
}

test("the strip keeps ?test on its link", async ({ page }) => {
  await page.goto("/story-builder.html?test");
  await expect(page.locator("#move-banner a")).toHaveAttribute("href", "/move.html?test");
});

test("✕ hides the strip for this tab only, and stores nothing in localStorage", async ({ page, context }) => {
  await page.goto("/story-builder.html");
  await page.evaluate(() => localStorage.clear());
  await page.locator("#move-banner button").click();
  await expect(page.locator("#move-banner")).toHaveCount(0);
  await page.goto("/sharp-eyes.html");
  await expect(page.locator("#move-banner")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  const other = await context.newPage();
  await other.goto("/sharp-eyes.html");
  await expect(other.locator("#move-banner")).toBeVisible();
});

test("after this browser's move is confirmed, the strip points to the new site", async ({ page }) => {
  await page.goto("/story-builder.html");
  await page.evaluate(() =>
    localStorage.setItem("chengyu-dao-move:done", JSON.stringify({ at: "2026-12-20T00:00:00Z", to: "https://xiaozuojia.vercel.app" })),
  );
  await page.reload();
  const bar = page.locator("#move-banner");
  await expect(bar).toContainText("已经搬到新网站");
  await expect(bar.locator("a")).toHaveAttribute("href", "https://xiaozuojia.vercel.app/");

  // A test-mode move only changes the strip in test mode.
  await page.goto("/story-builder.html?test");
  await expect(page.locator("#move-banner")).toContainText("我们要搬家啦");
});
