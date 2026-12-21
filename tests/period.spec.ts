import { test, expect } from "@playwright/test";
test("모바일 월 선택 취소와 기간 삭제", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/experiences");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("경험 추가");
  await click("시작월");
  const dlg = page.getByRole("dialog");
  expect(await dlg.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await click("이번 달");
  await click("이번 달");
  await expect(dlg.getByText("총 1개월")).toBeVisible();
  await click("기간 적용");
  await click("종료월");
  await click("다음 연도");
  await page.keyboard.press("Escape");
  await expect(page.getByText("1개월", { exact: true })).toBeVisible();
  await click("시작월");
  await click("기간 삭제");
  await expect(page.getByText("월 선택", { exact: false })).toHaveCount(2);
});
