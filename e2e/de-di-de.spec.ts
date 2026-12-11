import { test, expect, type Locator, type Page } from "@playwright/test";
import { NOTES, PHRASES, STARTER, type De } from "../src/de-di-de/content";
import { parse, wrongGaps } from "../src/de-di-de/parse";

const PROGRESS_KEY = "chengyu-dao:de-di-de:progress:v1:test";

/** Visible text of an element, without pinyin <rt> annotations. */
async function textOf(el: Locator): Promise<string> {
  return el.evaluate((node) => {
    const copy = node.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("rt, button.speak-btn").forEach((x) => x.remove());
    return copy.textContent ?? "";
  });
}

/** The answer for the phrase on screen, found by its text (the gap shows as a blank). */
async function answerOnScreen(page: Page): Promise<De> {
  const shown = await textOf(page.locator("#phrase-text"));
  for (const ph of PHRASES) {
    const p = parse(ph.text);
    const text = p.cells.map((c) => (c.gap === undefined ? c.char : "　")).join("");
    if (text === shown) return p.gaps[0].answer;
  }
  throw new Error(`no phrase matches ${shown}`);
}

/** Answers the ⚡ round right to the end. */
async function finishBasket(page: Page): Promise<void> {
  while (await page.locator("#view-basket").isVisible()) {
    const d = await answerOnScreen(page);
    const btn = page.locator(`#baskets .basket-${d}`);
    await expect(btn).toBeEnabled();
    await btn.click();
    // The answer shows for a moment, then the next phrase (or the next stage) comes.
    await expect
      .poll(async () => !(await page.locator("#view-basket").isVisible()) || (await page.locator("#baskets .basket-的").isEnabled()))
      .toBe(true);
  }
}

async function seed(page: Page, progress: object): Promise<void> {
  await page.goto("/de-di-de.html?test");
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [PROGRESS_KEY, JSON.stringify(progress)] as const);
}

test("团团 asks for help; the starter is 4 untimed phrases, a wrong basket comes back, then a diary and the report card", async ({ page }) => {
  await page.goto("/de-di-de.html?test");
  await expect(page.locator("#home-line")).toContainText("帮我");
  await page.locator("#btn-start").click();
  await expect(page.locator("#basket-count")).toHaveText("1 / 4");
  await expect(page.locator("#basket-clock")).toHaveText("");
  // The first starter phrase is 团团__竹子; the gap reads "de" whatever goes in it.
  expect(STARTER[0]).toBe("团团{的:竹子}");
  await expect(page.locator("#phrase-text .gap rt")).toHaveText("de");
  await page.locator("#baskets .basket-地").click();
  await expect(page.locator("#basket-line")).toContainText("「竹子」是东西");
  await expect(page.locator("#phrase-text .plain.lit")).toHaveCount(2);
  await page.locator("#btn-basket-go").click();
  await expect(page.locator("#basket-count")).toHaveText("1 / 4");
  await finishBasket(page);

  // 📝 a diary note: fill every gap in order.
  await expect(page.locator("#view-note")).toBeVisible();
  const diary = NOTES.find((n) => n.level === 3 && n.kind === "diary")!;
  await expect(page.locator("#note-title")).toHaveText(diary.title);
  await page.locator("#note-baskets .basket-得").click();
  await expect(page.locator("#note-line")).toContainText("「竹子」是东西");
  for (const g of parse(diary.text).gaps) await page.locator(`#note-baskets .basket-${g.answer}`).click();
  await expect(page.locator("#stamp")).toHaveText("优");
  await page.locator("#btn-end-next").click();

  // 🏅 the report card, split by kind.
  await expect(page.locator("#report-rows")).toContainText("的");
  await expect(page.locator("#report-rows")).toContainText("一次就对 1 / 2");
  await expect(page.locator("#report-line")).toContainText("「的」还有点难");
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), PROGRESS_KEY);
  expect(saved.rounds).toBe(1);
  expect(saved.sessions).toBe(1);
  expect(saved.again).toEqual([STARTER[0]]);
  expect(saved.stamps[diary.id]).toBe("优");
});

test("a later round is 8 phrases against the clock, and keeps a 🏆 fastest time", async ({ page }) => {
  await seed(page, { rounds: 5, sessions: 1 });
  await page.goto("/de-di-de.html?test");
  await page.locator("#btn-start").click();
  await expect(page.locator("#basket-count")).toHaveText("1 / 8");
  await expect(page.locator("#basket-clock")).toContainText("秒");
  await finishBasket(page);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), PROGRESS_KEY);
  expect(saved.fastest["3"]).toBeGreaterThan(0);
  expect(saved.good["3"]).toBe(1);
});

test("🔍 hints light up the deciding word, then the rule card brings the pictures back at P4", async ({ page }) => {
  await seed(page, { rounds: 5 });
  await page.goto("/de-di-de.html?test&level=4");
  await page.locator("#btn-start").click();
  await expect(page.locator("#baskets .basket-pic").first()).toBeHidden();
  await page.locator("#btn-basket-hint").click();
  await expect(page.locator("#basket-line")).toContainText("看看空格");
  await expect(page.locator("#phrase-text .lit").first()).toBeVisible();
  await page.locator("#btn-basket-hint").click();
  await page.locator("#btn-basket-hint").click();
  await expect(page.locator("#basket-line")).toContainText(/📦|🏃|📏/);
  await expect(page.locator("#baskets .basket-pic").first()).toBeVisible();
});

test("团团's 作文: find a wrong “de” and fix it; a right one costs red ink; 改好了 circles the rest", async ({ page }) => {
  const essay = NOTES.find((n) => n.id === "p3-essay-market")!;
  const p = parse(essay.text);
  const wrong = wrongGaps(p);
  const right = p.gaps.map((_, i) => i).filter((i) => !wrong.includes(i));
  await page.goto(`/de-di-de.html?test&note=${essay.id}`);
  const gaps = page.locator("#note-text .gap");
  await gaps.nth(wrong[0]).click();
  await expect(page.locator("#note-line")).toContainText("被你找到了");
  await page.locator(`#note-baskets .basket-${p.gaps[wrong[0]].answer}`).click();
  await expect(gaps.nth(wrong[0])).toHaveClass(/gap-fixed/);
  await gaps.nth(right[0]).click();
  await expect(page.locator("#note-line")).toContainText("这个是对的");
  await expect(page.locator("#ink .drop.empty")).toHaveCount(1);
  await page.locator("#btn-finish").click();
  await expect(page.locator("#stamp")).toHaveText("加油");
  await expect(page.locator("#note-text .gap-missed")).toHaveCount(wrong.length - 1);
});

test("团团's 作文 opens on the home screen after 3 sessions", async ({ page }) => {
  await seed(page, { rounds: 4, sessions: 2 });
  await page.goto("/de-di-de.html?test");
  await expect(page.locator("#btn-home-essay")).toBeDisabled();
  await seed(page, { rounds: 4, sessions: 3 });
  await page.goto("/de-di-de.html?test");
  await page.locator("#btn-home-essay").click();
  await expect(page.locator("#btn-finish")).toBeVisible();
  await expect(page.locator("#note-text .gap-essay").first()).toBeVisible();
});
