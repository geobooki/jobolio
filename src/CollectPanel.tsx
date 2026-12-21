import { mask } from "./privacy";
import { useState } from "react";
import { read } from "./ResumeImport";
import { collect, type Paper } from "./collect";
import type { Data, Item } from "./model";
export function CollectPanel({
  d,
  en,
  save,
  open,
}: {
  d: Data;
  en: boolean;
  save: (v: Data) => void;
  open: (x: Item) => void;
}) {
  const [files, setFiles] = useState<Paper[]>([]),
    [useSaved, toggle] = useState(true),
    [list, setList] = useState<ReturnType<typeof collect>>([]),
    [picked, setPicked] = useState<string[]>([]),
    [status, show] = useState(""),
    [busy, setBusy] = useState(false);
  const t = (a: string, b: string) => (en ? b : a);
  function item(x: (typeof list)[number]): Item {
    return {
      title: x.title,
      notes: x.notes,
      skills: x.skills,
      answers: [],
      id: crypto.randomUUID(),
    };
  }
  function clear() {
    setList([]);
    setPicked([]);
    show("");
  }
  return (
    <details className="review">
      <summary>
        {t(
          "이전 지원서에서 경험 찾기",
          "Find experiences in past applications",
        )}
      </summary>
      <p className="my-3">
        {t(
          "기기에서만 분석해요. 감지한 개인정보를 자동으로 가려요. 개인정보와 실제로 하지 않은 일을 제외하고 선택하세요.",
          "Local analysis only. Detected personal data is masked. Check personal data and select only your own work.",
        )}
      </p>
      <label className="flex gap-2 items-center">
        <input
          type="checkbox"
          checked={useSaved}
          onChange={(e) => {
            clear();
            toggle(e.target.checked);
          }}
        />
        {t("저장한 지원서 포함", "Include saved applications")} ({d.docs.length}
        )
      </label>
      <label>
        {t("지원서 여러 개 선택", "Select past applications")} · PDF, DOCX, TXT
        (1–10)
        <input
          type="file"
          accept=".txt,.docx,.pdf"
          multiple
          disabled={busy}
          onChange={async (e) => {
            const selected = Array.from(e.target.files || []);
            clear();
            setFiles([]);
            if (selected.length > 10) {
              show(t("10개까지 선택하세요.", "Choose up to 10 files."));
              e.target.value = "";
              return;
            }
            setBusy(true);
            const papers: Paper[] = [];
            for (const file of selected) {
              try {
                const text = (await read(file)).trim();
                if (text && text.length <= 80000)
                  papers.push({
                    name: mask(file.name, d.profile),
                    text: mask(text, d.profile),
                  });
              } catch {
                continue;
              }
            }
            setFiles(papers);
            setBusy(false);
            if (papers.length !== selected.length)
              show(
                t("읽지 못한 파일 수 ", "Unreadable files ") +
                  (selected.length - papers.length),
              );
          }}
        />
      </label>
      <small>{files.map((f) => f.name).join(" · ")}</small>
      <button
        type="button"
        className="primary my-3"
        disabled={busy || (!files.length && (!useSaved || !d.docs.length))}
        onClick={() => {
          const candidates = collect(
            [
              ...files,
              ...(useSaved
                ? d.docs.map((x) => ({
                    name: mask(x.title, d.profile),
                    text: mask(x.text, d.profile),
                  }))
                : []),
            ],
            d.items,
          );
          setList(candidates);
          setPicked([]);
          show(
            candidates.length
              ? t("경험 후보 ", "Candidates ") +
                  candidates.length +
                  (candidates.length === 100
                    ? t(" · 표시 한도", " · display limit")
                    : "")
              : t(
                  "새로운 경험 문단을 찾지 못했어요.",
                  "No new experience passages found.",
                ),
          );
        }}
      >
        {busy
          ? t("읽는 중…", "Reading…")
          : t("경험 후보 찾기", "Find candidates")}
      </button>
      <p role="status">{status}</p>
      {list.map((x) => (
        <section className="card mt-3" key={x.notes}>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={picked.includes(x.notes)}
              onChange={(e) =>
                setPicked(
                  e.target.checked
                    ? [...picked, x.notes]
                    : picked.filter((v) => v !== x.notes),
                )
              }
            />
            {x.title}
          </label>
          <p>{x.notes}</p>
          <small>
            {x.skills} · {[...x.names].join(", ")}
          </small>
          <button onClick={() => open(item(x))}>
            {t("수정해서 등록", "Edit before saving")}
          </button>
        </section>
      ))}
      {!!list.length && (
        <button
          className="primary mt-3"
          disabled={!picked.length}
          onClick={() => {
            const fresh = collect(
              list
                .filter((x) => picked.includes(x.notes))
                .map((x) => ({ name: "", text: x.notes })),
              d.items,
            ).map(item);
            save({ ...d, items: [...fresh, ...d.items] });
            clear();
            show(t("등록한 경험 ", "Added ") + fresh.length);
          }}
        >
          {t("선택한 경험 저장", "Save selected")} ({picked.length})
        </button>
      )}
    </details>
  );
}
