import { test, expect } from "vitest";
import { splitJob } from "./JobReview";
test("국문 공고의 섹션과 중복 및 추가 키워드 분류", () => {
  expect(
    splitJob(
      "[자격 요건]\nReact\n우대 사항: React, SQL\n담당 업무\nGit",
      ["React", "SQL", "Git", "직접 추가"],
      [],
    ),
  ).toEqual([["React"], ["SQL"], ["Git", "직접 추가"]]);
});
test("영문 필수 우대와 기타 분류", () => {
  expect(
    splitJob(
      "Requirements:\nJavaScript\nPreferred qualifications: Python\nBenefits:\nYoga",
      ["Java", "JavaScript", "Python"],
      [],
    ),
  ).toEqual([["JavaScript"], ["Python"], ["Java"]]);
});
