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
