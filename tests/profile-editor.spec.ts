import { test, expect } from "@playwright/test";
test("프로필은 지원 방향과 독립적으로 저장한다", async ({ page }) => {
  await page.goto("/");
  await page.getByText("내 프로필").click();
  await page.getByLabel("이름", { exact: true }).fill("김지원");
  await page.getByLabel(/학력/).fill("정보공학");
  await page.getByText("프로필 저장").click();
  await page.reload();
  await page.getByText("내 프로필").click();
  await expect(page.getByLabel(/학력/)).toHaveValue("정보공학");
});
