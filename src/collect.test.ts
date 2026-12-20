import { test, expect } from "vitest";
import { collect } from "./collect";
import { sample } from "./model";
test("반복 지원 문단, 이메일, 기존 경험 제외", () => {
  const text = "me@example.com\nReact로 검색 기능을 개발했습니다.";
  const result = collect(
    [
      { name: "A", text },
      { name: "B", text },
    ],
    [],
  );
  expect(result).toHaveLength(1);
  expect(result[0].names.size).toBe(2);
  expect(result[0].notes).not.toContain("@");
  expect(
    collect([{ name: "A", text }], [{ ...sample, notes: result[0].notes }]),
  ).toHaveLength(0);
});
