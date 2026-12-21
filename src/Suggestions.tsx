import { ActivityChoices } from "./ActivityChoices";
import { type Data, type Item, extract, tags, facts } from "./model";
import { groupOf, roleLabel } from "./RoleSelect";
const skills: Record<string, string> = {
  "개발 · IT": "Git,JavaScript,Python,SQL,Testing,AWS",
  "데이터 · AI": "SQL,Python,Tableau,Excel,PyTorch",
  "기획 · 전략": "로드맵,요구사항 분석,시장 조사,Jira,Figma",
  "디자인 · 콘텐츠": "Figma,UX,UI,Photoshop,Illustrator",
  "마케팅 · 홍보": "SEO,CRM,GA4,브랜딩,광고 운영",
  "영업 · 고객 서비스": "고객 응대,Salesforce,CRM,영업,Excel",
  "경영지원 · 재무": "Excel,회계,인사 관리,ERP,급여",
  "유통 · 물류": "재고 관리,구매,발주,SCM,ERP",
  "제조 · 건설": "공정 개선,품질 관리,설계,CAD,생산 관리",
  "교육 · 연구 · 의료": "연구,교육 과정,환자 간호,상담,수업 설계",
  "프론트엔드 개발자": "React,TypeScript,JavaScript,Next.js,Git,Figma",
  "백엔드 개발자": "Java,Spring Boot,SQL,Docker,AWS,Git",
  간호사: "환자 간호,환자 안전,인수인계,협업",
  "데이터 분석가": "SQL,Python,Excel,Tableau,Power BI,통계 분석",
};
export function Choices({
  values,
  current,
  choose,
}: {
  values: string[];
  current: string[];
  choose: (v: string) => void;
}) {
  return (
    <div className="choices">
      {values.map((v) => (
        <button
          key={v}
          aria-label={v}
          type="button"
          aria-pressed={current.includes(v)}
          onClick={() => choose(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
const toggle = (a: string[], v: string) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
const replies = [
  [
    [
      "수작업이 반복됐어요.",
      "사용자가 불편을 겪었어요.",
      "팀 간 소통이 어려웠어요.",
    ],
    [
      "Manual work was repetitive.",
      "Users encountered friction.",
      "Communication was difficult.",
    ],
  ],
  [
    [
      "요구사항을 정리했어요.",
      "원인을 분석했어요.",
      "해결책을 구현했어요.",
      "팀원과 협업했어요.",
    ],
    [
      "I gathered requirements.",
      "I analyzed the cause.",
      "I implemented a solution.",
      "I collaborated with teammates.",
    ],
  ],
  [
    [
      "반복 작업이 줄었어요.",
      "오류가 줄었어요.",
      "긍정적인 피드백을 받았어요.",
      "아직 측정하지 않았어요.",
    ],
    [
      "Manual work decreased.",
      "Errors decreased.",
      "I received positive feedback.",
      "I have not measured the outcome yet.",
    ],
  ],
  [
    ["시간 제약이 있었어요.", "유지보수가 쉬웠어요."],
    ["Time was limited.", "It was easier to maintain."],
  ],
  [
    ["작은 단위로 나눠 검증했어요.", "동료에게 피드백을 구했어요."],
    ["I tested smaller steps.", "I sought feedback."],
  ],
];
export function AnswerChoices({
  index,
  answer,
  change,
  en,
}: {
  index: number;
  answer: string;
  change: (s: string) => void;
  en: boolean;
}) {
  const values = replies[index]?.[+en] || [];
  return (
    <Choices
      values={values}
      current={answer.split("\n")}
      choose={(v) =>
        change(toggle(answer.split("\n").filter(Boolean), v).join("\n"))
      }
    />
  );
}
export function Suggestions({
  d,
  x,
  en,
  change,
}: {
  d: Data;
  x: Item;
  en: boolean;
  change: (x: Item) => void;
}) {
  const role = roleLabel(d.role, en);
  const existing = d.items.filter((i) => i.id !== x.id);
  const picked = tags(x.skills);
  const detected = extract(x.title + " " + facts(x), existing);
  const suggested = tags(
    [
      skills[d.role] || skills[groupOf(d.role)] || "",
      ...existing.map((i) => i.skills),
      en ? "Communication,Excel,Leadership" : "협업,Excel,기획",
    ].join(","),
  );
  const choices = tags([...picked, ...detected, ...suggested].join(",")).slice(
    0,
    Math.max(9, picked.length),
  );
  const types = en
    ? [
        "Team project",
        "Internship",
        "Personal project",
        "Part-time work",
        "Process improvement",
        "Product launch",
      ]
    : [
        "팀 프로젝트",
        "인턴십",
        "개인 프로젝트",
        "아르바이트",
        "업무 개선",
        "서비스 출시",
      ];
  const titles = (
    d.level === "experienced"
      ? [...types.slice(4), ...types.slice(0, 2)]
      : types.slice(0, 5)
  ).map((v) =>
    role && !["아직 미정", "기타 직무"].includes(d.role) ? role + " · " + v : v,
  );
  const orgs = [
    ...new Set(
      existing.map((i) => i.organization).filter((s): s is string => !!s),
    ),
  ].slice(0, 4);
  return (
    <section className="review grid gap-3">
      <b>
        {en
          ? "Choose what you actually did"
          : "실제로 한 경험과 사용한 기술만 골라 주세요"}
      </b>
      {(!x.title || titles.includes(x.title)) && (
        <Choices
          values={titles}
          current={[x.title]}
          choose={(title) => change({ ...x, title })}
        />
      )}
      <ActivityChoices role={d.role} item={x} change={change} en={en} />
      {orgs.length > 0 && (
        <>
          <small>{en ? "Previous organizations" : "이전 소속 다시 사용"}</small>
          <Choices
            values={orgs}
            current={[x.organization || ""]}
            choose={(v) =>
              change({ ...x, organization: v === x.organization ? "" : v })
            }
          />
        </>
      )}
      <small>
        {en
          ? "Suggested skills · select multiple"
          : "추천 스킬 · 여러 개 선택 가능"}
      </small>
      <Choices
        values={choices}
        current={picked}
        choose={(v) => change({ ...x, skills: toggle(picked, v).join(", ") })}
      />
    </section>
  );
}
