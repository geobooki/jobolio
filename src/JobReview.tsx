import { extract, rank, tags, type Item } from "./model";
const headers = [
  /^(?:필수(?:\s*(?:요건|사항|조건|자격))?|자격\s*요건|지원\s*자격|(?:minimum|required|basic) qualifications|requirements|must[- ]have|required)(?=$|[\s:：\]])/i,
  /^(?:우대(?:\s*(?:요건|사항|조건))?|preferred(?: qualifications)?|nice[- ]to[- ]have|bonus)(?=$|[\s:：\]])/i,
  /^(?:주요\s*업무|담당\s*업무|복리후생|혜택|responsibilities|benefits|about us)(?=$|[\s:：\]])/i,
];
export function splitJob(job: string, keys: string[], items: Item[]) {
  const byType = [new Set<string>(), new Set<string>(), new Set<string>()];
  let section = 2;
  const included = new Set(keys.map((k) => k.toLowerCase()));
  for (const raw of job.split("\n")) {
    const line = raw.replace(/^[\s#*•[\-]+/, "");
    const heading = headers.findIndex((pattern) => pattern.test(line));
    if (heading !== -1) section = heading;
    const type = /우대$|preferred$/i.test(line.trim())
      ? 1
      : /필수$|required$/i.test(line.trim())
        ? 0
        : section;
    for (const keyword of extract(line, items)) {
      if (included.has(keyword.toLowerCase()))
        byType[type].add(keyword.toLowerCase());
    }
  }
  return [0, 1, 2].map((i) =>
    keys.filter((k) => {
      const j = byType.findIndex((set) => set.has(k.toLowerCase()));
      return (j < 0 ? 2 : j) === i;
    }),
  );
}
export function JobReview({
  job,
  keys,
  items,
  en,
}: {
  job: string;
  keys: string;
  items: Item[];
  en: boolean;
}) {
  const list = tags(keys);
  if (!job.trim()) return null;
  if (!list.length)
    return (
      <p>
        {en
          ? "No known keywords found. Enter keywords above or choose experiences manually."
          : "인식된 키워드가 없어요. 위에 직접 추가하거나 경험을 선택하세요."}
      </p>
    );
  const evidence = rank(list, items);
  return (
    <section className="review">
      <h3>
        {en ? "Evidence in selected experiences" : "선택한 경험에서 찾은 근거"}
      </h3>
      <small>
        {en
          ? "Keyword overlap only. Check eligibility and years separately."
          : "키워드 일치 기준이에요. 경력 연수와 지원 자격은 공고 원문에서 확인하세요."}
      </small>
      {splitJob(job, list, items).map((group, i) => {
        if (!group.length) return null;
        const rows = group.map((k) => ({
          k,
          sources: evidence
            .filter((m) => m.hits.includes(k))
            .map((m) => m.x.title),
        }));
        return (
          <div className="mt-4" key={i}>
            <b>
              {
                (en
                  ? ["Required", "Preferred", "Other keywords"]
                  : ["필수", "우대", "기타 키워드"])[i]
              }{" "}
              · {rows.filter((r) => r.sources.length).length}/{group.length}
            </b>
            {rows.map(({ k, sources }) => (
              <div className="flex flex-wrap gap-2 mt-1" key={k}>
                <span
                  className={
                    sources.length ? "text-emerald-800" : "text-amber-800"
                  }
                >
                  {sources.length ? "✓" : "○"} {k}
                </span>
                <span>
                  {sources.join(", ") ||
                    (en ? "No evidence selected" : "근거 미선택")}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
