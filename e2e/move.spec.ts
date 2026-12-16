import { test, expect, type Page } from "@playwright/test";
import { encodeJson, makePayload } from "../src/common/move/payload";

/**
 * move.html between two sites (SPLIT-PLAN.md). Two dev servers on
 * different ports are different origins, so each has its own
 * localStorage, like chengyu-dao.vercel.app and xiaozuojia.vercel.app.
 * OLD plays the site the progress is on, NEW the site it moves to.
 */
const OLD = "http://localhost:4174";
const NEW = "http://localhost:4173";

const LIBRARY = JSON.stringify([
  { id: "a", adventureId: "park", title: "小猫去公园", savedAt: 1, lines: [{ by: "child", text: "小猫高高兴兴地去公园。" }] },
  { id: "b", adventureId: "rain", title: "下雨天", savedAt: 2, lines: [] },
]);

const HER_PROGRESS: Record<string, string> = {
  "chengyu-dao:story-builder:library:v1": LIBRARY,
  "chengyu-dao:sharp-eyes:progress:v1": '{"level":3}',
  "chengyu-dao:de-di-de:progress:v1": '{"best":12.5}',
  "story-writer:v1:strawberry-farm": '{"stars":{"莓":3}}',
};
const TEST_COPY = { "chengyu-dao:story-builder:library:v1:test": "[]" };
/** The idiom game's keys on the old site: must never move. */
const IDIOM = { "idiom-session-history": "[1,2]", "idiom-cloud-code": "ABCD1234" };

const movePage = (origin: string, partner: string, extra = "") =>
  `${origin}/move.html?partner=${encodeURIComponent(partner)}${extra}`;

async function seed(page: Page, origin: string, data: Record<string, string>): Promise<void> {
  await page.goto(`${origin}/favicon.svg`);
  await page.evaluate((d) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, data);
}

async function storage(page: Page, origin: string): Promise<Record<string, string>> {
  if (new URL(page.url()).origin !== origin) await page.goto(`${origin}/favicon.svg`);
  return page.evaluate(() => {
    const out: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      out[k] = localStorage.getItem(k)!;
    }
    return out;
  });
}

const withoutMeta = (s: Record<string, string>) =>
  Object.fromEntries(Object.entries(s).filter(([k]) => !k.startsWith("chengyu-dao-move:")));

test("a full move: send, confirm, receipt, and the old site marks it done", async ({ page }) => {
  const oldData = { ...HER_PROGRESS, ...TEST_COPY, ...IDIOM };
  await seed(page, OLD, oldData);
  await seed(page, NEW, {});

  await page.goto(movePage(OLD, NEW));
  await expect(page.locator("#home-summary")).toContainText("一起编故事：2 个故事");
  await expect(page.locator("#home-summary")).toContainText("火眼金睛：1 项记录");
  await expect(page.locator("#home-summary li")).toHaveCount(4);
  await page.locator("#btn-send").click();

  // On the new site: checked, shown, nothing written yet.
  await expect(page.locator("#view-receive")).toBeVisible();
  expect(new URL(page.url()).origin).toBe(NEW);
  expect(new URL(page.url()).hash).toBe("");
  await expect(page.locator("#recv-summary")).toContainText("一起编故事：2 个故事");
  await expect(page.locator("#recv-counts")).toHaveText("新的 4 项 · 一样的 0 项 · 不一样的 0 项");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  await page.locator("#btn-confirm").click();
  await expect(page.locator("#view-received")).toBeVisible();
  await expect(page.locator("#done-summary")).toContainText("写进来 4 项");
  expect(await page.evaluate(() => localStorage.length)).toBe(4);
  await page.locator("#btn-back").click();

  // Back on the old site: receipt checked, move recorded, nothing deleted.
  await expect(page.locator("#view-moved")).toBeVisible();
  expect(new URL(page.url()).origin).toBe(OLD);
  expect(new URL(page.url()).hash).toBe("");
  const oldAfter = await storage(page, OLD);
  expect(withoutMeta(oldAfter)).toEqual(oldData);
  expect(JSON.parse(oldAfter["chengyu-dao-move:done"]).to).toBe(NEW);

  // The new site holds exactly her progress: no test copy, no idiom keys.
  expect(await storage(page, NEW)).toEqual(HER_PROGRESS);

  // The old site's move page now says it's done.
  await page.goto(movePage(OLD, NEW));
  await expect(page.locator("#home-done")).toBeVisible();
});

