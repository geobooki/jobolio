import { test, expect } from "@playwright/test";
for (const width of [320, 375, 768]) {
  test(`모바일 메뉴 7개 한영 전환 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/jobs");
    for (const language of ["한국어", "English"]) {
      await expect(page.locator("header button")).toHaveText(language);
      const links = page.locator("nav a");
      await expect(links).toHaveCount(7);
      for (const link of await links.all())
        await expect(link).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.locator("header button").click();
    }
  });
}
