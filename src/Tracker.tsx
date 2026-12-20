import { useState } from "react";
import { type Doc } from "./model";
export function countdown(date: string, now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const difference = (Date.parse(date + "T00:00:00Z") - today) / 86400000;
  return difference === 0
    ? "D-Day"
    : difference > 0
      ? "D-" + difference
      : "D+" + Math.abs(difference);
}
export function Schedule({
  doc,
  en,
  change,
}: {
  doc: Doc;
  en: boolean;
  change: (v: Doc) => void;
}) {
  return (
    <details>
      <summary>
        {en ? "Dates & notes" : "일정 및 메모"}{" "}
        {doc.deadline && " · " + doc.deadline}
      </summary>
      <div className="grid md:grid-cols-2 gap-4 my-4">
        <label>
          {en ? "Application deadline" : "지원 마감일"}
          <input
            type="date"
            value={doc.deadline ?? ""}
            onChange={(e) => change({ ...doc, deadline: e.target.value })}
          />
        </label>
        <label>
          {en ? "Interview (local time)" : "면접 일정 (현지 시각)"}
          <input
            type="datetime-local"
            value={doc.interviewAt ?? ""}
            onChange={(e) => change({ ...doc, interviewAt: e.target.value })}
          />
        </label>
      </div>
      <label>
        {en ? "Private notes" : "지원 메모"}
        <textarea
          maxLength={3000}
          value={doc.memo ?? ""}
          onChange={(e) => change({ ...doc, memo: e.target.value })}
        />
      </label>
    </details>
  );
}
export function Tracker({
  docs,
  stages,
  en,
  render,
}: {
  docs: Doc[];
  stages: string[];
  en: boolean;
  render: (x: Doc) => React.ReactNode;
}) {
  const [filter, setFilter] = useState(-1),
    [q, setQ] = useState(""),
    [sort, setSort] = useState(false);
  const visible = docs.filter(
    (d) =>
      (filter === -1 || d.stage === filter) &&
      [d.title, d.question, d.target?.role, d.target?.region]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  if (sort)
    visible.sort((a, b) =>
      (a.deadline || "z").localeCompare(b.deadline || "z"),
    );
  if (!docs.length) return null;
  return (
    <>
      <div className="grid gap-3 md:grid-cols-3">
        <label>
          {en ? "Search applications" : "지원서 검색"}
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          {en ? "Filter by stage" : "상태 필터"}
          <select
            value={filter}
            onChange={(e) => setFilter(Number(e.target.value))}
          >
            <option value="-1">
              {en ? "All" : "전체"} ({docs.length})
            </option>
            {stages.map((s, i) => (
              <option key={i} value={i}>
                {s} ({docs.filter((d) => d.stage === i).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          {en ? "Sort" : "정렬"}
          <select
            value={sort ? "date" : "recent"}
            onChange={(e) => setSort(e.target.value === "date")}
          >
            <option value="recent">
              {en ? "Recently saved" : "최근 저장순"}
            </option>
            <option value="date">{en ? "Deadline first" : "마감일순"}</option>
          </select>
        </label>
      </div>
      {visible.length ? (
        visible.map(render)
      ) : (
        <p>
          {en ? "No matching applications." : "조건에 맞는 지원서가 없어요."}
        </p>
      )}
    </>
  );
}
