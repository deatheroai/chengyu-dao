import { test, expect, type Page } from "@playwright/test";
import { acceptedOrders, chunkSentences, PANELS_PER_LEVEL } from "../src/story-order/stories";

/** Items' data values, top to bottom / left to right. */
async function values(page: Page, sel: string, key: string): Promise<number[]> {
  return page.locator(sel).evaluateAll(
    (els, k) => els.map((el) => Number((el as HTMLElement).dataset[k])),
    key,
  );
}

/** Puts items in the given order by tapping pairs to swap them. */
async function tapInto(page: Page, sel: string, key: string, want: number[]): Promise<void> {
  for (let slot = 0; slot < want.length; slot++) {
    const now = await values(page, sel, key);
    const at = now.indexOf(want[slot]);
    if (at === slot) continue;
    await page.locator(sel).nth(slot).click();
    await page.locator(sel).nth(at).click();
  }
  expect(await values(page, sel, key)).toEqual(want);
}

const PANELS = "#strip .panel";
const order = (page: Page) => values(page, PANELS, "panel");
const tapStrip = (page: Page, want: number[]) => tapInto(page, PANELS, "panel", want);

/** Drags the panel in slot `from` onto slot `to` with the mouse. */
async function drag(page: Page, from: number, to: number): Promise<void> {
  const a = await page.locator(PANELS).nth(from).boundingBox();
  const b = await page.locator(PANELS).nth(to).boundingBox();
  if (!a || !b) throw new Error("panel not on screen");
  const x = a.x + 20;
  await page.mouse.move(x, a.y + a.height / 2);
  await page.mouse.down();
  const endY = b.y + b.height / 2 + (to > from ? 10 : -10);
  await page.mouse.move(x, (a.y + endY) / 2, { steps: 5 });
  await page.mouse.move(x, endY, { steps: 5 });
  await page.mouse.up();
}

/** Solves the warm-up sentence on screen. */
async function solveWarmup(page: Page): Promise<void> {
  const id = await page.locator("#chunks").getAttribute("data-sentence");
  const s = chunkSentences.find((c) => c.id === id)!;
  await tapInto(page, "#chunks .chunk", "chunk", acceptedOrders(s)[0]);
  await page.locator("#btn-chunk-check").click();
  await expect(page.locator("#warm-line")).toContainText("对了");
}

test("a round: pick 小五, two warm-up sentences, then a 6-panel story", async ({ page }) => {
  await page.goto("/story-order.html");
  await expect(page.locator("#home-line")).toContainText("连环画");
  await expect(page.locator('.level-btn[aria-checked="true"]')).toHaveText("小四");
  await page.locator('.level-btn[data-level="3"]').click();
  await expect(page.locator("#start-sub")).toContainText("6 格");
  await page.locator("#btn-start").click();

  await expect(page.locator("#view-warmup")).toBeVisible();
  await expect(page.locator("#chunk-count")).toHaveText("1 / 2");
  const id = await page.locator("#chunks").getAttribute("data-sentence");
  expect(chunkSentences.find((c) => c.id === id)!.level).toBe(3);
  await solveWarmup(page);
  await page.locator("#btn-chunk-next").click();
  await expect(page.locator("#chunk-count")).toHaveText("2 / 2");
  await solveWarmup(page);
  await expect(page.locator("#btn-chunk-next")).toHaveText("去排连环画 →");
  await page.locator("#btn-chunk-next").click();

  await expect(page.locator("#view-play")).toBeVisible();
  await expect(page.locator(PANELS)).toHaveCount(PANELS_PER_LEVEL[3]);
  await expect(page.locator("#stages li.now")).toHaveText("故事");

  // The level is remembered.
  await page.goto("/story-order.html");
  await expect(page.locator('.level-btn[aria-checked="true"]')).toHaveText("小五");
});

