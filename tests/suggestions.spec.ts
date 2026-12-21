import { test, expect } from "@playwright/test";
test("직접 입력 없이 추천 선택으로 경험 저장", async ({ page }) => {
  await page.goto("/interviews");
  await page.getByText("새 인터뷰 시작").click();
  await page.getByRole("button", { name: "팀 프로젝트" }).click();
  await page.getByRole("button", { name: "Excel" }).click();
  await page.getByText("일정 관리", { exact: true }).click();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await page.getByText("수작업이 반복됐어요.").click();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await expect(page.locator("main .row")).toContainText("Excel");
  await expect(page.locator("main .row")).toContainText("일정 관리");
  await page.locator("main .row").click();
  await expect(page.getByLabel("어떤 문제")).toHaveValue(
    "수작업이 반복됐어요.",
  );
});
