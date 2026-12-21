import { groupOf } from "./RoleSelect";
import { Choices } from "./Suggestions";
import type { Item } from "./model";
const actions: Record<string, [string, string][]> = {
  "개발 · IT": [
    ["기능 구현", "Feature development"],
    ["오류 수정", "Bug fixes"],
    ["성능 최적화", "Performance tuning"],
  ],
  "데이터 · AI": [
    ["데이터 정제", "Data cleaning"],
    ["대시보드 제작", "Dashboard creation"],
    ["모델 평가", "Model evaluation"],
  ],
  "기획 · 전략": [
    ["요구사항 정리", "Requirements gathering"],
    ["시장 조사", "Market research"],
    ["로드맵 수립", "Roadmap planning"],
  ],
  "디자인 · 콘텐츠": [
    ["사용자 조사", "User research"],
    ["화면 설계", "Interface design"],
    ["콘텐츠 제작", "Content creation"],
  ],
  "마케팅 · 홍보": [
    ["광고 운영", "Campaign management"],
    ["전환율 분석", "Conversion analysis"],
    ["채널 운영", "Channel management"],
  ],
  "영업 · 고객 서비스": [
    ["고객 응대", "Customer support"],
    ["제안서 작성", "Proposal writing"],
    ["고객 관리", "Account management"],
  ],
  "경영지원 · 재무": [
    ["비용 정산", "Expense reporting"],
    ["채용 운영", "Recruiting"],
    ["결산 지원", "Financial close support"],
  ],
  "유통 · 물류": [
    ["발주 관리", "Order management"],
    ["재고 조사", "Stocktaking"],
    ["배송 관리", "Shipping coordination"],
  ],
  "제조 · 건설": [
    ["공정 개선", "Process improvement"],
    ["품질 검사", "Quality inspection"],
    ["안전 점검", "Safety inspection"],
  ],
  "교육 · 연구 · 의료": [
    ["수업 설계", "Course planning"],
    ["자료 분석", "Data analysis"],
    ["환자 간호", "Patient care"],
  ],
};
export function ActivityChoices({
  item,
  role,
  en,
  change,
}: {
  item: Item;
  role: string;
  en: boolean;
  change: (x: Item) => void;
}) {
  const values = [
    ...(actions[groupOf(role)] ?? []),
    ["자료 조사", "Research"],
    ["일정 관리", "Scheduling"],
    ["문서 작성", "Documentation"],
    ["팀 조율", "Team coordination"],
  ].map((v) => v[+en]);
  const current = (item.position || "").split(" · ").filter(Boolean);
  return (
    <>
      <small>
        {en ? "Your responsibilities" : "어떤 일을 맡았나요? · 복수 선택"}
      </small>
      <Choices
        values={[...new Set([...values, ...current])]}
        current={current}
        choose={(v) =>
          change({
            ...item,
            position: (current.includes(v)
              ? current.filter((t) => t !== v)
              : [...current, v]
            ).join(" · "),
          })
        }
      />
    </>
  );
}
