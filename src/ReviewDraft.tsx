import { type Doc, extract, facts } from "./model";

export function inspectDraft(doc: Doc) {
  const count = Array.from(doc.text).length;
  const bytes = new TextEncoder().encode(doc.text).length;
  const phrases = doc.text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 10);
  const repeats = [
    ...new Set(phrases.filter((v, i) => phrases.indexOf(v) !== i)),
  ];
  const metrics = (s: string) =>
    s
      .match(/\d+(?:[.,]\d+)?\s*[%％]/g)
      ?.map((n) => n.replace(/\s/g, "").replace("％", "%")) || [];
  const evidence = metrics(
    doc.sources.map((x) => [x.title, facts(x)].join(" ")).join("\n"),
  );
  const check = [
    ...new Set(metrics(doc.text).filter((v) => !evidence.includes(v))),
  ];
  const used = extract(doc.text, doc.sources);
  const missing = extract(doc.job, doc.sources).filter(
    (k) => !used.includes(k),
  );
  return { count, bytes, repeats, check, missing };
}
export function ReviewDraft({
  doc,
  en,
  update,
}: {
  doc: Doc;
  en: boolean;
  update: (value: Doc) => void;
}) {
  const { count, bytes, repeats, check, missing } = inspectDraft(doc);
  const size = doc.byteLimit ? bytes : count;
  const exceeded = doc.limit && size > doc.limit ? size - doc.limit : 0;
  const unit = doc.byteLimit ? "B" : en ? " characters" : "자";
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        <label>
          {en ? "Length limit" : "분량 제한"}
          <input
            type="number"
            min="1"
            max="100000"
            placeholder={en ? "No limit" : "제한 없음"}
            value={doc.limit ?? ""}
            onChange={(e) =>
              update({
                ...doc,
                limit:
                  Math.min(100000, Math.max(0, Math.floor(+e.target.value))) ||
                  undefined,
              })
            }
          />
        </label>
        <label>
          {en ? "Count by" : "계산 기준"}
          <select
            value={doc.byteLimit ? "bytes" : "chars"}
            onChange={(e) =>
              update({ ...doc, byteLimit: e.target.value === "bytes" })
            }
          >
            <option value="chars">
              {en ? "Characters including spaces" : "공백 포함 글자 수"}
            </option>
            <option value="bytes">UTF-8 bytes</option>
          </select>
        </label>
      </div>
      <section className="review">
        <div className="bar">
          <b>
            {size}
            {doc.limit ? " / " + doc.limit : ""}
            {unit}
          </b>
          <span>
            {doc.byteLimit ? count + (en ? " characters" : "자") : bytes + " B"}
          </span>
        </div>
        {!!exceeded && (
          <p role="alert" className="text-red-700">
            {exceeded}
            {unit}
            {en ? " over limit" : " 초과"}
          </p>
        )}
        {check.length > 0 && (
          <p>
            {en
              ? "Verify percentages absent from sources"
              : "경험 원문에 없는 비율을 확인하세요"}{" "}
            · {check.join(", ")}
          </p>
        )}
        {repeats.length > 0 && (
          <p>
            {en ? "Repeated lines" : "반복된 문장"} · {repeats.join(" / ")}
          </p>
        )}
        {missing.length > 0 && (
          <small>
            {en ? "Job keywords absent from draft" : "초안에 없는 공고 키워드"}{" "}
            · {missing.join(", ")}
          </small>
        )}
      </section>
      <button
        onClick={() => {
          const link = document.createElement("a");
          link.download = doc.title + ".txt";
          link.href = URL.createObjectURL(
            new Blob([doc.text], { type: "text/plain;charset=utf-8" }),
          );
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }}
      >
        {en ? "Download TXT" : "텍스트 다운로드"}
      </button>
    </>
  );
}
