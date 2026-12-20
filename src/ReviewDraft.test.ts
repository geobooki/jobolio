import { expect, test } from "vitest";
import { sample } from "./model";
import { inspectDraft } from "./ReviewDraft";
const doc = {
  id: "a",
  title: "a",
  market: "KR",
  job: "React, AWS",
  kind: "Resume",
  stage: 0,
  sources: [sample],
  text: "가 😀",
};
test("한글과 이모지 글자 수 및 UTF-8 바이트", () =>
  expect(inspectDraft(doc)).toMatchObject({ count: 3, bytes: 8 }));
test("중복 문장과 경험 원문에 없는 비율 확인", () => {
  const line = "React 성과를 30% 개선";
  expect(inspectDraft({ ...doc, text: line + "\n" + line })).toMatchObject({
    repeats: [line],
    check: ["30%"],
    missing: ["AWS"],
  });
});
