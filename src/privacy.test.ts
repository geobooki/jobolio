import { expect, test } from "vitest";
import { mask } from "./privacy";
test("국내외 연락처와 식별번호 마스킹", () => {
  for (const value of [
    "김민수@example.org",
    "010-1234-5678",
    "+82 10 1234 5678",
    "+1 (415) 555-0100",
    "900101-1234567",
    "https://example.org/user",
    "123-45-6789",
    "4111 1111 1111 1111",
  ])
    expect(mask(value)).toBe("[MASKED]");
  expect(
    mask(
      "성명: 김예시\n주소: 서울시 예시로 1\nReact 2023-01 ~ 2025-02 개선 30%",
    ).trim(),
  ).toBe("[MASKED]\n [MASKED]\nReact 2023-01 ~ 2025-02 개선 30%");
});
