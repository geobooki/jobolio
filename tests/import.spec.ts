import { test, expect } from "@playwright/test";
import { zipSync, strToU8 } from "fflate";
for (const ext of ["pdf", "docx", "txt"]) {
  test("이력서 검토 " + ext, async ({ page, context }) => {
    const text = "React portfolio";
    let buffer: Buffer;
    if (ext === "pdf") {
      const fixture = await context.newPage();
      await fixture.setContent("<p>" + text + "</p>");
      buffer = await fixture.pdf();
      await fixture.close();
    } else if (ext === "docx")
      buffer = Buffer.from(
        zipSync({
          "word/document.xml": strToU8(
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>' +
              text +
              "</w:t></w:r></w:p></w:body></w:document>",
          ),
        }),
      );
    else buffer = Buffer.from(text + "\n첫 경험\n\nSQL\n두 번째 경험");
    await page.goto("/");
    await page.locator("nav").getByText("경험 보관함").click();
    await page.getByText("이력서 가져오기").click();
    await page.getByLabel("이력서 파일").setInputFiles({
      name: "test." + ext,
      mimeType: "application/octet-stream",
      buffer,
    });
    await expect(page.getByLabel(/내용 검토/)).toHaveValue(/React portfolio/);
    await page.getByText("검토 후 추가").first().click();
    await expect(page.getByLabel(/스킬 \(/)).toHaveValue("React");
    expect(
      await page.evaluate(() => localStorage.getItem("jobolio.v1")),
    ).toBeNull();
    await page.getByRole("button", { name: "저장", exact: true }).click();
    await expect(page.locator("section > button.row")).toContainText(text);
  });
}
test("기존 지원서와 업로드 파일에서 중복 경험을 확인 후 한 번만 저장", async ({
  page,
}) => {
  const text = "React로 검색 기능을 개발했습니다.";
  await page.addInitScript(
    (body) =>
      localStorage.setItem(
        "jobolio.v1",
        JSON.stringify({
          role: "",
          market: "KR",
          language: "ko",
          interview: "ko",
          items: [],
          docs: [
            {
              id: "d",
              title: "회사 A",
              job: "공고",
              text: body,
              market: "KR",
              kind: "자기소개서",
              sources: [],
              stage: 1,
            },
          ],
        }),
      ),
    text,
  );
  await page.goto("/experiences");
  await page.getByText("이전 지원서에서 경험 찾기").click();
  await page.getByLabel(/지원서 여러 개 선택/).setInputFiles(
    ["B", "C"].map((name) => ({
      name: name + ".txt",
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    })),
  );
  await expect(page.getByText("B.txt · C.txt", { exact: true })).toBeVisible();
  await page.getByText("경험 후보 찾기").click();
  await expect(page.getByText("경험 후보 1")).toBeVisible();
  await page.getByRole("checkbox", { name: /React/ }).check();
  await page.getByText("선택한 경험 저장 (1)").click();
  await page.getByText("경험 후보 찾기").click();
  await expect(
    page.getByText("새로운 경험 문단을 찾지 못했어요."),
  ).toBeVisible();
});
test("파일 검토와 경험 저장 전에 연락처를 가린다", async ({ page }) => {
  await page.goto("/experiences");
  await page.getByText("이력서 가져오기").click();
  await page
    .getByLabel("이력서 파일")
    .setInputFiles({
      name: "resume.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("React 개발\n010-1234-5678 user@example.org"),
    });
  await expect(page.getByLabel(/내용 검토/)).toHaveValue(
    "React 개발\n[MASKED] [MASKED]",
  );
  await page.getByText("검토 후 추가").first().click();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  const saved = await page.evaluate(() => localStorage.getItem("jobolio.v1"));
  expect(saved).toContain("[MASKED]");
  expect(saved).not.toMatch(/010-1234|example.org/);
});
