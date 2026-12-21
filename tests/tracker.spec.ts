import { expect, test } from "@playwright/test";
import { empty } from "../src/model";
test("마감일순 정렬과 지원 메모 및 필터", async ({ page }) => {
  const docs = ["B", "A"].map((title, i) => ({
    id: title,
    title,
    text: "test",
    stage: i,
    market: "KR",
    kind: "Resume",
    sources: [],
    job: "x",
    deadline: i ? "2027-01-01" : "2027-02-01",
  }));
  await page.addInitScript(
    (d) => {
      if (!localStorage.getItem("jobolio.v1"))
        localStorage.setItem("jobolio.v1", JSON.stringify(d));
    },
    { ...empty, docs },
  );
  await page.goto("/");
  await page.locator("nav").getByText("지원서 관리").click();
  await page.getByLabel("정렬").selectOption("date");
  const rows = page.locator("main .row");
  await expect(rows.first()).toContainText("2027-01-01");
  await page.getByLabel("상태 필터").selectOption("0");
  await expect(rows).toHaveCount(1);
  await rows.click();
  await page.getByText("일정 및 메모", { exact: false }).click();
  await page.getByLabel("지원 메모").fill("면접 준비");
  await page.getByLabel("지원 마감일").fill("2027-03-01");
  await page.getByText("지원서 저장").click();
  await page.reload();
  await page.locator("nav").getByText("지원서 관리").click();
  await page.getByLabel("지원서 검색").fill("B");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("2027-03-01");
  await rows.click();
  await page.getByText("일정 및 메모", { exact: false }).click();
  await expect(page.getByLabel("지원 메모")).toHaveValue("면접 준비");
});
test("새로고침 후 임시 저장본 복구와 정식 저장 후 정리", async ({ page }) => {
  await page.goto("/");
  await page.getByText("예시 불러오기").click();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.locator("nav").getByText("공고 매칭").click();
  await page.getByText("제목 직접 수정").click();
  await page.getByLabel("회사 · 직무").fill("예시 회사");
  await page.getByLabel("채용공고").fill("React");
  await page.getByText("지원서 초안 만들기").click();
  await page.getByLabel("Draft").fill("편집 중인 본문");
  await page.reload();
  await page.locator("nav").getByText("지원서 관리").click();
  await page.getByText("이어서 작성 · 예시 회사").click();
  await expect(page.getByLabel("Draft")).toHaveValue("편집 중인 본문");
  await page.getByText("지원서 저장").click();
  await expect(page.locator("main .row")).toHaveCount(1);
  await page.reload();
  await page.locator("nav").getByText("공고 매칭").click();
  await page.getByText("이전 공고").click();
  await page.getByRole("button", { name: /예시 회사/ }).click();
  await expect(page.getByLabel("채용공고")).toHaveValue("React");
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage).filter((k) =>
        k.startsWith("jobolio.pending."),
      ),
    ),
  ).toEqual([]);
});
