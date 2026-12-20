import { test, expect } from "@playwright/test";
test("경험 등록부터 공고 매칭, 초안 편집과 복원까지", async ({ page }) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("지원 방향 설정하기");
  await page.locator("[name=market]").selectOption("KR");
  await click("설정 저장");
  await page.getByText("경험 기록하기").click();
  await page.getByLabel("경험 제목").fill("프론트엔드");
  await page.getByLabel("경험 설명").fill("React로 앱 제작");
  await click("스킬 추출");
  await click("AI 인터뷰 시작");
  await page.getByLabel("Answer").fill("검색 개선");
  await click("답변 추가");
  await click("저장");
  await click("공고 매칭");
  await page.getByLabel("회사 · 직무").fill("Jobolio");
  await page.getByLabel("채용공고").fill("React, AWS");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByText(/AWS ·/)).toBeVisible();
  await click("지원서 초안 만들기");
  await expect(page.getByLabel("Draft")).toHaveValue(/검색 개선/);
  await page.getByLabel("Draft").fill("최종본");
  await click("지원서 저장");
  await page.reload();
  await click("지원서 관리");
  await page.getByText("Jobolio", { exact: false }).last().click();
  await expect(page.getByLabel("Draft")).toHaveValue("최종본");
});
test("모바일 언어 변경", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.getByText("Quick start")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
