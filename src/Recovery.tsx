import { useEffect, useState } from "react";
import { docSchema, type Doc } from "./model";
const prefix = "jobolio.pending.";
export function forget(id?: string) {
  try {
    for (const key of Object.keys(sessionStorage))
      if (id ? key === prefix + id : key.startsWith(prefix))
        sessionStorage.removeItem(key);
  } catch {
    return;
  }
}
export function Autosave({
  doc,
  previous,
  en,
}: {
  doc: Doc;
  previous?: Doc;
  en: boolean;
}) {
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (doc === previous) return;
    try {
      const copy = { ...doc, versions: undefined };
      sessionStorage.setItem(prefix + doc.id, JSON.stringify(copy));
    } catch {
      queueMicrotask(() => fail(true));
    }
  }, [doc, previous]);
  return (
    <small>
      {failed
        ? en
          ? "Autosave unavailable. Save manually."
          : "임시 저장 실패 · 직접 저장해 주세요."
        : doc === previous
          ? en
            ? "Saved"
            : "저장됨"
          : en
            ? "Draft kept in this tab. Save to record a version."
            : "이 탭에 임시 저장 중 · 버전을 남기려면 지원서를 저장하세요."}
    </small>
  );
}
export function Recovery({
  docs,
  open,
  en,
}: {
  docs: Doc[];
  open: (v: Doc) => void;
  en: boolean;
}) {
  const [items, set] = useState<Doc[]>([]);
  useEffect(() => {
    try {
      const drafts = Object.keys(sessionStorage)
        .filter((k) => k.startsWith(prefix))
        .flatMap((k) => {
          try {
            const parsed = docSchema.safeParse(
              JSON.parse(sessionStorage.getItem(k) || "null"),
            );
            return parsed.success ? [parsed.data] : [];
          } catch {
            return [];
          }
        });
      queueMicrotask(() => set(drafts));
    } catch {
      return;
    }
  }, []);
  if (!items.length) return null;
  return (
    <div className="review">
      <b>{en ? "Unsaved in this tab" : "이 탭의 임시 저장본"}</b>
      {items.map((item) => (
        <div key={item.id} className="bar mt-3">
          <button
            onClick={() =>
              open({
                ...item,
                versions: docs.find((d) => d.id === item.id)?.versions,
              })
            }
          >
            {en ? "Resume editing" : "이어서 작성"} · {item.title}
          </button>
          <button
            onClick={() => {
              if (
                confirm(
                  en ? "Discard temporary copy?" : "임시 저장본을 삭제할까요?",
                )
              ) {
                forget(item.id);
                set(items.filter((v) => v.id !== item.id));
              }
            }}
          >
            {en ? "Discard" : "임시본 삭제"}
          </button>
        </div>
      ))}
    </div>
  );
}
