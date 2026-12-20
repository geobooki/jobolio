type Label = [ko: string, en: string];
const groups: [Label, Label[]][] = [
  [
    ["개발 · IT", "Engineering & IT"],
    [
      ["프론트엔드 개발자", "Frontend Developer"],
      ["백엔드 개발자", "Backend Developer"],
      ["풀스택 개발자", "Full-stack Developer"],
      ["모바일 개발자", "Mobile Developer"],
      ["게임 개발자", "Game Developer"],
      ["임베디드 개발자", "Embedded Developer"],
      ["클라우드 엔지니어", "Cloud Engineer"],
      ["DevOps 엔지니어", "DevOps Engineer"],
      ["정보보안 전문가", "Security Specialist"],
      ["QA 엔지니어", "QA Engineer"],
      ["IT 지원", "IT Support"],
    ],
  ],
  [
    ["데이터 · AI", "Data & AI"],
    [
      ["데이터 분석가", "Data Analyst"],
      ["데이터 엔지니어", "Data Engineer"],
      ["데이터 사이언티스트", "Data Scientist"],
      ["AI 엔지니어", "AI Engineer"],
      ["머신러닝 엔지니어", "Machine Learning Engineer"],
    ],
  ],
  [
    ["기획 · 전략", "Product & Strategy"],
    [
      ["서비스 기획자", "Service Planner"],
      ["프로덕트 매니저", "Product Manager"],
      ["프로젝트 매니저", "Project Manager"],
      ["사업 기획", "Business Planning"],
      ["전략 컨설턴트", "Strategy Consultant"],
    ],
  ],
  [
    ["디자인 · 콘텐츠", "Design & Content"],
    [
      ["프로덕트 디자이너", "Product Designer"],
      ["UX/UI 디자이너", "UX/UI Designer"],
      ["UX 리서처", "UX Researcher"],
      ["그래픽 디자이너", "Graphic Designer"],
      ["브랜드 디자이너", "Brand Designer"],
      ["영상 제작자", "Video Producer"],
      ["콘텐츠 에디터", "Content Editor"],
    ],
  ],
  [
    ["마케팅 · 홍보", "Marketing & PR"],
    [
      ["퍼포먼스 마케터", "Performance Marketer"],
      ["브랜드 마케터", "Brand Marketer"],
      ["콘텐츠 마케터", "Content Marketer"],
      ["CRM 마케터", "CRM Marketer"],
      ["홍보 담당자", "PR Specialist"],
    ],
  ],
  [
    ["영업 · 고객 서비스", "Sales & Customer Service"],
    [
      ["국내 영업", "Domestic Sales"],
      ["해외 영업", "International Sales"],
      ["사업 개발", "Business Development"],
      ["고객 성공 매니저", "Customer Success Manager"],
      ["고객 상담", "Customer Support"],
      ["매장 관리", "Store Management"],
      ["호텔 · 관광 서비스", "Hospitality & Tourism"],
    ],
  ],
  [
    ["경영지원 · 재무", "Corporate Services & Finance"],
    [
      ["인사", "Human Resources"],
      ["채용", "Recruiting"],
      ["총무", "General Affairs"],
      ["사무 행정", "Administration"],
      ["법무", "Legal"],
      ["회계", "Accounting"],
      ["재무", "Finance"],
      ["금융 · 투자", "Banking & Investment"],
    ],
  ],
  [
    ["유통 · 물류", "Commerce & Logistics"],
    [
      ["상품 기획자", "Merchandiser"],
      ["구매", "Procurement"],
      ["물류 관리", "Logistics"],
      ["무역 사무", "Trade Operations"],
    ],
  ],
  [
    ["제조 · 건설", "Manufacturing & Construction"],
    [
      ["생산 관리", "Production Management"],
      ["품질 관리", "Quality Control"],
      ["기계 엔지니어", "Mechanical Engineer"],
      ["전기 엔지니어", "Electrical Engineer"],
      ["반도체 엔지니어", "Semiconductor Engineer"],
      ["건축 설계", "Architecture"],
      ["토목 엔지니어", "Civil Engineer"],
    ],
  ],
  [
    ["교육 · 연구 · 의료", "Education, Research & Health"],
    [
      ["교사 · 강사", "Teacher / Instructor"],
      ["연구원", "Researcher"],
      ["간호사", "Nurse"],
      ["의료 전문직", "Healthcare Professional"],
      ["사회복지사", "Social Worker"],
    ],
  ],
  [
    ["기타", "Other"],
    [
      ["기타 직무", "Other role"],
      ["아직 미정", "Undecided"],
    ],
  ],
];
const roles = groups.flatMap(([, items]) => items);
export function roleLabel(value: string, en: boolean) {
  return roles.find(([ko]) => ko === value)?.[en ? 1 : 0] ?? value;
}
export function RoleSelect({ value, en }: { value: string; en: boolean }) {
  const lang = en ? 1 : 0;
  return (
    <select name="role" required defaultValue={value}>
      <option value="" disabled>
        {en ? "Select a role" : "직무를 선택해 주세요"}
      </option>
      {value && !roles.some(([ko]) => ko === value) && (
        <option value={value}>
          {en ? "Previously saved" : "기존 입력"} · {value}
        </option>
      )}
      {groups.map(([group, items]) => (
        <optgroup key={group[0]} label={group[lang]}>
          {items.map((role) => (
            <option key={role[0]} value={role[0]}>
              {role[lang]}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
