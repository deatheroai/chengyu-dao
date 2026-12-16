import { test, expect, type Page } from "@playwright/test";

/** The writing games' old pages forward old bookmarks (SPLIT-PLAN.md, Phase 6). */
const PAGES = [
  "story-builder",
  "story-writer",
  "sentence-grower",
  "sharp-eyes",
  "feelings-star",
  "story-order",
  "de-di-de",
];
const NEW_SITE = "https://xiaozuojia.vercel.app";

async function stubNewSite(page: Page): Promise<void> {
  await page.route(`${NEW_SITE}/**`, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>new site</title>" }),
  );
}

async function seed(page: Page, data: Record<string, string>): Promise<void> {
  await page.goto("/favicon.svg");
  await page.evaluate((d) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, data);
}

for (const name of PAGES) {
  test(`${name}.html goes to the same game on the new site`, async ({ page }) => {
    await stubNewSite(page);
    await seed(page, { "idiom-session-history": "[]" });
    await page.goto(`/${name}.html`);
    await page.waitForURL(`${NEW_SITE}/${name}.html`);
  });
}

test("a browser with unmoved progress is sent to the move page instead", async ({ page }) => {
  await stubNewSite(page);
  await seed(page, { "chengyu-dao:de-di-de:progress:v1": '{"rounds":3}' });
  await page.goto("/de-di-de.html");
  await page.waitForURL(/\/move\.html$/);
  await expect(page.locator("#home-summary")).toContainText("的地得分篮子");
  expect(await page.evaluate(() => localStorage.getItem("chengyu-dao:de-di-de:progress:v1"))).toBe('{"rounds":3}');
});

test("once this browser's move is confirmed, it goes to the new site", async ({ page }) => {
  await stubNewSite(page);
  await seed(page, { "chengyu-dao:story-builder:library:v1": "[]", "chengyu-dao-move:done": "{}" });
  await page.goto("/story-builder.html");
  await page.waitForURL(`${NEW_SITE}/story-builder.html`);
});

test("?test is kept on the way", async ({ page }) => {
  await stubNewSite(page);
  await seed(page, {});
  await page.goto("/sharp-eyes.html?test");
  await page.waitForURL(`${NEW_SITE}/sharp-eyes.html?test`);

  await seed(page, { "chengyu-dao:sharp-eyes:progress:v1:test": "{}" });
  await page.goto("/sharp-eyes.html?test");
  await page.waitForURL(/\/move\.html\?test$/);
});

test("the idiom game is unchanged at the site root", async ({ page }) => {
  await page.goto("/");
  await page.waitForURL(/\/idiom-door\.html$/);
});
