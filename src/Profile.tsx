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
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map(([k, ko, eng], i) => (
          <label key={k}>
            {en ? eng : ko}
            {i >= 6 ? (
              <textarea name={k} defaultValue={data?.[k]} maxLength={1500} />
            ) : (
              <input
                type={
                  k === "years"
                    ? "number"
                    : k === "email"
                      ? "email"
                      : k === "portfolio"
                        ? "url"
                        : "text"
                }
                min={0}
                max={90}
                step="0.1"
                maxLength={240}
                name={k}
                defaultValue={data?.[k]}
              />
            )}
          </label>
        ))}
      </div>
      <button className="primary">{en ? "Save profile" : "프로필 저장"}</button>
    </form>
  );
}
export function profileBlock(d: Details, en: boolean) {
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
