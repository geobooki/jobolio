import type { Doc } from "./model";

export function recordVersion(draft: Doc, docs: Doc[], now = Date.now()) {
  const last = docs.find((d) => d.id === draft.id);
  const versions = last?.versions?.length
    ? last.versions
    : last
      ? [{ text: last.text, savedAt: null }]
      : [];
  const history =
    last?.text === draft.text
      ? versions
      : [...versions, { text: draft.text, savedAt: now }];
  return [
    { ...draft, versions: history },
    ...docs.filter((d) => d.id !== draft.id),
  ];
}

export function Versions({
  doc,
  en,
  restore,
}: {
  doc: Doc;
  en: boolean;
  restore: (text: string) => void;
}) {
  const versions = doc.versions ?? [];
  if (!versions.length) return null;
  return (
    <details>
      <summary>
        {en ? "Version history" : "버전 기록"} ({versions.length})
      </summary>
      <small>
        {en
          ? "Save after restoring to create a new version."
          : "이전 내용을 불러온 뒤 저장하면 새 버전이 생겨요."}
      </small>
      {versions
        .map(({ text, savedAt }, i) => (
          <details className="my-3" key={i}>
            <summary>
              v{i + 1} ·{" "}
              {savedAt === null
                ? en
                  ? "Original"
                  : "기존 문서"
                : new Date(savedAt).toLocaleString(en ? "en-US" : "ko-KR")}
            </summary>
            <p className="my-3">{text}</p>
            <button
              disabled={doc.text === text}
              onClick={() => {
                if (
                  doc.text === versions.at(-1)?.text ||
                  confirm(
                    en
                      ? "Replace unsaved changes?"
                      : "저장하지 않은 내용을 덮어쓸까요?",
                  )
                )
                  restore(text);
              }}
            >
              {en ? "Load version" : "버전 불러오기"} v{i + 1}
            </button>
          </details>
        ))
        .reverse()}
    </details>
  );
}
