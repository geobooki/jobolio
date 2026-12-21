import { useState, useRef, useEffect } from "react";
export function jobTitle(s: string) {
  const company = s.match(/^(?:기업명|회사명|Company)\s*[:：]\s*(.+)/im)?.[1];
  const role = s.match(
    /^(?:모집직무|모집분야|직무|포지션|Position|Role)\s*[:：]\s*(.+)/im,
  )?.[1];
  return (
    [company, role].filter(Boolean).join(" · ") ||
    s.trim().split("\n")[0].slice(0, 70)
  );
}
export function prompts(s: string, en: boolean) {
  const found = s
    .split("\n")
    .map((line) => line.trim())
    .filter(
      (line) => line.length > 5 && /(\?|？|주세요\.?$|시오\.?$)/.test(line),
    );
  return [
    ...new Set([
      ...found,
      ...(en
        ? [
            "Why this role?",
            "Describe a challenge you solved.",
            "How did you contribute to a team?",
          ]
        : [
            "지원 동기와 입사 후 목표를 설명해 주세요.",
            "직무 관련 문제를 해결한 경험을 소개해 주세요.",
            "협업 과정에서 맡은 역할을 설명해 주세요.",
          ]),
    ]),
  ].slice(0, 6);
}
export function Posting({
  en,
  apply,
  hasJob,
}: {
  en: boolean;
  apply: (title: string, job: string, url: string, partial: boolean) => void;
  hasJob: boolean;
}) {
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const [url, U] = useState(""),
    [state, S] = useState("");
  return (
    <section className="review">
      <label>
        {en ? "Import a Korean job posting" : "국내 공고 링크로 가져오기"}
        <small>
          {en
            ? "Wanted, Saramin or JobKorea · public listings only"
            : "원티드 · 사람인 · 잡코리아의 공개 공고 상세 링크"}
        </small>
        <input
          value={url}
          type="url"
          placeholder="https://…"
          disabled={state === "loading"}
          onChange={(e) => {
            U(e.target.value);
            S("");
          }}
        />
      </label>
      <button
        className="mt-3"
        disabled={!url.trim() || state === "loading"}
        onClick={async () => {
          if (
            hasJob &&
            !confirm(
              en ? "Replace the entered posting?" : "입력한 공고를 교체할까요?",
            )
          )
            return;
          S("loading");
          try {
            const controller = new AbortController();
            pending.current = controller;
            const r = await fetch("/api/job", {
              signal: controller.signal,
              method: "POST",
              body: url.trim(),
            });
            if (!r.ok) throw Error();
            const data = await r.json();
            if (!controller.signal.aborted)
              apply(data.title, data.job, data.url, !!data.partial);
            S(data.partial ? "partial" : "ok");
          } catch {
            S("error");
          }
        }}
      >
        {state === "loading"
          ? en
            ? "Loading…"
            : "불러오는 중…"
          : en
            ? "Import posting"
            : "공고 불러오기"}
      </button>
      {state === "error" && (
        <p role="alert">
          {en
            ? "Unavailable. Choose Paste text to enter the job description."
            : "공고를 읽을 수 없어요. 공고 붙여넣기를 선택하고 본문을 붙여 넣으면 제목과 키워드를 추출해요."}
        </p>
      )}
    </section>
  );
}