test("a wrong warm-up gets ✓/✗ between chunks and the time-first tip", async ({ page }) => {
  await page.goto("/story-order.html");
  await page.locator('.level-btn[data-level="1"]').click();
  await page.locator("#btn-start").click();
  // The first warm-up at P3 is a 时间–人物–地点–事情 sentence.
  const id = await page.locator("#chunks").getAttribute("data-sentence");
  const s = chunkSentences.find((c) => c.id === id)!;
  expect(s.roles).toBeTruthy();
  const right = acceptedOrders(s)[0];
  // Swap the last two: the 事情 before the place.
  const n = right.length;
  await tapInto(page, "#chunks .chunk", "chunk", [...right.slice(0, n - 2), right[n - 1], right[n - 2]]);
  await page.locator("#btn-chunk-check").click();
  await expect(page.locator("#chunks .chunk-mark.wrong")).not.toHaveCount(0);
  await expect(page.locator("#warm-line")).toContainText("先说什么时候");
  await expect(page.locator("#btn-chunk-next")).toBeHidden();
});

test("a natural who-first answer is right, and 团团 shows the time-first one too", async ({ page }) => {
  await page.goto("/story-order.html");
  await page.locator('.level-btn[data-level="1"]').click();
  // Start rounds until the time-first warm-up is one that accepts who-first.
  for (let tries = 0; tries < 30; tries++) {
    await page.locator("#btn-start").click();
    const id = await page.locator("#chunks").getAttribute("data-sentence");
    const s = chunkSentences.find((c) => c.id === id)!;
    const whoFirst = acceptedOrders(s).find((o) => s.roles?.[o[0]] === "who");
    if (whoFirst) {
      await tapInto(page, "#chunks .chunk", "chunk", whoFirst);
      await page.locator("#btn-chunk-check").click();
      await expect(page.locator("#warm-line")).toContainText("对了");
      await expect(page.locator("#warm-line")).toContainText("也可以把时间放在最前面");
      return;
    }
    await page.locator("#btn-home").click();
  }
  throw new Error("never got a who-first warm-up");
});

test("再来一轮 doesn't repeat what she got right; the home screen counts it", async ({ page }) => {
  await page.goto("/story-order.html?test");
  await page.evaluate(() => localStorage.clear());
  await page.locator('.level-btn[data-level="2"]').click();
  await expect(page.locator("#level-progress")).toContainText("故事 0 / 4 · 句子 0 / 6");
  const seenWarmups = new Set<string>();
  const seenStories = new Set<string>();
  for (let round = 0; round < 3; round++) {
    if (round === 0) await page.locator("#btn-start").click();
    else await page.locator("#btn-next").click();
    for (let w = 0; w < 2; w++) {
      const id = (await page.locator("#chunks").getAttribute("data-sentence"))!;
      expect(seenWarmups.has(id)).toBe(false);
      seenWarmups.add(id);
      await solveWarmup(page);
      await page.locator("#btn-chunk-next").click();
    }
    const title = await page.locator("#story-title").textContent();
    expect(seenStories.has(title!)).toBe(false);
    seenStories.add(title!);
    const n = await page.locator(PANELS).count();
    await tapStrip(page, [...Array(n).keys()]);
    await page.locator("#btn-check").click();
    await expect(page.locator("#stamp")).toHaveText("优");
    await expect(page.locator("#round-stars")).toHaveText("⭐⭐⭐⭐⭐");
    await expect(page.locator("#round-compare")).toContainText(round === 0 ? "第一轮" : "满分");
  }
  await page.locator("#btn-end-home").click();
  await expect(page.locator("#level-progress")).toContainText("故事 3 / 4 · 句子 6 / 6");

  await page.locator("#btn-records").click();
  await expect(page.locator("#record-levels li").nth(1)).toContainText("玩了 3 轮 · 最多 5 ⭐ · 得“优” 3 次");
  await expect(page.locator("#record-list li")).toHaveCount(3);
  await expect(page.locator("#record-empty")).toBeHidden();
});

