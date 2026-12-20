import { test, expect } from "vitest";
import { extract, rank, sample } from "./model";
test("직군별 공고에서 경험 근거가 있는 키워드만 연결", () => {
  const keywords = [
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
  const missed = keywords.filter(
    (k) =>
      !rank(extract(k + " 경험 필요"), [
        { ...sample, notes: k, skills: "", answers: [] },
      ])[0].hits.includes(k),
  );
  expect(missed).toEqual([]);
});
test("국문 띄어쓰기 차이와 영문 단어 경계", () => {
  expect(extract("재고관리 및 Patient Care")).toEqual([
    "재고 관리",
    "Patient Care",
  ]);
  expect(
    rank(
      ["Java", "품질 관리"],
      [{ ...sample, notes: "JavaScript 품질관리", answers: [] }],
    )[0].hits,
  ).toEqual(["품질 관리"]);
});
