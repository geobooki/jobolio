import { test, expect } from "vitest";
import { groups, groupOf, roleLabel } from "./RoleSelect";
import { defaultMarket, locations, targetLabel } from "./Preferences";
import { schema, empty } from "./model";
const markets = ["KR", "US", "Global", "Both"];
for (const [[family], roles] of groups) {
  test(family + " 직무별 지역과 경력 단계 조합", () => {
    for (const [role, label] of roles) {
      expect(groupOf(role)).toBe(family);
      expect(roleLabel(role, true)).toBe(label);
      for (const market of markets)
        for (const region of ["", ...locations(market)])
          for (const level of ["entry", "experienced"]) {
            const d = schema.parse({ ...empty, market, region, role, level });
            const resolved = defaultMarket(d);
            if (region) expect(locations(resolved)).toContain(region);
            expect(targetLabel(d, false)).toContain(
              level === "entry" ? "신입" : "경력",
            );
            expect(targetLabel(d, true)).toContain(label);
          }
    }
  });
}
test("국내외 모두 선택 시 지원 지역에 맞는 양식 적용", () => {
  for (const [region, market] of [
    ["서울", "KR"],
    ["뉴욕", "US"],
    ["일본", "Global"],
  ])
    expect(defaultMarket({ ...empty, region })).toBe(market);
});
