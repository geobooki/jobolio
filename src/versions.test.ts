import { expect, test } from "vitest";
import { recordVersion } from "./versions";
import { schema, empty, type Doc } from "./model";

const original: Doc = {
  id: "1",
  title: "A",
  text: "원본",
  job: "공고",
  stage: 0,
  market: "KR",
  kind: "자기소개서",
  sources: [],
};
test("기존 저장본을 처음 편집할 때 원문을 보존하고 백업에도 기록한다", () => {
  const docs = recordVersion({ ...original, text: "수정" }, [original], 100);
  expect(schema.parse({ ...empty, docs }).docs[0].versions).toEqual([
    { text: "원본", savedAt: null },
    { text: "수정", savedAt: 100 },
  ]);
});
test("지원 상태 변경은 본문 버전을 늘리지 않는다", () => {
  const docs = recordVersion(original, [], 100);
  const [updated] = recordVersion({ ...original, stage: 2 }, docs, 200);
  expect(updated.versions).toEqual([{ text: "원본", savedAt: 100 }]);
  expect(updated.stage).toBe(2);
});
