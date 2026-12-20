import { test, expect } from "vitest";
import { extract, rank, sample, empty, schema, tags } from "./model";
test("공고에서 기술명 경계와 대소문자를 구분한다", () =>
  expect(extract("react와 JAVASCRIPT")).toEqual(["React", "JavaScript"]));
test("근거 없는 기술 제외", () =>
  expect(rank(["AWS", "React"], [sample])[0].hits).toEqual(["React"]));
test("직접 등록한 도구 검색", () =>
  expect(extract("Jira", [{ ...sample, skills: "Jira" }])).toEqual(["Jira"]));
test("태그 중복 제거", () => expect(tags("SQL, sql, ")).toEqual(["sql"]));
test("유효하지 않은 저장본 거부", () =>
  expect(schema.safeParse({ ...empty, docs: [{}] }).success).toBe(false));
