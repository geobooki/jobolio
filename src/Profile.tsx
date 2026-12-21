import { useState } from "react";
import { Choices } from "./Suggestions";
import type { Data } from "./model";
type Details = NonNullable<Data["profile"]>;
const fields = [
  ["name", "이름", "Name"],
  ["english", "영문 이름", "English name"],
  ["email", "이메일", "Email"],
  ["phone", "연락처", "Phone"],
  ["portfolio", "포트폴리오 URL", "Portfolio URL"],
  ["years", "관련 경력 (년)", "Years of experience"],
  ["education", "학력 · 전공 · 졸업 상태", "Education"],
  ["certificates", "자격증 · 수상", "Certifications & awards"],
  ["languages", "어학 · 시험 성적", "Languages & scores"],
  ["permit", "취업 허가 · 비자 조건", "Work authorization"],
] as const;
export function Profile({
  data,
  en,
  submit,
}: {
  data?: Details;
  en: boolean;
  submit: (v: Details) => void;
}) {
  const [values, set] = useState<Partial<Details>>(data ?? {});
  const options = {
    education: en
      ? ["High school", "Associate", "Bachelor", "Master", "Doctorate"]
      : ["고졸", "전문학사", "학사", "석사", "박사"],
    certificates: en
      ? ["SQLD", "ADsP", "PMP", "CPA", "AWS Certified Cloud Practitioner"]
      : [
          "정보처리기사",
          "컴퓨터활용능력 1급",
          "SQLD",
          "ADsP",
          "전산회계 1급",
          "한국사능력검정 1급",
        ],
    languages: en
      ? [
          "Korean",
          "English",
          "Japanese",
          "Chinese",
          "French",
          "German",
          "Spanish",
        ]
      : [
          "한국어",
          "영어",
          "일본어",
          "중국어",
          "프랑스어",
          "독일어",
          "스페인어",
        ],
    permit: en
      ? ["Authorized to work", "Sponsorship required", "No sponsorship needed"]
      : ["취업 허가 보유", "비자 지원 필요", "비자 지원 불필요"],
  };
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        submit(Object.fromEntries(new FormData(e.currentTarget)) as Details);
      }}
    >
      <p>
        {en
          ? "All fields are optional. Stored in this browser and included in manual backups. Profile fields are not automatically sent to AI."
          : "모두 선택 항목이에요. 이 브라우저와 직접 만든 계정 백업에 저장돼요. 프로필을 AI에 자동 전송하지 않아요."}
      </p>
      <label>
        {en ? "Years of experience" : "관련 경력 (년)"}
        <select
          name="years"
          value={values.years ?? ""}
          onChange={(e) => set({ ...values, years: e.target.value })}
        >
          <option value="">{en ? "Skip" : "선택 안 함"}</option>
          {Array.from(
            new Set([
              ...Array.from({ length: 91 }, (_, i) => String(i)),
              ...(data?.years ? [data.years] : []),
            ]),
          ).map((v) => (
            <option key={v} value={v}>
              {v === "0" ? (en ? "Entry level" : "신입") : v}
            </option>
          ))}
        </select>
      </label>
      {fields.slice(6).map(([field, ko, eng]) => {
        const k = field as keyof typeof options;
        const value = values[k] ?? "";
        const multi = k === "languages" || k === "certificates";
        const selected = value.split("\n").filter(Boolean);
        return (
          <div key={k} className="grid gap-2">
            <b>{en ? eng : ko}</b>
            <Choices
              values={options[k]}
              current={selected}
              choose={(v) => {
                const next = selected.includes(v)
                  ? selected.filter((x) => x !== v)
                  : multi
                    ? [...selected, v]
                    : [v];
                set({ ...values, [k]: next.join("\n") });
              }}
            />
            <details>
              <summary>
                {value
                  ? value.split("\n").join(" · ")
                  : en
                    ? "Enter details"
                    : "세부 내용 직접 입력"}
              </summary>
              <textarea
                aria-label={en ? eng : ko}
                name={k}
                value={value}
                maxLength={1500}
                onChange={(e) => set({ ...values, [k]: e.target.value })}
              />
            </details>
          </div>
        );
      })}
      <details>
        <summary>
          {en ? "Name, contact & portfolio" : "이름 · 연락처 · 포트폴리오"}
        </summary>
        <div className="grid gap-4 md:grid-cols-2 mt-3">
          {fields.slice(0, 5).map(([k, ko, eng]) => (
            <label key={k}>
              {en ? eng : ko}
              <input
                type={
                  k === "email"
                    ? "email"
                    : k === "portfolio"
                      ? "url"
                      : k === "phone"
                        ? "tel"
                        : "text"
                }
                autoComplete={
                  k === "phone"
                    ? "tel"
                    : k === "portfolio"
                      ? "url"
                      : k === "english"
                        ? "off"
                        : k
                }
                name={k}
                value={values[k] ?? ""}
                onChange={(e) => set({ ...values, [k]: e.target.value })}
                maxLength={240}
              />
            </label>
          ))}
        </div>
      </details>
      <div className="review">
        <b>{en ? "Profile preview" : "프로필 미리보기"}</b>
        <p>
          {profileBlock(values, en) ||
            (en
              ? "Selected information will appear here."
              : "선택한 내용이 여기에 표시돼요.")}
        </p>
      </div>
      <button className="primary">{en ? "Save profile" : "프로필 저장"}</button>
    </form>
  );
}
export function profileBlock(d: Partial<Details>, en: boolean) {
  return [
    en ? d.english || d.name : d.name || d.english,
    [d.email, d.phone, d.portfolio].filter(Boolean).join(" · "),
    ...fields
      .slice(5)
      .map(([k, ko, eng]) =>
        d[k]?.trim() ? [en ? eng : ko, d[k]].join(" · ") : "",
      ),
  ]
    .filter(Boolean)
    .join("\n");
}
