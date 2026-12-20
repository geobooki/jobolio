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
    await page
      .getByLabel("이력서 파일")
      .setInputFiles({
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
