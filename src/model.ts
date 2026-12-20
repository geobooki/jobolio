import { z } from "zod";
const str = z.string();
const item = z.object({
  id: str,
  title: str.min(1),
  organization: str.optional(),
  position: str.optional(),
  start: str.optional(),
  end: str.optional(),
  ongoing: z.boolean().optional(),
  skills: str,
  notes: str,
  answers: z.array(str),
  prompts: z.array(str).optional(),
});
export type Item = z.infer<typeof item>;
const preferences = {
  level: z.enum(["entry", "experienced"]).optional(),
  region: str.optional(),
};
export const docSchema = z.object({
  id: str,
  title: str,
  job: str,
  deadline: str.optional(),
  interviewAt: str.optional(),
  memo: str.optional(),
  question: str.optional(),
  limit: z.number().int().positive().optional(),
  byteLimit: z.boolean().optional(),
  language: str.optional(),
  target: z.object({ ...preferences, role: str }).optional(),
  text: str,
  versions: z
    .array(z.object({ text: str, savedAt: z.number().nullable() }))
    .optional(),
  market: str,
  kind: str,
  sources: z.array(item),
  stage: z.number().int().min(0).max(4),
});
export type Doc = z.infer<typeof docSchema>;
export const schema = z.object({
  profile: z
    .object({
      name: str,
      english: str,
      email: str,
      phone: str,
      portfolio: str,
      years: str,
      education: str,
      certificates: str,
      languages: str,
      permit: str,
    })
    .optional(),
  ...preferences,
  role: str,
  market: str,
  language: str,
  interview: str,
  items: z.array(item),
  docs: z.array(docSchema),
});
export type Data = z.infer<typeof schema>;
export const empty: Data = {
  role: "",
  market: "Both",
  language: "ko",
  interview: "ko",
  items: [],
  docs: [],
};
export const sample: Item = {
  id: "demo",
  title: "운영팀 관리자 페이지 개발",
  skills: "React, TypeScript",
  notes: "운영팀이 매번 개발자에게 데이터 수정을 요청했습니다.",
  answers: [
    "반복적인 수정 요청을 줄이는 것이 목표였습니다.",
    "React로 일괄 수정과 권한 관리 기능을 구현했습니다.",
    "주간 요청이 약 20건에서 3건으로 줄었습니다.",
  ],
};
export function experienceSummary(x: Item, en: boolean) {
  const until = x.ongoing ? (en ? "Present" : "현재") : x.end;
  const period = [x.start, until].filter(Boolean).join(" – ");
  return [x.organization, x.position, period].filter(Boolean).join(" · ");
}
export const facts = (x: Item) =>
  [x.notes, ...x.answers].filter(Boolean).join(" ");
export const tags = (s: string) => [
  ...new Map(
    s
      .split(/[,，\n]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => [t.toLowerCase(), t]),
  ).values(),
];
const industry = [
  "로드맵,요구사항 분석,시장 조사,서비스 기획,Roadmap,Market Research,Agile,Scrum,Jira",
  "회계,재무,급여,채용,결산,세무,인사 관리,Accounting,Recruiting,Payroll,Finance",
  "재고 관리,물류,구매,발주,수출입,SCM,ERP,Inventory Management,Logistics,Procurement",
  "품질 관리,생산 관리,공정 개선,설계,AutoCAD,CAD,Quality Control,Manufacturing",
  "환자 간호,간호,임상 연구,교육 과정,수업 설계,상담,Patient Care,Nursing,Teaching,Research",
  "영업,고객 관리,고객 지원,Salesforce,Customer Support,고객 서비스",
  "브랜딩,영상 편집,콘텐츠 제작,Photoshop,Illustrator,광고 운영,Google Ads,GA4",
  "머신러닝,통계 분석,Tableau,Power BI,PyTorch,TensorFlow,Machine Learning,Kubernetes,Spring Boot,Swift,Kotlin",
];
const dictionary =
  "React,TypeScript,JavaScript,Next.js,Vue,Node.js,Java,Python,SQL,AWS,Docker,Excel,Figma,Google Analytics,SEO,CRM,UX,UI,마케팅,기획,운영,데이터 분석,협업,디자인,고객 응대,리더십,Communication,Leadership,Sales,Marketing,Testing,Git";
function contains(text: string, key: string) {
  const normalize = (s: string) =>
    s.toLowerCase().replace(/(?<=[가-힣])\s+(?=[가-힣])/gu, "");
  const pieces = normalize(text).split(normalize(key));
  return pieces.some(
    (part, i) =>
      i > 0 && !/[a-z0-9]$/i.test(pieces[i - 1]) && !/^[a-z0-9]/i.test(part),
  );
}
export function extract(text: string, items: Item[] = []) {
  return tags(
    [dictionary, ...industry, ...items.map((x) => x.skills)].join(","),
  ).filter((key) => contains(text, key));
}
export function rank(keys: string[], items: Item[]) {
  return items
    .map((x) => {
      const evidence = [x.title, x.position, x.skills, facts(x)].join(" · ");
      return { x, hits: keys.filter((k) => contains(evidence, k)) };
    })
    .sort((a, b) => b.hits.length - a.hits.length);
}
export const questions = [
  [
    "어떤 문제를 해결하려 했나요?",
    "직접 맡은 일과 사용한 도구는 무엇인가요?",
    "어떤 변화가 있었나요? 수치가 없어도 괜찮아요.",
    "다른 방법 대신 그 방식을 택한 이유는 무엇인가요?",
    "가장 어려웠던 점을 어떻게 해결했나요?",
  ],
  [
    "What problem were you solving?",
    "What did you personally do and which tools did you use?",
    "What changed as a result?",
    "Why did you choose this approach?",
    "How did you overcome the biggest challenge?",
  ],
];
