import { test, expect } from "@playwright/test";
test("경험 등록부터 공고 매칭, 초안 편집과 복원까지", async ({ page }) => {
  await page.goto("/");
  const click = (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .or(page.getByRole("link", { name, exact: true }))
      .click();
  await click("지원 방향 설정하기");
  await page
    .getByRole("combobox", { name: "희망 직무" })
    .selectOption("프론트엔드 개발자");
  await page.locator("[name=market]").selectOption("KR");
  await page.locator("[name=level]").selectOption("entry");
  await click("설정 저장");
  await page.getByText("경험 기록하기").click();
  await page.getByText("제목 직접 입력").click();
  await page.getByLabel("경험 제목").fill("프론트엔드");
  await page.getByText("소속 · 담당 업무 직접 입력").click();
  await page.getByLabel("회사 · 학교 · 단체명").fill("테스트랩");
  await page.getByLabel("직책 · 담당 업무").fill("웹 개발");
  await click("시작월");
  const picker = page.getByRole("dialog");
  await picker.getByLabel("연도", { exact: true }).selectOption("2024");
  await click("2024년 5월");
  await expect(picker.getByLabel("2024년 4월")).toBeDisabled();
  await picker.getByLabel("연도", { exact: true }).selectOption("2025");
  await click("2025년 6월");
  await expect(picker.getByText("총 1년 2개월")).toBeVisible();
  await click("기간 적용");
  await page.getByText("경험 설명 · 스킬 직접 수정").click();
  await page.getByLabel("경험 설명").fill("React로 앱 제작");
  await click("스킬 추출");
  await click("AI 인터뷰 시작");
  await page.getByText("답변 직접 작성").click();
  await page.getByLabel("Answer").fill("검색 개선");
  await click("답변 추가");
  await click("저장");
  await click("공고 매칭");
  await page.getByText("제목 직접 수정").click();
  await page.getByLabel("회사 · 직무").fill("Jobolio");
  await page.getByLabel("채용공고").fill("필수: React\n우대: AWS");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByText("필수 · 1/1")).toBeVisible();
  await expect(page.getByText("우대 · 0/1")).toBeVisible();
  await page.getByRole("checkbox").uncheck();
  await expect(page.getByText("필수 · 0/1")).toBeVisible();
  await page.getByRole("checkbox").check();
  await expect(page.getByText(/AWS ·/)).toBeVisible();
  await page.getByText("문항 직접 입력").click();
  await page.getByLabel(/자기소개서 문항/).fill("주요 성과는 무엇인가요?");
  await click("지원서 초안 만들기");
  await expect(page.getByLabel("Draft")).toHaveValue(/검색 개선/);
  await expect(page.getByLabel("Draft")).toHaveValue(
    /테스트랩 · 웹 개발 · 2024-05 – 2025-06/,
  );
  await page.getByLabel("Draft").fill("최종본");
  await page.getByLabel("분량 제한").fill("6");
  await page.getByLabel("계산 기준").selectOption("bytes");
  await expect(page.getByText("3B 초과")).toBeVisible();
  await click("지원서 저장");
  await page.reload();
  await click("지원서 관리");
  await expect(page.getByText("주요 성과는 무엇인가요?")).toBeVisible();
  await page.getByText("Jobolio", { exact: false }).last().click();
  await expect(page.getByLabel("Draft")).toHaveValue("최종본");
  await page.getByLabel("Draft").fill("수정본");
  await click("지원서 저장");
  await page.locator("main .row").first().click();
  await page.getByText("버전 기록 (2)").click();
  await page.locator("summary").filter({ hasText: /^v1/ }).click();
  await click("버전 불러오기 v1");
  await expect(page.getByLabel("Draft")).toHaveValue("최종본");
  await click("지원서 저장");
  await page.reload();
  await click("지원서 관리");
  await expect(page.getByText("주요 성과는 무엇인가요?")).toBeVisible();
  await page.locator("main .row").first().click();
  await expect(page.getByText("버전 기록 (3)")).toBeVisible();
});
test("모바일 언어 변경", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "한국어", exact: true }).click();
  await expect(page.getByText("Quick start")).toBeVisible();
  await page.reload();
  await expect(page.locator("header button")).toHaveText("English");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("header button")).toHaveText("한국어");
  await expect(page.getByText("빠른 시작")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
test("추가 버튼 없이 인터뷰 답변 저장", async ({ page }) => {
  await page.goto("/");
  await page.locator("nav").getByText("AI 인터뷰").click();
  await page.getByText("새 인터뷰 시작").click();
  await page.getByText("제목 직접 입력").click();
  await page.getByLabel("경험 제목").fill("업무 자동화");
  await page.getByText("답변 직접 작성").click();
  await page.getByLabel("Answer").fill("수기 입력 개선");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("업무 자동화").click();
  await expect(page.getByLabel("어떤 문제")).toHaveValue("수기 입력 개선");
});
test("연습 모드는 외부 AI 호출 차단", async ({ request }) => {
  expect((await request.post("/api/ai", { data: {} })).status()).toBe(503);
});
test("직무 선택과 언어 전환 및 이전 입력 보존", async ({ page }) => {
  await page.goto("/");
  await page.getByText("지원 방향 설정하기").click();
  const role = page.locator("select[name=role]");
  await expect(role).toHaveValue("");
  await page.getByText("설정 저장").click();
  await expect(role).toBeVisible();
  await role.selectOption("데이터 분석가");
  await page.locator("[name=level]").selectOption("experienced");
  await page.getByText("설정 저장").click();
  await page.reload();
  await page.getByRole("button", { name: "한국어", exact: true }).click();
  await page.getByText("Data Analyst").click();
  await expect(role).toHaveValue("데이터 분석가");
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("jobolio.v1")!);
    d.role = "기존 직무";
    localStorage.setItem("jobolio.v1", JSON.stringify(d));
  });
  await page.reload();
  await expect(page).toHaveURL(/settings$/);
  await expect(role).toHaveValue("기존 직무");
});
test("진행 중인 경험 저장 및 수정", async ({ page }) => {
  await page.goto("/");
  await page.getByText("경험 기록하기").click();
  await page.getByText("제목 직접 입력").click();
  await page.getByLabel("경험 제목").fill("프로젝트 A");
  const choose = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await choose("시작월");
  await page.getByLabel("연도", { exact: true }).selectOption("2025");
  await choose("2025년 1월");
  await page.getByLabel("현재 진행 중").check();
  await choose("기간 적용");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.reload();
  await page.getByText("2025-01 – 현재").click();
  await choose("종료월");
  await expect(page.getByLabel("현재 진행 중")).toBeChecked();
  await page.getByLabel("현재 진행 중").uncheck();
  await choose("2025년 1월");
  await choose("기간 적용");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await expect(page.getByText("2025-01 – 2025-01")).toBeVisible();
});
