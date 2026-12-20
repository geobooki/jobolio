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
const doc = z.object({
  id: str,
  title: str,
  job: str,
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
export type Doc = z.infer<typeof doc>;
export const schema = z.object({
  ...preferences,
  role: str,
  market: str,
  language: str,
  interview: str,
  items: z.array(item),
  docs: z.array(doc),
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
const dictionary =
  "React,TypeScript,JavaScript,Next.js,Vue,Node.js,Java,Python,SQL,AWS,Docker,Excel,Figma,Google Analytics,SEO,CRM,UX,UI,마케팅,기획,운영,데이터 분석,협업,디자인,고객 응대,리더십,Communication,Leadership,Sales,Marketing,Testing,Git";
export function extract(text: string, items: Item[] = []) {
  const words = tags([dictionary, ...items.map((x) => x.skills)].join(","));
  return words.filter((w) =>
    text
      .toLowerCase()
      .split(w.toLowerCase())
      .some(
        (part, i, arr) =>
          i > 0 && !/[a-z0-9]$/i.test(arr[i - 1]) && !/^[a-z0-9]/i.test(part),
      ),
  );
}
export function rank(keys: string[], items: Item[]) {
  return items
    .map((x) => ({
      x,
      hits: keys.filter((k) =>
        extract([x.title, x.position, x.skills, facts(x)].join(" "), [
          { ...x, skills: k },
        ]).some((t) => t.toLowerCase() === k.toLowerCase()),
      ),
    }))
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
