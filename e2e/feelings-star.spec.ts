import { test, expect, type Locator } from "@playwright/test";

/** Visible text of an element, without pinyin <rt> annotations. */
async function textOf(el: Locator): Promise<string> {
  return el.evaluate((node) => {
    const copy = node.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("rt").forEach((x) => x.remove());
    return copy.textContent ?? "";
  });
}

test("learn today's words with pinyin and English, then launch the battle", async ({ page }) => {
  await page.goto("/feelings-star.html");
  await expect(page.locator("#todayChips .chip")).toHaveCount(13);

  await page.getByRole("button", { name: "开始学习" }).click();
  const card = page.locator("#learnCard");
  expect(await textOf(card.locator(".term"))).toBe("乐陶陶");
  await expect(card.locator(".goodline rt").first()).toHaveText("fàng");

  // English stays hidden until asked for
  await expect(card.locator(".enbox")).toBeHidden();
  await page.getByRole("button", { name: "看英文 English" }).click();
  await expect(card.locator(".enbox")).toContainText("Very happy");
  await page.getByRole("button", { name: /收起英文/ }).click();
  await expect(card.locator(".enbox")).toBeHidden();

  for (let i = 0; i < 12; i++) await page.locator("#learnNext").click();
  await expect(page.locator("#learnNext")).toHaveText("进入战场！");
  await page.locator("#learnNext").click();

  await expect(page.locator("#battle")).toBeVisible();
  await expect(page.locator("#legend > div")).toHaveCount(11);
  await page.getByRole("button", { name: "发射！" }).click();
  await expect(page.locator("#countdown")).toBeHidden({ timeout: 5000 });
  await expect(page.locator("#hudLives svg")).toHaveCount(3);
});

test("remembers words, plays and the best score after a reload, and can forget them", async ({ page }) => {
  await page.clock.install(); // so a 60 s game can be fast-forwarded
  await page.goto("/feelings-star.html");
  const first = await page.locator("#todayChips .chip").allTextContents();
  await expect(page.locator("#record")).toBeHidden(); // nothing to show on a first visit

  await page.getByRole("button", { name: "直接出发" }).click();
  await page.getByRole("button", { name: "发射！" }).click();
  await page.clock.runFor(65_000); // countdown + the whole game
  await expect(page.locator("#results")).toBeVisible();
  await expect(page.locator("#resStat")).toContainText("最高分");

  await page.reload();
  const second = await page.locator("#todayChips .chip").allTextContents();
  expect(second).toHaveLength(13);
  // a return visit deals new words: all 7 feeling words and the 4 unseen scenery words are new
  expect(second.filter((t) => !first.includes(t)), "a return visit deals new words").toHaveLength(11);
  await expect(page.locator("#recordText")).toContainText("已认识 24 / 25 个好词 · 玩了 1 次");

  await page.getByRole("button", { name: "清除记录" }).click();
  await page.getByRole("button", { name: "清除", exact: true }).click();
  await expect(page.locator("#record")).toBeHidden();
  expect(await page.locator("#todayChips .chip").allTextContents()).toEqual(first);
});
