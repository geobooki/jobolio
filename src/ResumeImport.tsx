import { mask } from "./privacy";
import type { Data } from "./model";
import { useState } from "react";
import { FileUp } from "lucide-react";
import { extract, type Item } from "./model";

export async function read(file: File) {
  if (file.size > 5 * 1024 * 1024) throw Error();
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "txt") return file.text();
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (ext === "docx") {
    const { unzipSync, strFromU8 } = await import("fflate");
    const xml = unzipSync(bytes, {
      filter: (f) =>
        f.name === "word/document.xml" && f.originalSize < 8 * 1024 * 1024,
    })["word/document.xml"];
    if (!xml) throw Error();
    const tree = new DOMParser().parseFromString(
      strFromU8(xml),
      "application/xml",
    );
    return Array.from(tree.getElementsByTagNameNS("*", "p"), (p) =>
      Array.from(p.getElementsByTagNameNS("*", "t"), (t) => t.textContent).join(
        "",
      ),
    ).join("\n");
  }
  if (ext !== "pdf") throw Error();
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const task = pdf.getDocument({ data: bytes });
  try {
    const doc = await task.promise;
    if (doc.numPages > 25) throw Error();
    const lines = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      lines.push(
        content.items
          .map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : ""))
          .join(""),
      );
    }
    return lines.join("\n");
  } finally {
    await task.destroy();
  }
}

export function ResumeImport({
  en,
  open,
  profile,
}: {
  en: boolean;
  profile?: Data["profile"];
  open: (x: Item) => void;
}) {
  const [text, setText] = useState(""),
    [loading, setLoading] = useState(false),
    [failed, error] = useState(false);
  const parts = mask(text, profile)
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <details>
      <summary>
        <FileUp className="inline mr-2" />
        {en ? "Import resume" : "이력서 가져오기"}
      </summary>
      <small>
        {en
          ? "PDF, DOCX, TXT · up to 5 MB and 25 PDF pages. Read locally. Detected personal data is masked locally. Check for missed details."
          : "PDF, DOCX, TXT · 최대 5MB, PDF 25쪽. 기기에서만 읽어요. 감지한 개인정보를 자동으로 가려요. 누락된 정보가 없는지 확인하세요."}
      </small>
      <input
        aria-label={en ? "Resume file" : "이력서 파일"}
        type="file"
        accept=".pdf,.docx,.txt"
        disabled={loading}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          e.target.value = "";
          setLoading(true);
          error(false);
          setText("");
          try {
            const s = (await read(file)).trim();
            if (!s || s.length > 80000) throw Error();
            setText(mask(s, profile));
          } catch {
            error(true);
          } finally {
            setLoading(false);
          }
        }}
      />
      {loading && <p role="status">{en ? "Reading…" : "읽는 중…"}</p>}
      {failed && (
        <p role="alert">
          {en
            ? "Cannot read file. Paste the text below."
            : "파일을 읽지 못했어요. 스캔본이나 암호가 있는 문서는 아래에 텍스트를 붙여 넣어 주세요."}
        </p>
      )}
      <label>
        {en
          ? "Review text · separate entries with blank lines"
          : "내용 검토 · 경험 사이를 빈 줄로 구분하세요"}
        <textarea
          value={text}
          disabled={loading}
          maxLength={80000}
          onBlur={() => setText(mask(text, profile))}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      {parts.map((part, i) => {
        const [title, ...body] = part.split(/\r?\n/);
        const skills = extract(part).join(", ");
        return (
          <button
            className="row mt-3"
            key={i}
            onClick={() =>
              open({
                id: crypto.randomUUID(),
                title: title.slice(0, 100),
                notes:
                  body.length && title.length <= 100 ? body.join("\n") : part,
                answers: [],
                skills,
              })
            }
          >
            <span>
              {title.slice(0, 70)}
              <small>{skills}</small>
            </span>
            {en ? "Review & add" : "검토 후 추가"}
          </button>
        );
      })}
    </details>
  );
}
