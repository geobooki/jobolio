import { test, expect } from "vitest";
import { postingURL, parsePosting } from "./app/api/job/posting";
import { jobTitle, prompts } from "./Posting";
test("국내 공고 번호만 전달하고 추적 파라미터 제거", () => {
  for (const url of [
    "https://www.wanted.co.kr/wd/234",
    "https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=45",
    "https://www.jobkorea.co.kr/Recruit/GI_Read/12",
  ])
    expect(
      postingURL(url + (url.includes("?") ? "&" : "?") + "utm_source=test"),
    ).toBe(url);
  for (const url of [
    "https://example.com/wd/1",
    "https://www.wanted.co.kr/other",
    "https://wanted.co.kr:444/wd/2",
  ])
    expect(() => postingURL(url)).toThrow();
});
test("공개 구조화 데이터에서 회사와 공고 본문 추출", () => {
  const x = parsePosting(
    '<script type="application/ld+json">' +
      JSON.stringify({
        "@graph": [
          {
            "@type": "JobPosting",
            title: "데이터 분석",
            hiringOrganization: { name: "예시" },
            description: "<p>필수: SQL</p><p>우대: Python</p>",
          },
        ],
      }) +
      "</script>",
  );
  expect(x.title).toBe("예시 · 데이터 분석");
  expect(x.job).toBe("필수: SQL\n우대: Python");
});
test("붙여넣기에서 제목과 문항 추천", () => {
  const s = "회사명: 예시\n직무: 개발\n가장 어려웠던 일은?";
  expect(jobTitle(s)).toBe("예시 · 개발");
  expect(prompts(s, false)[0]).toContain("어려웠던");
});
