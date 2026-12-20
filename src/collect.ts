import { extract, facts, type Item } from "./model";
export type Paper = { name: string; text: string };
const identity = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.,·•-]/g, "");
export function collect(papers: Paper[], items: Item[]) {
  const known = new Set(
    items.flatMap((x) => [
      identity(x.notes),
      identity(x.title + " " + x.notes),
      identity(facts(x)),
    ]),
  );
  const groups = new Map<
    string,
    { title: string; notes: string; skills: string; names: Set<string> }
  >();
  for (const { name, text } of papers) {
    for (const raw of text.split(/\n\s*\n|(?:^|\n)\s*[•●▪*-]\s+/)) {
      const lines = raw
        .trim()
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(
          (s) =>
            s &&
            !/@|https?:|\d{2,3}[- .]\d{3,4}[- .]\d{4}|지원합니다[.!]?$|감사합니다[.!]?$|^Dear |^Thank you|^I am applying|^관련 경험$|^Relevant experience$|[?？]$/i.test(
              s,
            ),
        );
      const notes = lines.join("\n");
      if (
        notes.length < 10 ||
        !/(개발|설계|개선|관리|수행|구현|주도|참여|운영|담당|분석|제작|진행|기획|연구|지원했|해결|달성|협업|했습|하였|경험|프로젝트|built|created|led\b|developed|designed|implemented|managed|improved|reduced|increased|analyzed|achieved|delivered|coordinated|launched)/i.test(
          notes,
        )
      )
        continue;
      const key = identity(notes);
      if (!key || known.has(key)) continue;
      const prior = groups.get(key);
      if (prior) {
        prior.names.add(name);
        continue;
      }
      const skills = extract(notes, items).join(", ");
      const title =
        lines[0].split(/[.!?]/)[0].slice(0, 55) || lines[0].slice(0, 55);
      groups.set(key, { title, notes, skills, names: new Set([name]) });
      if (groups.size >= 100) return [...groups.values()];
    }
  }
  return [...groups.values()];
}