test("a value the new site already has differently is kept unless ticked", async ({ page }) => {
  await seed(page, OLD, HER_PROGRESS);
  await seed(page, NEW, { "chengyu-dao:sharp-eyes:progress:v1": '{"level":5}' });
  await page.goto(movePage(OLD, NEW));
  await page.locator("#btn-send").click();
  await expect(page.locator("#recv-counts")).toHaveText("新的 3 项 · 一样的 0 项 · 不一样的 1 项");
  await expect(page.locator("#recv-conflict-list input")).toHaveCount(1);
  await expect(page.locator("#recv-conflict-list input")).not.toBeChecked();
  await page.locator("#btn-confirm").click();
  await expect(page.locator("#done-summary")).toContainText("保留这里原来的 1 项");
  await expect(page.locator("#received-kept")).toBeVisible();
  await expect(page.locator("#received-kept-names")).toHaveText("火眼金睛");
  expect((await storage(page, NEW))["chengyu-dao:sharp-eyes:progress:v1"]).toBe('{"level":5}');

  // Keeping the new site's version on purpose still completes the move.
  await page.goto(movePage(OLD, NEW));
  await page.locator("#btn-send").click();
  await page.locator("#btn-confirm").click();
  await page.locator("#btn-back").click();
  await expect(page.locator("#view-moved")).toBeVisible();
  await expect(page.locator("#moved-kept")).toBeVisible();
  await expect(page.locator("#moved-kept-names")).toHaveText("火眼金睛");
});

test("ticking a conflict backs up the new site's value before replacing it", async ({ page }) => {
  await seed(page, OLD, HER_PROGRESS);
  await seed(page, NEW, { "chengyu-dao:sharp-eyes:progress:v1": '{"level":5}' });
  await page.goto(movePage(OLD, NEW));
  await page.locator("#btn-send").click();
  await page.locator("#recv-conflict-list input").check();
  await page.locator("#btn-confirm").click();
  await expect(page.locator("#done-summary")).toContainText("替换前备份了 1 项");
  const after = await storage(page, NEW);
  expect(after["chengyu-dao:sharp-eyes:progress:v1"]).toBe('{"level":3}');
  const backups = Object.entries(after).filter(([k]) => k.startsWith("chengyu-dao-move:backup:"));
  expect(backups).toHaveLength(1);
  expect(backups[0][0]).toMatch(/:chengyu-dao:sharp-eyes:progress:v1$/);
  expect(backups[0][1]).toBe('{"level":5}');
});

test("cancel writes nothing", async ({ page }) => {
  await seed(page, OLD, HER_PROGRESS);
  await seed(page, NEW, {});
  await page.goto(movePage(OLD, NEW));
  await page.locator("#btn-send").click();
  await page.locator("#btn-home").click();
  await expect(page.locator("#view-home")).toBeVisible();
  expect(await storage(page, NEW)).toEqual({});
});

test("a damaged link writes nothing", async ({ page }) => {
  await seed(page, NEW, {});
  const payload = await makePayload(storeOf(HER_PROGRESS), { from: OLD, testMode: false });
  payload.entries[0].value += "x"; // checksum no longer matches
  await page.goto(`${movePage(NEW, OLD)}#data=${await encodeJson(payload)}`);
  await expect(page.locator("#view-fail")).toBeVisible();
  await expect(page.locator("#fail-detail")).toContainText("checksum mismatch");
  expect(await storage(page, NEW)).toEqual({});

  await page.goto(`${movePage(NEW, OLD)}#data=zNOT-A-PAYLOAD`);
  await expect(page.locator("#view-fail")).toBeVisible();
  expect(await storage(page, NEW)).toEqual({});
});

test("a link that didn't come from the partner site writes nothing", async ({ page }) => {
  await seed(page, NEW, {});
  const payload = await makePayload(storeOf(HER_PROGRESS), { from: "https://elsewhere.example", testMode: false });
  await page.goto(`${movePage(NEW, OLD)}#data=${await encodeJson(payload)}`);
  await expect(page.locator("#fail-title")).toHaveText("这个链接不是从旧网站来的");
  expect(await storage(page, NEW)).toEqual({});
});

