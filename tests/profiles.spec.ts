import { expect, test } from "@playwright/test";
import { groups } from "../src/RoleSelect";
import { empty, sample } from "../src/model";
const skills = [
  "React",
  "SQL",
  "로드맵",
  "Figma",
  "SEO",
  "고객 응대",
  "회계",
  "재고 관리",
  "품질 관리",
  "환자 간호",
  "협업",
];
const cases = [
  ["KR", "서울", "KR"],
  ["US", "시애틀", "US"],
  ["Global", "일본", "Global"],
  ["Both", "부산", "KR"],
  ["Both", "뉴욕", "US"],
  ["Global", "원격", "Global"],
];
groups.forEach(([[family], roles], i) => {
  for (const level of ["entry", "experienced"]) {
    const [market, region, resolved] =
      cases[(i + (level === "entry" ? 0 : 1)) % cases.length];
    const role = roles[0][0],
      skill = skills[i];
    test([family, role, region, level].join(" / "), async ({ page }) => {
      const data = {
        ...empty,
        items: [
          {
            ...sample,
            title: "지원 경험",
            skills: "",
            answers: [],
            notes: skill + " 경험",
          },
        ],
      };
      await page.addInitScript((d) => {
        if (!localStorage.getItem("jobolio.v1"))
          localStorage.setItem("jobolio.v1", JSON.stringify(d));
      }, data);
      await page.goto("/");
      const click = (name: string) =>
        page
          .getByRole("button", { name, exact: true })
          .or(page.getByRole("link", { name, exact: true }))
          .click();
      const choose = (name: string, value: string) =>
        page.locator("[name=" + name + "]").selectOption(value);
      await click("환경 설정");
      await choose("family", family);
      await expect(page.locator("select[name=role] option")).toHaveCount(
        roles.length + 1,
      );
      await choose("role", role);
      await choose("market", market);
      await choose("region", region);
      await choose("level", level);
      await choose("language", resolved === "KR" ? "ko" : "en");
      await click("설정 저장");
      await page.reload();
      await expect(page.locator(".hero a")).toHaveText(role);
      await click("AI 인터뷰");
      await click("새 인터뷰 시작");
      await expect(page.locator(".question b")).toContainText(
        level === "entry" ? "인턴" : "성과 목표",
      );
      await click("공고 매칭");
      await expect(page.locator("select[name=region]")).toHaveValue(region);
      await expect(page.getByLabel("지원 지역")).toHaveValue(resolved);
      await expect(page.getByLabel("문서 유형")).toHaveValue(
        resolved === "KR" ? "자기소개서" : "Resume",
      );
      await page.getByText("제목 직접 수정").click();
      await page.getByLabel("회사 · 직무").fill("테스트 기업");
      await page.getByLabel("채용공고").fill(skill + " 필요");
      await expect(page.getByRole("checkbox")).toBeChecked();
      await click("지원서 초안 만들기");
      await expect(page.getByLabel("Draft")).toHaveValue(new RegExp(skill));
      await expect(page.getByLabel("Draft")).toHaveValue(
        level === "entry" ? /신입|Entry level/ : /경력|Experienced/,
      );
      await click("지원서 저장");
      await expect(page.locator("main .row")).toContainText(region);
    });
  }
});
test("다른 직군과 지역으로 변경할 때 충돌하는 이전 선택 초기화", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("지원 방향 설정하기").click();
  const byName = (k: string) => page.locator("select[name=" + k + "]");
  await byName("role").selectOption("간호사");
  await byName("family").selectOption("개발 · IT");
  await expect(byName("role")).toHaveValue("");
  await byName("region").selectOption("서울");
  await byName("market").selectOption("US");
  await expect(byName("region")).toHaveValue("");
});
