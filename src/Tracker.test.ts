import { expect, test } from "vitest";
import { countdown } from "./Tracker";
test("연말과 당일 그리고 지난 일정은 현지 달력 날짜로 계산", () => {
  const now = new Date(2026, 11, 31, 23, 59);
  expect(countdown("2027-01-01", now)).toBe("D-1");
  expect(countdown("2026-12-31", now)).toBe("D-Day");
  expect(countdown("2026-12-30", now)).toBe("D+1");
});