test("stars: a warm-up needing two tries and a 良 story make 3 ⭐, and beat nothing yet", async ({ page }) => {
  await page.goto("/story-order.html?test");
  await page.evaluate(() => localStorage.clear());
  await page.locator("#btn-records").click();
  await expect(page.locator("#record-empty")).toBeVisible();
  await page.locator("#btn-home").click();
  await page.locator('.level-btn[data-level="1"]').click();
  await page.locator("#btn-start").click();
  // First warm-up: one wrong 检查, then right.
  const id = await page.locator("#chunks").getAttribute("data-sentence");
  const s = chunkSentences.find((c) => c.id === id)!;
  const right = acceptedOrders(s)[0];
  const n = right.length;
  await tapInto(page, "#chunks .chunk", "chunk", [...right.slice(0, n - 2), right[n - 1], right[n - 2]]);
  await page.locator("#btn-chunk-check").click();
  await solveWarmup(page);
  await page.locator("#btn-chunk-next").click();
  await solveWarmup(page);
  await page.locator("#btn-chunk-next").click();
  // Story: wrong once, then right → 良.
  await tapStrip(page, [1, 0, 2, 3]);
  await page.locator("#btn-check").click();
  await tapStrip(page, [0, 1, 2, 3]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#stamp")).toHaveText("良");
  await expect(page.locator("#round-stars")).toHaveText("⭐⭐⭐☆☆");
  await expect(page.locator("#round-detail")).toHaveText("热身一次就对 1 / 2 句 · 故事“良”");
});

test("a story opened on its own shows no round stars", async ({ page }) => {
  await page.goto("/story-order.html?story=pasar-shopping");
  await tapStrip(page, [0, 1, 2, 3]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#stamp")).toHaveText("优");
  await expect(page.locator("#round-score")).toBeHidden();
});

test("a dialogue shows who says each line; 团团 quotes them in a wrong pair", async ({ page }) => {
  await page.goto("/story-order.html?story=late-for-school");
  await expect(page.locator("#strip .panel-speaker")).toHaveCount(5);
  await tapStrip(page, [0, 2, 1, 3, 4]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#tuan-line")).toContainText("老师：那你为什么不早一点出门呢？");
  await expect(page.locator("#tuan-line")).toContainText("同一个人连着说了两句");
});

test("a story starts with every panel jumbled", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await expect(page.locator(PANELS)).toHaveCount(4);
  const o = await order(page);
  expect([...o].sort()).toEqual([0, 1, 2, 3]);
  expect(o).not.toEqual([0, 1, 2, 3]);
});

test("dragging a panel moves it and shifts the others", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await tapStrip(page, [3, 0, 1, 2]);
  await drag(page, 0, 3);
  expect(await order(page)).toEqual([0, 1, 2, 3]);
  await drag(page, 2, 0);
  expect(await order(page)).toEqual([2, 0, 1, 3]);
});

test("a wrong strip gets ✓/✗ per pair and 团团's line; fixing it earns 良", async ({ page }) => {
  await page.goto("/story-order.html?story=hurt-kitten");
  await expect(page.locator("#story-title")).toHaveText("受伤的小猫");
  await tapStrip(page, [0, 1, 3, 2]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#strip .gap-mark.right")).toHaveCount(1);
  await expect(page.locator("#strip .gap-mark.wrong")).toHaveCount(2);
  await expect(page.locator("#tuan-line")).toContainText("兽医");
  await expect(page.locator("#end")).toBeHidden();

  await tapStrip(page, [0, 1, 2, 3]);
  await expect(page.locator("#strip .gap-mark")).toHaveCount(0);
  await page.locator("#btn-check").click();
  await expect(page.locator("#strip .gap-mark.right")).toHaveCount(3);
  await expect(page.locator("#stamp")).toHaveText("良");
  await expect(page.locator("#play-actions")).toBeHidden();
});

test("right on the first 检查 earns 优; 再来一轮 starts with a warm-up", async ({ page }) => {
  await page.goto("/story-order.html?story=pasar-shopping");
  await tapStrip(page, [0, 1, 2, 3]);
  await page.locator("#btn-check").click();
  await expect(page.locator("#stamp")).toHaveText("优");
  await page.locator("#btn-next").click();
  await expect(page.locator("#view-warmup")).toBeVisible();
});
