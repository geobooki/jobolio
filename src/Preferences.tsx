import { useState } from "react";
import { groupOf, roleLabel, RoleSelect } from "./RoleSelect";
import type { Data } from "./model";
const domestic = {
  서울: "Seoul",
  경기: "Gyeonggi",
  인천: "Incheon",
  부산: "Busan",
  대구: "Daegu",
  대전: "Daejeon",
  광주: "Gwangju",
  울산: "Ulsan",
  세종: "Sejong",
  강원: "Gangwon",
  충북: "Chungbuk",
  충남: "Chungnam",
  전북: "Jeonbuk",
  전남: "Jeonnam",
  경북: "Gyeongbuk",
  경남: "Gyeongnam",
  제주: "Jeju",
};
const usa = {
  미국: "United States",
  뉴욕: "New York",
  샌프란시스코: "San Francisco",
  시애틀: "Seattle",
  보스턴: "Boston",
  로스앤젤레스: "Los Angeles",
  오스틴: "Austin",
};
const overseas = {
  캐나다: "Canada",
  영국: "United Kingdom",
  일본: "Japan",
  호주: "Australia",
  싱가포르: "Singapore",
  독일: "Germany",
  프랑스: "France",
  네덜란드: "Netherlands",
  기타해외: "Other countries",
};
const regions: Record<string, string> = {
  ...domestic,
  ...usa,
  ...overseas,
  원격: "Remote",
};
export function locations(market: string) {
  return [
    ...Object.keys(
      market === "KR"
        ? domestic
        : market === "US"
          ? usa
          : market === "Global"
            ? { ...usa, ...overseas }
            : { ...domestic, ...usa, ...overseas },
    ),
    "원격",
  ];
}
type Target = Pick<Data, "role" | "region" | "level">;
export function targetLabel(d: Target, en: boolean) {
  return [
    groupOf(d.role, en),
    roleLabel(d.role, en),
    d.level === "entry"
      ? en
        ? "Entry level"
        : "신입"
      : d.level === "experienced"
        ? en
          ? "Experienced"
          : "경력"
        : "",
    d.region && (en ? regions[d.region] || d.region : d.region),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function defaultMarket(d: Data) {
  if (d.market === "KR" || d.market === "US") return d.market;
  if (d.region && Object.hasOwn(domestic, d.region)) return "KR";
  if (d.region && Object.hasOwn(usa, d.region)) return "US";
  return d.market === "Both" &&
    (!d.region || d.region === "원격") &&
    d.language === "ko"
    ? "KR"
    : "Global";
}
export function Location({
  market,
  value,
  en,
  change,
}: {
  market: string;
  value: string;
  en: boolean;
  change: (v: string) => void;
}) {
  return (
    <label>
      {en ? "Preferred location" : "희망 근무 지역"}
      <select
        name="region"
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">{en ? "Any location" : "지역 무관"}</option>
        {locations(market).map((r) => (
          <option key={r} value={r}>
            {en ? regions[r] : r === "기타해외" ? "기타 해외" : r}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Preferences({ d, en }: { d: Data; en: boolean }) {
  const [market, setMarket] = useState(d.market);
  const [region, setRegion] = useState(d.region || "");
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <RoleSelect value={d.role} en={en} />
      </div>
      <label>
        {en ? "Career level" : "경력 구분"}
        <select required name="level" defaultValue={d.level || ""}>
          <option disabled value="">
            {en ? "Select a level" : "신입 또는 경력을 선택해 주세요"}
          </option>
          <option value="entry">{en ? "Entry level" : "신입"}</option>
          <option value="experienced">{en ? "Experienced" : "경력"}</option>
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          {en ? "Preferred market" : "선호 지원 지역"}
          <select
            name="market"
            value={market}
            onChange={(e) => {
              const m = e.target.value;
              setMarket(m);
              if (!locations(m).includes(region)) setRegion("");
            }}
          >
            {["KR", "US", "Global", "Both"].map((m, i) => (
              <option key={m} value={m}>
                {
                  (en
                    ? ["Korea", "United States", "Global", "Both"]
                    : ["국내", "해외 · 미국", "해외 · 글로벌", "국내외 모두"])[
                    i
                  ]
                }
              </option>
            ))}
          </select>
        </label>
        <Location market={market} value={region} change={setRegion} en={en} />
      </div>
    </>
  );
}