test("a link from an extra accepted origin is taken, and the receipt goes back to it", async ({ page }) => {
  // Plays the old 的地得 preview address: an origin that is neither site.
  const PREVIEW = "http://127.0.0.1:4199";
  await seed(page, NEW, {});
  const payload = await makePayload(storeOf(HER_PROGRESS), { from: PREVIEW, testMode: false });
  const data = await encodeJson(payload);

  await page.goto(`${movePage(NEW, OLD)}#data=${data}`);
  await expect(page.locator("#fail-title")).toHaveText("这个链接不是从旧网站来的");
  expect(await storage(page, NEW)).toEqual({});

  await page.goto(`${movePage(NEW, OLD, `&also=${encodeURIComponent(PREVIEW)}`)}#data=${data}`);
  await expect(page.locator("#view-receive")).toBeVisible();
  await page.locator("#btn-confirm").click();
  await expect(page.locator("#btn-back")).toBeVisible();
  await page.route(`${PREVIEW}/**`, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<p>preview</p>" }));
  await page.locator("#btn-back").click();
  await page.waitForURL(`${PREVIEW}/**`);
  expect(page.url()).toMatch(/^http:\/\/127\.0\.0\.1:4199\/move\.html\?.*#receipt=z/);
  expect(await storage(page, NEW)).toEqual(HER_PROGRESS);
});

test("an incomplete receipt doesn't mark the move as done", async ({ page }) => {
  await seed(page, OLD, HER_PROGRESS);
  const sent = await makePayload(storeOf(HER_PROGRESS), { from: OLD, testMode: false });
  const receipt = {
    kind: "xiaozuojia-move-receipt",
    v: 1,
    from: NEW,
    at: new Date().toISOString(),
    entries: sent.entries.slice(1).map((e) => ({ key: e.key, sha256: e.sha256 })),
    kept: [],
  };
  await page.goto(`${movePage(OLD, NEW)}#receipt=${await encodeJson(receipt)}`);
  await expect(page.locator("#view-incomplete")).toBeVisible();
  await expect(page.locator("#missing-list li")).toHaveCount(1);
  expect((await storage(page, OLD))["chengyu-dao-move:done"]).toBeUndefined();
});

test("test mode moves only the test copies and never touches real progress", async ({ page }) => {
  await seed(page, OLD, { ...HER_PROGRESS, ...TEST_COPY });
  await seed(page, NEW, { "chengyu-dao:sharp-eyes:progress:v1": '{"level":9}' });
  await page.goto(movePage(OLD, NEW, "&test"));
  await expect(page.locator("#test-badge")).toBeVisible();
  await expect(page.locator("#home-summary li")).toHaveCount(1);
  await page.locator("#btn-send").click();
  await expect(page.locator("#test-badge")).toBeVisible();
  await expect(page.locator("#recv-counts")).toHaveText("新的 1 项 · 一样的 0 项 · 不一样的 0 项");
  await page.locator("#btn-confirm").click();
  await page.locator("#btn-back").click();
  await expect(page.locator("#view-moved")).toBeVisible();
  const oldAfter = await storage(page, OLD);
  expect(oldAfter["chengyu-dao-move:test:done"]).toBeDefined();
  expect(oldAfter["chengyu-dao-move:done"]).toBeUndefined();
  expect(await storage(page, NEW)).toEqual({ "chengyu-dao:sharp-eyes:progress:v1": '{"level":9}', ...TEST_COPY });
});

test("a backup file from one site imports on the other", async ({ page }) => {
  await seed(page, OLD, { ...HER_PROGRESS, ...IDIOM });
  await seed(page, NEW, {});
  await page.goto(movePage(OLD, NEW));
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#btn-backup").click()]);
  expect(download.suggestedFilename()).toMatch(/^xiaozuojia-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();

  await page.goto(movePage(NEW, OLD));
  await page.locator(".import summary").click();
  await page.locator("#file-input").setInputFiles(file);
  await expect(page.locator("#view-receive")).toBeVisible();
  await page.locator("#btn-confirm").click();
  await expect(page.locator("#view-received")).toBeVisible();
  await expect(page.locator("#btn-back")).toBeHidden();
  await expect(page.locator("#received-file-note")).toBeVisible();
  expect(await storage(page, NEW)).toEqual(HER_PROGRESS);
});

test("a site with nothing to move can't send", async ({ page }) => {
  await seed(page, OLD, IDIOM);
  await page.goto(movePage(OLD, NEW));
  await expect(page.locator("#home-empty")).toBeVisible();
  await expect(page.locator("#btn-send")).toBeDisabled();
  await expect(page.locator("#btn-backup")).toBeDisabled();
});

/** A Storage-like object over plain data, for building payloads in Node. */
function storeOf(data: Record<string, string>) {
  const keys = Object.keys(data);
  return {
    length: keys.length,
    key: (i: number) => keys[i] ?? null,
    getItem: (k: string) => data[k] ?? null,
    setItem: () => {},
  };
}
