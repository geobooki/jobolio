import { test, expect } from "@playwright/test";
test("국내 공고 링크 및 붙여넣기 대체 경로", async ({ page }) => {
  await page.goto("/jobs");
  const link = page.getByLabel(/국내 공고 링크/);
  await page.getByText("링크로 가져오기").click();
  await link.fill("https://example.com/");
  await page.getByText("공고 불러오기").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByText("공고 붙여넣기", { exact: true }).click();
  await page.getByLabel("채용공고 붙여넣기").fill("회사명: 예시\n직무: 디자인");
  await expect(page.getByLabel("회사 · 직무")).toHaveValue("예시 · 디자인");
  await page.getByLabel("채용공고 붙여넣기").clear();
  await page.route("**/api/job", (r) =>
    r.fulfill({
      json: {
        title: "예시 · 개발",
        partial: true,
        job: "필수: React\n지원 동기는 무엇인가요?",
        url: "https://www.wanted.co.kr/wd/123",
      },
    }),
  );
  await page.getByText("링크로 가져오기").click();
  await link.fill("https://www.wanted.co.kr/wd/123");
  await page.getByText("공고 불러오기").click();
  await expect(page.getByLabel("회사 · 직무")).toHaveValue("예시 · 개발");
  await expect(page.getByText(/요약만 불러왔어요/)).toBeVisible();
  await page.getByRole("button", { name: "지원 동기는 무엇인가요?" }).click();
  await expect(page.getByLabel(/자기소개서 문항/)).toHaveValue(
    "지원 동기는 무엇인가요?",
  );
});
