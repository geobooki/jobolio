import { test, expect } from "@playwright/test";
test("프로필은 지원 방향과 독립적으로 저장한다", async ({ page }) => {
  await page.goto("/");
  await page.getByText("내 프로필").click();
  await page.getByText("이름 · 연락처 · 포트폴리오").click();
  await page.getByText("세부 내용 직접 입력").first().click();
  await page.getByLabel("이름", { exact: true }).fill("김지원");
  await page.getByLabel(/학력/).fill("정보공학");
  await page.getByText("프로필 저장").click();
  await page.reload();
  await page.getByText("내 프로필").click();
  await expect(page.getByLabel(/학력/)).toHaveValue("정보공학");
});
test("기본 프로필은 직접 입력 없이 작성하고 수정한다", async ({ page }) => {
  await page.goto("/profile");
  await page.getByLabel("관련 경력 (년)").selectOption("3");
  await expect(page.getByRole("textbox")).toHaveCount(0);
  for (const name of ["학사", "SQLD", "영어", "한국어", "비자 지원 필요"])
    await page
      .locator("main form")
      .getByRole("button", { name, exact: true })
      .click();
  await page.getByText("프로필 저장").click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/profile");
  await expect(
    page.locator("main form").getByRole("button", { name: /영어$/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("관련 경력 (년)")).toHaveValue("3");
});
