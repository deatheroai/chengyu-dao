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

test("the 美食 vs 动物 mission teaches food and animal words, remembered apart from 心情 vs 景色", async ({ page }) => {
  await page.goto("/feelings-star.html");
  await expect(page.getByRole("button", { name: "心情 vs 景色" })).toHaveAttribute("aria-pressed", "true");
  const feelings = await page.locator("#todayChips .chip").allTextContents();

  await page.getByRole("button", { name: "美食 vs 动物" }).click();
  await expect(page.getByRole("button", { name: "美食 vs 动物" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#lede")).toContainText("美食");
  const food = await page.locator("#todayChips .chip").allTextContents();
  expect(food).toHaveLength(13);
  expect(food).toContain("香喷喷");
  expect(food).toContain("毛茸茸");
  expect(food.some((t) => feelings.includes(t))).toBe(false);

  await page.getByRole("button", { name: "开始学习" }).click();
  const card = page.locator("#learnCard");
  expect(await textOf(card.locator(".term"))).toBe("香喷喷");
  await expect(card.locator(".chip")).toHaveText("美食词 · 接住它");
  await page.locator("#learnNext").click();
  await expect(card.locator(".chip")).toHaveText("动物词 · 躲开它");
  for (let i = 0; i < 11; i++) await page.locator("#learnNext").click();
  await page.locator("#learnNext").click();
  await expect(page.locator("#legend")).toContainText("美食词");
  await expect(page.locator("#legend")).toContainText("动物词");
  await expect(page.locator("#legend")).toContainText("把美食词吸过来");

  // the chosen mission is remembered, and each mission counts only its own words:
  // back on 心情 vs 景色, the first set (13) plus the next deal (11 new) are known
  await page.reload();
  await expect(page.getByRole("button", { name: "美食 vs 动物" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "心情 vs 景色" }).click();
  await expect(page.locator("#recordText")).toContainText("已认识 24 / 25 个好词");
});

test("the 人物 vs 物品 mission catches words about how people look and dodges words about things", async ({ page }) => {
  await page.goto("/feelings-star.html?mission=people");
  await expect(page.getByRole("button", { name: "人物 vs 物品" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#lede")).toContainText("人物外貌");
  const today = await page.locator("#todayChips .chip").allTextContents();
  expect(today).toHaveLength(13);
  for (const t of ["高高瘦瘦", "骨瘦如柴", "金光闪闪", "光可鉴人"]) expect(today).toContain(t);

  await page.getByRole("button", { name: "开始学习" }).click();
  const card = page.locator("#learnCard");
  expect(await textOf(card.locator(".term"))).toBe("高高瘦瘦");
  await expect(card.locator(".chip")).toHaveText("人物词 · 接住它");
  await page.locator("#learnNext").click();
  await expect(card.locator(".chip")).toHaveText("物品词 · 躲开它");
  for (let i = 0; i < 11; i++) await page.locator("#learnNext").click();
  await page.locator("#learnNext").click();
  await expect(page.locator("#legend")).toContainText("把人物词吸过来");
  await expect(page.locator("#legend")).toContainText("物品词");
});
