"use client";
import { Period } from "./Period";
import { Suggestions, AnswerChoices } from "./Suggestions";
import { CollectPanel } from "./CollectPanel";
import { Posting, jobTitle, prompts } from "./Posting";
import { routes } from "./routes";
import { Autosave, Recovery, forget } from "./Recovery";
import { Tracker, Schedule, countdown } from "./Tracker";
import { ReviewDraft } from "./ReviewDraft";
import { JobReview } from "./JobReview";
import { ResumeImport } from "./ResumeImport";
import { Glyph } from "./Glyph";
import { Profile, profileBlock } from "./Profile";
import { ExperienceDetails } from "./ExperienceDetails";
import { experienceSummary } from "./model";
import {
  Preferences,
  Location,
  defaultMarket,
  locations,
  targetLabel,
} from "./Preferences";
import { roleLabel } from "./RoleSelect";
import { Versions, recordVersion } from "./versions";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Plus,
  Globe2,
  ChevronRight,
  FileText,
  Check,
  Trash2,
} from "lucide-react";
import {
  empty,
  schema,
  type Data,
  type Item,
  type Doc,
  sample,
  tags,
  extract,
  rank,
  facts,
  questions,
} from "./model";
import { cloud, backup, generate } from "./cloud";
const id = () => crypto.randomUUID();
const fresh = (): Item => ({
  id: id(),
  title: "",
  notes: "",
  skills: "",
  answers: [],
});
const key = "jobolio.v1";
export default function Workspace({
  live,
  initial = 0,
}: {
  live: boolean;
  initial?: number;
}) {
  const [d, set] = useState<Data>(empty),
    [en, english] = useState(false),
    [p, page] = useState(initial),
    [ready, setReady] = useState(false),
    [edit, E] = useState<Item>(),
    [doc, D] = useState<Doc>(),
    [focus, F] = useState(""),
    [busy, B] = useState(false);
  const [source, setSource] = useState("paste");
  const [partial, setPartial] = useState(false);
  const [sourceURL, setURL] = useState("");
  const [question, setQuestion] = useState("");
  const [job, J] = useState(""),
    [title, T] = useState(""),
    [keys, K] = useState(""),
    [picked, P] = useState<string[]>([]),
    [kind, H] = useState("Resume"),
    [lang, L] = useState("en"),
    [market, M] = useState("US"),
    [answer, setAnswer] = useState(""),
    [q, Q] = useState(""),
    [deep, G] = useState(false);
  const t = (a: string, b: string) => (en ? b : a);
  const nav = en
    ? [
        "Home",
        "Experiences",
        "AI interview",
        "Job matching",
        "Applications",
        "Preferences",
        "Profile",
      ]
    : [
        "홈",
        "경험 보관함",
        "AI 인터뷰",
        "공고 매칭",
        "지원서 관리",
        "환경 설정",
        "내 프로필",
      ];
  const stages = en
    ? ["Draft", "Applied", "Interview", "Offer", "Rejected"]
    : ["작성 중", "지원 완료", "면접", "합격", "불합격"];
  function save(v: Data) {
    localStorage.setItem(key, JSON.stringify(v));
    set(v);
  }
  const [region, setRegion] = useState("");
  const target = { role: d.role, level: d.level, region };
  function defaults(v: Data) {
    setRegion(v.region || "");
    M(defaultMarket(v));
    H(defaultMarket(v) === "KR" ? "자기소개서" : "Resume");
    L(v.language);
  }
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const v = schema.parse(
          JSON.parse(localStorage.getItem(key) || "null") || empty,
        );
        set(v);
        defaults(v);
        english(localStorage.getItem("locale") === "en");
      } catch {
        alert("저장 데이터 확인 필요 / Check local storage");
      } finally {
        setReady(true);
      }
    });
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "ko";
  }, [en]);
  useEffect(() => {
    const back = () => {
      const i = routes.indexOf(location.pathname);
      if (i >= 0) show(i);
    };
    const sync = (event: StorageEvent) => {
      if (event.key === key) {
        const data = schema.safeParse(
          JSON.parse(event.newValue || "null") || empty,
        );
        if (data.success) set(data.data);
      }
    };
    window.addEventListener("popstate", back);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const tabTitle = nav[p] + " | Jobolio";
  useEffect(() => {
    document.title = tabTitle;
  }, [tabTitle]);
  function link(n: number, action = () => go(n)) {
    return {
      href: routes[n],
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (
          event.button ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        action();
      },
    };
  }
  function go(n: number) {
    if (location.pathname !== routes[n])
      window.history.pushState(null, "", routes[n]);
    show(n);
  }
  function show(n: number) {
    setAnswer("");
    page(n);
    E(undefined);
    D(undefined);
    Q("");
    F("");
    G(false);
    window.scrollTo(0, 0);
  }
  function start(x: Item, n = 1, f = "") {
    go(n);
    E(x);
    F(f);
  }
  async function run(fn: () => Promise<void>) {
    B(true);
    try {
      await fn();
    } catch {
      alert(
        t(
          "설정, 로그인 또는 저장 공간을 확인해 주세요.",
          "Check settings, login or storage.",
        ),
      );
    } finally {
      B(false);
    }
  }
  const keep = (x: Item) =>
    save({ ...d, items: [x, ...d.items.filter((a) => a.id !== x.id)] });
  const matches = rank(tags(keys), d.items);
  const selected = matches
    .filter((m) => picked.includes(m.x.id))
    .map((m) => m.x);
  const intl = d.interview === "en";
  const index = edit?.answers.length || 0;
  const prompt =
    q ||
    (focus
      ? (intl
          ? "What did you do with "
          : "이 역량을 활용한 구체적인 사례가 있나요? ") + focus
      : index === 0 && d.level === "entry"
        ? intl
          ? "What problem did you tackle in a project, class or internship?"
          : "프로젝트, 수업, 인턴 등에서 어떤 문제를 해결했나요?"
        : index === 0 && d.level === "experienced"
          ? intl
            ? "What business problem were you responsible for and what was the goal?"
            : "담당 업무에서 책임진 문제와 성과 목표는 무엇이었나요?"
          : questions[+intl][index]);
  function answered(x: Item, a: string): Item {
    return {
      ...x,
      answers: [...x.answers, a],
      prompts: [
        ...x.answers.map((_, i) => x.prompts?.[i] || questions[+intl][i] || ""),
        prompt || "",
      ],
    };
  }
  const field = (
    label: string,
    value: string,
    change: (s: string) => void,
    multi = false,
    required = false,
  ) => (
    <label>
      {label}
      {multi ? (
        <textarea
          required={required}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      ) : (
        <input
          required={required}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      )}
    </label>
  );
  const select = (
    label: string,
    value: string,
    options: string[],
    change: (s: string) => void,
    labels = options,
  ) => (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((o, i) => (
          <option key={o} value={o}>
            {labels[i]}
          </option>
        ))}
      </select>
    </label>
  );
  const languages = ["한국어", "English"];
  function analyze(s: string) {
    const found = extract(s, d.items);
    K(found.join(", "));
    P(
      rank(found, d.items)
        .filter((m) => m.hits.length)
        .map((m) => m.x.id),
    );
  }
  const rows = (items: Item[]) =>
    items.map((x) => (
      <button key={x.id} className="row" onClick={() => start(x)}>
        <FileText />
        <span>
          {x.title}
          <small>
            {[experienceSummary(x, en), x.skills].filter(Boolean).join(" · ")}
          </small>
        </span>
        <ChevronRight />
      </button>
    ));
  const add = (
    <button className="primary" onClick={() => start(fresh())}>
      <Plus />
      {t("경험 추가", "Add experience")}
    </button>
  );
  return (
    <div className="shell">
      <aside>
        <a className="logo" {...link(0)}>
          <i aria-hidden />
          Jobolio
        </a>
        <nav>
          {nav.map((v, i) => {
            return (
              <a
                key={i}
                className={p === i ? "active" : ""}
                aria-current={p === i ? "page" : undefined}
                {...link(i)}
              >
                <Glyph index={i} />
                {v}
              </a>
            );
          })}
        </nav>
        <small className="bottom">
          {live ? "AI · Live" : "AI · Mock"} ·{" "}
          {t("이 기기에 저장", "Local storage")}
        </small>
      </aside>
      <main>
        <header>
          <b>{nav[p]}</b>
          <button
            className="locale"
            title={en ? "한국어로 전환" : "Switch to English"}
            onClick={() => {
              localStorage.setItem("locale", en ? "ko" : "en");
              english(!en);
            }}
          >
            <Globe2 aria-hidden />
            {en ? "English" : "한국어"}
          </button>
        </header>
        <fieldset disabled={busy}>
          <div className="content">
            {p === 0 && (
              <>
                <section className="hero">
                  <div className="eyebrow">
                    <Glyph index={7} /> JOBOLIO WORKSPACE
                  </div>
                  <h1>
                    {t("내 경험으로 만드는", "Your experience,")}
                    <br />
                    {t("맞춤 지원서", "tailored to each job")}
                  </h1>
                  <p>
                    {t(
                      "경험을 정리하고, 공고에 꼭 맞는 강점을 찾아보세요.",
                      "Turn your stories into a tailored application.",
                    )}
                  </p>
                  <a className="primary" {...link(5)}>
                    {roleLabel(d.role, en) ||
                      t("지원 방향 설정하기", "Set preferences")}
                    <ArrowRight />
                  </a>
                </section>
                <h2>{t("빠른 시작", "Quick start")}</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {[1, 2, 3].map((glyph, i) => (
                    <a
                      className={"card action a" + i}
                      key={i}
                      {...link(i + 1, () =>
                        i === 2 ? go(3) : start(fresh(), i + 1),
                      )}
                    >
                      <i>
                        <Glyph index={glyph} />
                      </i>
                      <ArrowRight />
                      <strong>
                        {
                          [
                            t("경험 기록하기", "Add experience"),
                            nav[2],
                            nav[3],
                          ][i]
                        }
                      </strong>
                      <small>
                        {
                          [
                            t(
                              "프로젝트와 스킬을 한곳에",
                              "Organize projects and skills",
                            ),
                            t(
                              "질문에 답하며 경험 구체화",
                              "Uncover details with questions",
                            ),
                            t(
                              "채용 요건과 내 경험 비교",
                              "Find evidence for job requirements",
                            ),
                          ][i]
                        }
                      </small>
                    </a>
                  ))}
                </div>
                <div className="bar">
                  <h2>
                    {t("최근 경험", "Recent experiences")}{" "}
                    <em>{d.items.length}</em>
                  </h2>
                  <button onClick={() => go(1)}>
                    {t("전체 보기", "View all")}
                    <ChevronRight />
                  </button>
                </div>
                <section className="card">
                  {d.items.length ? (
                    rows(d.items.slice(0, 3))
                  ) : (
                    <div className="bar">
                      <p>
                        {t(
                          "아직 등록한 경험이 없어요. 예시로 시작해 볼까요?",
                          "Start with a sample experience.",
                        )}
                      </p>
                      <button onClick={() => start({ ...sample, id: id() })}>
                        {t("예시 불러오기", "Try example")}
                        <ArrowRight />
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
            {p > 0 && (
              <div className="bar">
                <h2>{nav[p]}</h2>
                {p === 1 && !edit && add}
              </div>
            )}
            {p === 1 && (
              <section
                className="card"
                style={edit ? { display: "none" } : undefined}
              >
                <CollectPanel
                  d={d}
                  en={en}
                  save={save}
                  open={(x) => start(x)}
                />
                <ResumeImport
                  profile={d.profile}
                  en={en}
                  open={(x) => start(x)}
                />
              </section>
            )}
            {(p === 1 || p === 2) && !edit && (
              <>
                <section className="card">
                  {p === 2 && (
                    <button
                      className="primary"
                      onClick={() => start(fresh(), 2)}
                    >
                      {t("새 인터뷰 시작", "New interview")}
                    </button>
                  )}
                  {d.items.map((x) => (
                    <button
                      className="row"
                      key={x.id}
                      onClick={() => start(x, p)}
                    >
                      <Glyph index={1} />
                      <span>
                        {x.title}
                        <small>
                          {[experienceSummary(x, en), x.skills]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                  {!d.items.length && (
                    <p>
                      {t(
                        "새 경험을 추가해 주세요.",
                        "Add your first experience.",
                      )}
                    </p>
                  )}
                </section>
              </>
            )}
            {edit && (
              <form
                className="card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    !edit.title.trim() ||
                    (edit.start && edit.end && edit.start > edit.end)
                  )
                    return;
                  if (focus && !answer.trim() && !edit.notes.trim()) return;
                  keep(answer.trim() ? answered(edit, answer.trim()) : edit);
                  if (focus) {
                    P([...picked, edit.id]);
                    go(3);
                  } else go(1);
                }}
              >
                <Suggestions d={d} x={edit} en={en} change={E} />
                <details>
                  <summary>
                    {edit.title || t("제목 직접 입력", "Enter a custom title")}
                  </summary>
                  {field(
                    t("경험 제목", "Experience title"),
                    edit.title,
                    (s) => E({ ...edit, title: s }),
                    false,
                    true,
                  )}
                </details>
                <Period item={edit} en={en} change={E} />
                <details>
                  <summary>
                    {t(
                      "소속 · 담당 업무 직접 입력",
                      "Enter organization & responsibilities",
                    )}
                  </summary>
                  <ExperienceDetails item={edit} en={en} change={E} />
                </details>
                <details open={!!edit.notes}>
                  <summary>
                    {t(
                      "경험 설명 · 스킬 직접 수정",
                      "Edit description & skills",
                    )}
                  </summary>{" "}
                  {field(
                    t("경험 설명", "Description"),
                    edit.notes,
                    (s) => E({ ...edit, notes: s }),
                    true,
                  )}
                  {field(
                    t("스킬 (쉼표로 구분)", "Skills (comma separated)"),
                    edit.skills,
                    (s) => E({ ...edit, skills: s }),
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      E({
                        ...edit,
                        skills: tags(
                          [edit.skills, ...extract(facts(edit))].join(","),
                        ).join(", "),
                      })
                    }
                  >
                    <Glyph index={7} />
                    {t("스킬 추출", "Extract skills")}
                  </button>
                </details>
                {edit.answers.map((a, i) => (
                  <details key={i}>
                    <summary>{a || t("건너뛴 답변", "Skipped answer")}</summary>
                    {field(
                      edit.prompts?.[i] ||
                        questions[+intl][i] ||
                        t("추가 답변", "More details"),
                      a,
                      (s) =>
                        E({
                          ...edit,
                          answers: edit.answers.map((v, j) =>
                            j === i ? s : v,
                          ),
                        }),
                    )}
                  </details>
                ))}
                {p === 1 ? (
                  <button type="button" onClick={() => start(edit, 2)}>
                    <Glyph index={2} />
                    {t("AI 인터뷰 시작", "Start AI interview")}
                  </button>
                ) : (
                  <>
                    <p>
                      {live
                        ? t(
                            "AI 질문 요청 시 감지한 개인정보를 가린 뒤 경험을 OpenAI로 보냅니다.",
                            "Detected personal data is masked before sending this experience to OpenAI.",
                          )
                        : t(
                            "연습 모드 · 기본 질문으로 진행해요.",
                            "Practice mode · guided questions",
                          )}
                    </p>
                    {live && (
                      <button
                        type="button"
                        onClick={() =>
                          run(async () =>
                            Q(
                              await generate(
                                "ask",
                                {
                                  preferencesOnly: targetLabel(d, intl),
                                  edit,
                                  focus,
                                  language: d.interview,
                                },
                                d.profile,
                              ),
                            ),
                          )
                        }
                      >
                        + {t("AI 후속 질문 받기", "Ask AI for a follow-up")}
                      </button>
                    )}
                    {prompt && (focus || q || deep || index < 3) ? (
                      <div className="question" key={index}>
                        <b>{prompt}</b>
                        {!focus && !q && (
                          <AnswerChoices
                            index={index}
                            answer={answer}
                            change={setAnswer}
                            en={intl}
                          />
                        )}
                        <details open={!!(focus || q)}>
                          <summary>
                            {t("답변 직접 작성", "Write your own answer")}
                          </summary>
                          <textarea
                            aria-label="Answer"
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                          />
                        </details>
                        <div className="bar">
                          {[true, false].map((skip) => (
                            <button
                              type="button"
                              key={String(skip)}
                              onClick={(event) => {
                                if (
                                  focus &&
                                  !skip &&
                                  !event.currentTarget.form?.reportValidity()
                                )
                                  return;
                                const a = skip ? "" : answer.trim();
                                if (!skip && !a) return;
                                const next = answered(edit, a);
                                if (focus) {
                                  if (!skip) {
                                    if (
                                      !edit.title.trim() ||
                                      (edit.start &&
                                        edit.end &&
                                        edit.start > edit.end)
                                    )
                                      return;
                                    keep(next);
                                    P([...picked, edit.id]);
                                  }
                                  go(3);
                                  return;
                                }
                                E(next);
                                Q("");
                                setAnswer("");
                              }}
                            >
                              {skip
                                ? t("건너뛰기", "Skip")
                                : t("답변 추가", "Add answer")}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : index < 5 ? (
                      <button type="button" onClick={() => G(true)}>
                        {t("심층 질문 계속하기", "Go deeper")}
                      </button>
                    ) : null}
                  </>
                )}
                <div className="bar">
                  <button disabled={!edit.title.trim()} className="primary">
                    {t("저장", "Save")}
                  </button>
                  {!edit.title.trim() && (
                    <small>
                      {t(
                        "경험 유형을 선택하거나 제목을 입력하세요.",
                        "Choose a type or enter a title.",
                      )}
                    </small>
                  )}
                  <button type="button" onClick={() => go(1)}>
                    {t("취소", "Cancel")}
                  </button>
                  {d.items.some((x) => x.id === edit.id) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            t(
                              "저장된 지원서 사본은 유지됩니다. 삭제할까요?",
                              "Saved documents keep their copies. Delete?",
                            ),
                          )
                        ) {
                          save({
                            ...d,
                            items: d.items.filter((x) => x.id !== edit.id),
                          });
                          go(1);
                        }
                      }}
                    >
                      <Trash2 />
                    </button>
                  )}
                </div>
              </form>
            )}
            {p === 3 && (
              <section className="card">
                {d.role && <p>{targetLabel(target, en)}</p>}
                <div className="choices">
                  {[
                    ["paste", t("공고 붙여넣기", "Paste text")],
                    ["link", t("링크로 가져오기", "Import link")],
                    ...(d.docs.length
                      ? [["saved", t("이전 공고", "Saved jobs")]]
                      : []),
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      aria-pressed={source === key}
                      onClick={() => setSource(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {source === "saved" &&
                  d.docs.map((x) => (
                    <button
                      className="row"
                      key={x.id}
                      onClick={() => {
                        if (
                          job.trim() &&
                          !confirm(
                            t(
                              "입력한 공고를 교체할까요?",
                              "Replace the entered posting?",
                            ),
                          )
                        )
                          return;
                        J(x.job);
                        T(x.title);
                        setURL("");
                        setQuestion(x.question || "");
                        M(x.market);
                        H(x.kind);
                        L(x.language || (x.market === "KR" ? "ko" : "en"));
                        setRegion(x.target?.region || "");
                        analyze(x.job);
                        setSource("paste");
                      }}
                    >
                      {x.title} · {x.kind}
                    </button>
                  ))}
                {source === "link" && (
                  <Posting
                    en={en}
                    hasJob={!!job.trim()}
                    apply={(name, body, url, incomplete) => {
                      setPartial(incomplete);
                      setSource("paste");
                      T(name);
                      J(body);
                      setURL(url);
                      setQuestion("");
                      analyze(body);
                      M("KR");
                      H("자기소개서");
                      if (!locations("KR").includes(region)) setRegion("");
                    }}
                  />
                )}
                {source !== "paste" && job.trim() && (
                  <p>
                    {t("현재 공고", "Current job")} · {title}
                  </p>
                )}
                {sourceURL && partial && (
                  <p role="status">
                    {t(
                      "요약만 불러왔어요. 원문에서 누락된 요건을 확인하세요.",
                      "Summary only. Check the original.",
                    )}
                  </p>
                )}
                {sourceURL && (
                  <a href={sourceURL} target="_blank" rel="noreferrer">
                    {t("원본 공고 열기", "View posting")}
                  </a>
                )}
                {source === "paste" &&
                  field(
                    t("채용공고 붙여넣기", "Paste job description"),
                    job,
                    (s) => {
                      if (!title || title === jobTitle(job)) T(jobTitle(s));
                      J(s);
                      if (!s.trim()) {
                        setQuestion("");
                        setURL("");
                      }
                      analyze(s);
                    },
                    true,
                  )}
                <details>
                  <summary>
                    {title && title + " · "}
                    {t("제목 직접 수정", "Edit title")}
                  </summary>
                  {field(t("회사 · 직무", "Company · role"), title, T)}
                </details>
                <details>
                  <summary>{t("키워드 직접 수정", "Edit keywords")}</summary>{" "}
                  {field(
                    t(
                      "추출한 키워드 · 쉼표로 수정 가능",
                      "Keywords · edit with commas",
                    ),
                    keys,
                    (s) => {
                      K(s);
                      P(
                        rank(tags(s), d.items)
                          .filter((m) => m.hits.length)
                          .map((m) => m.x.id),
                      );
                    },
                  )}
                </details>
                <JobReview en={en} job={job} keys={keys} items={selected} />
                <h3>{t("경험 선택", "Select experiences")}</h3>
                {matches.map(({ x, hits }) => (
                  <label key={x.id} className="row">
                    <input
                      type="checkbox"
                      checked={picked.includes(x.id)}
                      onChange={(e) =>
                        P(
                          e.target.checked
                            ? [...picked, x.id]
                            : picked.filter((a) => a !== x.id),
                        )
                      }
                    />
                    <span>
                      {x.title}
                      <small>{experienceSummary(x, en)}</small>
                      <small>{hits.join(" · ") || "—"}</small>
                    </span>
                  </label>
                ))}
                {!matches.length && add}
                {tags(keys)
                  .filter((k) => !matches.some((m) => m.hits.includes(k)))
                  .map((k) => (
                    <button
                      key={k}
                      onClick={() => start({ ...fresh(), title: k }, 2, k)}
                    >
                      <Plus />
                      {k} · {t("관련 경험 인터뷰", "Explore missing evidence")}
                    </button>
                  ))}
                <div className="grid gap-4 md:grid-cols-3">
                  {select(
                    t("지원 지역", "Market"),
                    market,
                    ["KR", "US", "Global"],
                    (s) => {
                      M(s);
                      H(s === "KR" ? "자기소개서" : "Resume");
                      if (!locations(s).includes(region)) setRegion("");
                    },
                  )}
                  {select(
                    t("문서 유형", "Format"),
                    kind,
                    ["자기소개서", "경력기술서", "Resume", "Cover Letter"],
                    H,
                  )}
                  {select(
                    t("작성 언어", "Document language"),
                    lang,
                    ["ko", "en"],
                    L,
                    languages,
                  )}
                </div>
                {kind === "자기소개서" && (
                  <div className="choices">
                    {prompts(job, lang === "en").map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={question === v}
                        onClick={() => setQuestion(question === v ? "" : v)}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
                {kind === "자기소개서" && (
                  <details>
                    <summary>
                      {t("문항 직접 입력", "Custom question")}
                      {question && " · " + question}
                    </summary>
                    {field(
                      t(
                        "자기소개서 문항 (선택)",
                        "Application question (optional)",
                      ),
                      question,
                      setQuestion,
                      true,
                    )}
                  </details>
                )}
                <Location
                  market={market}
                  value={region}
                  change={setRegion}
                  en={en}
                />
                <p>
                  {live
                    ? t(
                        "감지한 개인정보를 가린 뒤 공고와 경험을 OpenAI로 보냅니다. 생성 후 사실을 확인하세요.",
                        "Detected personal data is masked before sending the job and experiences to OpenAI. Review all claims.",
                      )
                    : t(
                        "연습 모드에서는 원문을 그대로 배치해요. 번역은 제공하지 않아요.",
                        "Practice mode preserves source text without translation.",
                      )}
                </p>
                <button
                  className="primary"
                  disabled={!title.trim() || !job.trim() || !selected.length}
                  onClick={() =>
                    run(async () => {
                      const promptQuestion =
                        kind === "자기소개서" ? question.trim() : "";
                      const bullet = kind === "Resume" || kind === "경력기술서";
                      const text = live
                        ? await generate(
                            "write",
                            {
                              question: promptQuestion,
                              preferencesOnly: targetLabel(
                                target,
                                lang === "en",
                              ),
                              job,
                              title,
                              kind,
                              market,
                              language: lang,
                              experiences: selected,
                            },
                            d.profile,
                          )
                        : [
                            title,
                            d.level
                              ? targetLabel(
                                  { ...target, region: "" },
                                  lang === "en",
                                )
                              : "",
                            bullet
                              ? lang === "ko"
                                ? "관련 경험"
                                : "Relevant experience"
                              : lang === "ko"
                                ? "안녕하세요. " + title + "에 지원합니다."
                                : "Dear Hiring Team,\nI am applying for " +
                                  title +
                                  ".",
                            ...selected.map(
                              (x) =>
                                (bullet ? "• " : "") +
                                x.title +
                                "\n" +
                                [experienceSummary(x, lang === "en"), facts(x)]
                                  .filter(Boolean)
                                  .join("\n") +
                                (bullet ? "\n" + x.skills : ""),
                            ),
                            bullet
                              ? ""
                              : lang === "ko"
                                ? "감사합니다."
                                : "Thank you for your consideration.",
                          ]
                            .filter(Boolean)
                            .join("\n\n")
                            .trim();
                      go(4);
                      D({
                        id: id(),
                        text,
                        title,
                        kind,
                        market,
                        sources: selected,
                        question: promptQuestion,
                        language: lang,
                        target,
                        job,
                        stage: 0,
                      });
                    })
                  }
                >
                  <Glyph index={7} />
                  {t("지원서 초안 만들기", "Create draft")}
                </button>
              </section>
            )}
            {p === 4 &&
              (!doc ? (
                <section className="card">
                  <Recovery docs={d.docs} open={D} en={en} />
                  {!d.docs.length && (
                    <button onClick={() => go(3)}>
                      {nav[3]}
                      <ArrowRight />
                    </button>
                  )}
                  <Tracker
                    docs={d.docs}
                    stages={stages}
                    en={en}
                    render={(x) => (
                      <button key={x.id} className="row" onClick={() => D(x)}>
                        <FileText />
                        <span>
                          {x.title}
                          <small>
                            {x.market} · {x.kind}
                            {x.question && <small>{x.question}</small>}
                            {x.target && (
                              <small>{targetLabel(x.target, en)}</small>
                            )}
                          </small>
                        </span>
                        <span>
                          {stages[x.stage]}
                          {x.deadline && (
                            <small>
                              {x.deadline}{" "}
                              {x.stage === 0 && countdown(x.deadline)}
                            </small>
                          )}
                          {x.interviewAt && x.stage === 2 && (
                            <small>{x.interviewAt.replace("T", " ")}</small>
                          )}
                        </span>
                      </button>
                    )}
                  />
                </section>
              ) : (
                <section className="card">
                  <h3>
                    {doc.title} · {doc.kind}
                  </h3>
                  <Autosave
                    en={en}
                    doc={doc}
                    previous={d.docs.find((d) => d.id === doc.id)}
                  />
                  {doc.question && <p>{doc.question}</p>}
                  {doc.target && <p>{targetLabel(doc.target, en)}</p>}
                  {select(
                    t("지원 상태", "Stage"),
                    stages[doc.stage],
                    stages,
                    (s) => D({ ...doc, stage: stages.indexOf(s) }),
                  )}
                  <Schedule doc={doc} change={D} en={en} />
                  {d.profile &&
                    profileBlock(d.profile, doc.language === "en") && (
                      <details>
                        <summary>
                          {t("프로필 정보 추가", "Insert profile")}
                        </summary>
                        <p>{profileBlock(d.profile, doc.language === "en")}</p>
                        <button
                          disabled={doc.text.includes(
                            profileBlock(d.profile, doc.language === "en"),
                          )}
                          onClick={() =>
                            D({
                              ...doc,
                              text:
                                profileBlock(
                                  d.profile!,
                                  doc.language === "en",
                                ) +
                                "\n\n" +
                                doc.text,
                            })
                          }
                        >
                          {t("위 정보를 문서 앞에 추가", "Insert above draft")}
                        </button>
                      </details>
                    )}
                  <textarea
                    className="document"
                    aria-label="Draft"
                    value={doc.text}
                    onChange={(e) => D({ ...doc, text: e.target.value })}
                  />
                  <pre>{doc.text}</pre>
                  <Versions
                    doc={doc}
                    en={en}
                    restore={(text) => D({ ...doc, text })}
                  />
                  <ReviewDraft doc={doc} en={en} update={D} />
                  <details>
                    <summary>
                      {t("원본 공고 및 경험 확인", "Review job and sources")}
                    </summary>
                    <p>{doc.job}</p>
                    {doc.sources.map((x) => (
                      <p key={x.id}>
                        {[x.title, experienceSummary(x, en), facts(x)]
                          .filter(Boolean)
                          .join(" · ")}{" "}
                        · {x.skills}
                      </p>
                    ))}
                  </details>
                  <div className="bar">
                    <button
                      className="primary"
                      onClick={() => {
                        save({
                          ...d,
                          docs: recordVersion(doc, d.docs),
                        });
                        forget(doc.id);
                        go(4);
                      }}
                    >
                      {t("지원서 저장", "Save application")}
                    </button>
                    <button onClick={() => window.print()}>PDF</button>
                    <button
                      onClick={() => {
                        if (confirm(t("삭제할까요?", "Delete?"))) {
                          save({
                            ...d,
                            docs: d.docs.filter((v) => v.id !== doc.id),
                          });
                          forget(doc.id);
                          go(4);
                        }
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </section>
              ))}
            {ready && p === 6 && (
              <Profile
                data={d.profile}
                en={en}
                submit={(profile) => {
                  save({ ...d, profile });
                  go(0);
                }}
              />
            )}
            {ready && p === 5 && (
              <>
                <form
                  className="card"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = schema.parse({
                      ...d,
                      ...Object.fromEntries(new FormData(e.currentTarget)),
                    });
                    save(v);
                    defaults(v);
                    go(0);
                  }}
                >
                  <Preferences d={d} en={en} />
                  {["interview", "language"].map((k, i) => (
                    <label key={k}>
                      {i
                        ? t("작성 언어", "Document language")
                        : t("인터뷰 언어", "Interview language")}
                      <select
                        name={k}
                        defaultValue={i ? d.language : d.interview}
                      >
                        <option value="ko">한국어</option>
                        <option value="en">English</option>
                      </select>
                    </label>
                  ))}
                  <button className="primary">
                    <Check />
                    {t("설정 저장", "Save preferences")}
                  </button>
                </form>
                <section className="card">
                  <h3>{t("계정과 백업", "Account and backup")}</h3>
                  <p>
                    {t(
                      "자료는 브라우저에 남습니다. 공용 기기에서는 사용 후 지워 주세요.",
                      "Local data remains after logout. Clear it on shared devices.",
                    )}
                  </p>
                  {cloud ? (
                    <>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const email = String(
                            new FormData(e.currentTarget).get("email"),
                          );
                          run(async () => {
                            const r = await cloud!.auth.signInWithOtp({
                              email,
                            });
                            if (r.error) throw r.error;
                            alert(
                              t("이메일을 확인하세요.", "Check your email."),
                            );
                          });
                        }}
                      >
                        <input
                          name="email"
                          type="email"
                          required
                          placeholder="Email"
                        />
                        <button>
                          {t("이메일 로그인 · 가입", "Email sign in / sign up")}
                        </button>
                      </form>
                      {[
                        t("백업", "Backup"),
                        t("복원", "Restore"),
                        t("로그아웃", "Sign out"),
                      ].map((v, i) => (
                        <button
                          key={v}
                          onClick={() =>
                            run(async () => {
                              const user = (await cloud!.auth.getUser()).data
                                .user;
                              if (!user) throw Error();
                              if (
                                !confirm(
                                  v +
                                    " · " +
                                    user.email +
                                    " · " +
                                    (i === 2
                                      ? ""
                                      : t(
                                          "기존 자료를 덮어쓸까요?",
                                          "Overwrite existing data?",
                                        )),
                                )
                              )
                                return;
                              if (i === 2) {
                                await cloud!.auth.signOut();
                                forget();
                              } else {
                                const x = await backup(i ? undefined : d);
                                if (x) {
                                  save(x);
                                  forget();
                                  defaults(x);
                                  go(0);
                                }
                              }
                              alert("OK");
                            })
                          }
                        >
                          {v}
                        </button>
                      ))}
                    </>
                  ) : (
                    <p>
                      {t(
                        "로컬 모드 · 계정 백업은 Supabase 연결 후 사용할 수 있어요.",
                        "Local mode · Connect Supabase for account backups.",
                      )}
                    </p>
                  )}
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          t(
                            "이 기기의 모든 자료를 삭제할까요?",
                            "Erase all local data?",
                          ),
                        )
                      ) {
                        localStorage.removeItem(key);
                        forget();
                        location.reload();
                      }
                    }}
                  >
                    <Trash2 />
                    {t("로컬 자료 삭제", "Clear local data")}
                  </button>
                </section>
              </>
            )}
          </div>
        </fieldset>
      </main>
    </div>
  );
}
