import { test, expect, type Locator } from "@playwright/test";

/** Visible text of an element, without pinyin <rt> annotations. */
async function textOf(el: Locator): Promise<string> {
  return el.evaluate((node) => {
    const copy = node.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("rt").forEach((x) => x.remove());
    return copy.textContent ?? "";
  });
}

test("learn ten words with pinyin and English, then launch the battle", async ({ page }) => {
  await page.goto("/feelings-star.html");
  await expect(page.locator("#todayChips .chip")).toHaveCount(10);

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

  for (let i = 0; i < 9; i++) await page.locator("#learnNext").click();
  await expect(page.locator("#learnNext")).toHaveText("进入战场！");
  await page.locator("#learnNext").click();

  await expect(page.locator("#battle")).toBeVisible();
  await expect(page.locator("#legend > div")).toHaveCount(11);
  await page.getByRole("button", { name: "发射！" }).click();
  await expect(page.locator("#countdown")).toBeHidden({ timeout: 5000 });
  await expect(page.locator("#hudLives svg")).toHaveCount(3);
});
