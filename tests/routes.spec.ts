import { test, expect } from "@playwright/test";
import { routes } from "../src/routes";
test("기능 주소 직접 열기, 새로고침, 뒤로 가기, 새 탭", async ({
  page,
  context,
}) => {
  for (const path of routes) {
    const r = await page.goto(path);
    expect(r?.status()).toBe(200);
    await expect(page.locator("nav a[aria-current=page]")).toHaveAttribute(
      "href",
      path,
    );
  }
  await page.reload();
  await expect(page.getByLabel("이름", { exact: true })).toBeVisible();
  await page.locator('nav a[href="/jobs"]').click();
  await expect(page).toHaveURL(/\/jobs$/);
  await page.goBack();
  await expect(page.getByLabel("이름", { exact: true })).toBeVisible();
  const opened = context.waitForEvent("page");
  await page
    .locator('nav a[href="/applications"]')
    .click({ modifiers: ["Control"] });
  const tab = await opened;
  await expect(tab).toHaveURL(/\/applications$/);
  await expect(page).toHaveURL(/\/profile$/);
});
