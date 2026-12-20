import { test, expect } from "@playwright/test";
test("탭 아이콘과 홈 로고의 원본 일치 및 ICO 대체 경로", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const logo = await page
    .locator(".logo i")
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(logo).toContain("/icon.svg");
  const href = await page
    .locator('link[rel="icon"][type="image/svg+xml"]')
    .first()
    .getAttribute("href");
  expect(href).toContain("/icon.svg");
  expect(await (await request.get(href!)).text()).toBe(
    await (await request.get("/icon.svg")).text(),
  );
  expect((await request.get("/favicon.ico")).status()).toBe(200);
});
