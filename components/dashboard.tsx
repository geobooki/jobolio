"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, CircleHelp, FileText,
  FolderOpen, GitBranch, LayoutDashboard, Menu, MoreHorizontal, Plus, Search,
  ShieldCheck, Sparkles, Upload, X,
} from "lucide-react";

type Section = "overview" | "experiences" | "jobs" | "documents";

const experiences = [
  { title: "해외송금 운영 프로세스 개선", org: "KB국민은행 · 기업금융", time: "2021 — 현재", tag: "Payments", status: "검증됨", accent: "teal", note: "수출입·해외송금 업무 흐름과 고객 접점" },
  { title: "금융 데이터 보안 프로젝트", org: "개인 프로젝트", time: "2023", tag: "Security", status: "검토 필요", accent: "coral", note: "접근 제어와 데이터 보호 구현 경험" },
  { title: "핀테크 프로덕트 인턴십", org: "Early-stage startup", time: "2020", tag: "Product", status: "검증됨", accent: "blue", note: "사용자 요구사항을 기능으로 전환" },
];

const requirements = [
  { label: "Payment operations & flows", kind: "직접 부합", evidence: "해외송금 운영 프로세스 개선", tone: "green" },
  { label: "Cross-functional collaboration", kind: "전이 가능", evidence: "기업금융 업무에서 협업 대상 확인 필요", tone: "amber" },
  { label: "SQL / data analysis", kind: "근거 부족", evidence: "원본 경력에 확인된 근거 없음", tone: "gray" },
];

function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

function IconButton({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return <button aria-label={label} className="icon-button" onClick={onClick}>{children}</button>;
}

function Sidebar({ active, setActive }: { active: Section; setActive: (section: Section) => void }) {
  const links: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { id: "experiences", label: "Career source", icon: <FolderOpen size={17} /> },
    { id: "jobs", label: "Job posts", icon: <BriefcaseBusiness size={17} /> },
    { id: "documents", label: "Documents", icon: <FileText size={17} /> },
  ];
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark">j</span><span>jobolio</span></div>
    <div className="sidebar-label">WORKSPACE</div>
    <nav>{links.map(link => <button key={link.id} className={`nav-link ${active === link.id ? "active" : ""}`} onClick={() => setActive(link.id)}>{link.icon}<span>{link.label}</span>{link.id === "experiences" && <span className="nav-count">3</span>}</button>)}</nav>
    <div className="sidebar-divider" />
    <button className="nav-link"><ShieldCheck size={17} /><span>Verification</span><span className="status-dot" /></button>
    <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">M</div><div><strong>Minji Kim</strong><small>Personal workspace</small></div><ChevronDown size={15} /></div><button className="settings-link"><CircleHelp size={16} /> Help & settings</button></div>
  </aside>;
}

function Topbar({ active, onMenu }: { active: Section; onMenu: () => void }) {
  const titles: Record<Section, string> = { overview: "Overview", experiences: "Career source", jobs: "Job posts", documents: "Documents" };
  return <header className="topbar"><div className="mobile-menu"><IconButton label="메뉴 열기" onClick={onMenu}><Menu size={19} /></IconButton></div><div className="crumb"><span>Workspace</span><span>/</span><strong>{titles[active]}</strong></div><div className="top-actions"><div className="search"><Search size={16} /><input placeholder="Search workspace" aria-label="워크스페이스 검색" /></div><IconButton label="알림"><span className="notification"><span /></span></IconButton><div className="top-avatar">M</div></div></header>;
}

function Overview({ setActive }: { setActive: (section: Section) => void }) {
  const [showJob, setShowJob] = useState(false);
  return <main className="main-content">
    <section className="hero"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR CAREER SYSTEM</div><h1>Build from what<br /><em>you’ve actually done.</em></h1><p>경력 원본을 한 번 정리하면, 지원하는 직무마다<br className="desktop-only" /> 근거 있는 문서로 다시 쓸 수 있어요.</p></div><div className="hero-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-card"><GitBranch size={17} /><span>verified source</span><b>↗</b></div><div className="orbit-node node-a">CV</div><div className="orbit-node node-b">LI</div><div className="orbit-node node-c">✦</div></div></section>
    <section className="section-heading"><div><div className="eyebrow small">YOUR WORKSPACE</div><h2>Good morning, Minji <span>✦</span></h2></div><button className="button button-dark" onClick={() => setShowJob(true)}><Plus size={16} /> Add a job post</button></section>
    <section className="stats-grid"><div className="stat-card"><div className="stat-head"><span>Career source</span><FolderOpen size={17} /></div><strong>12</strong><small><span className="up">+2</span> this month</small><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="stat-card"><div className="stat-head"><span>Verified facts</span><ShieldCheck size={17} /></div><strong>86<span className="stat-unit">%</span></strong><small>of your source is reviewed</small><div className="progress"><span style={{ width: "86%" }} /></div></div><div className="stat-card accent-card"><div className="stat-head"><span>Active job search</span><BriefcaseBusiness size={17} /></div><strong>01</strong><small>job post in focus</small><div className="accent-arrow"><ArrowUpRight size={20} /></div></div></section>
    <section className="content-grid"><div className="panel"><div className="panel-head"><div><div className="eyebrow small">RECENTLY VERIFIED</div><h3>Career source</h3></div><button className="text-button" onClick={() => setActive("experiences")}>View all <ArrowUpRight size={15} /></button></div><div className="experience-list">{experiences.map((item, i) => <div className="experience-row" key={item.title}><div className={`experience-icon ${item.accent}`}>{i === 0 ? <GitBranch size={18} /> : i === 1 ? <ShieldCheck size={18} /> : <Sparkles size={18} />}</div><div className="experience-copy"><strong>{item.title}</strong><span>{item.org} · {item.time}</span></div><Pill tone={item.status === "검증됨" ? "green" : "amber"}>{item.status}</Pill><MoreHorizontal size={18} className="row-more" /></div>)}</div><button className="add-row" onClick={() => setActive("experiences")}><Plus size={16} /> Add experience</button></div><div className="panel job-panel"><div className="panel-head"><div><div className="eyebrow small">IN FOCUS</div><h3>Job post</h3></div><button className="more-btn" aria-label="공고 메뉴"><MoreHorizontal size={18} /></button></div><div className="job-logo">◎</div><h4>Payments Product Analyst</h4><p className="company">Fintech Labs · Singapore / Hybrid</p><div className="job-meta"><Pill tone="blue">Product</Pill><Pill>Added 2 days ago</Pill></div><div className="match-summary"><div><span>Evidence map</span><strong>5 of 8</strong></div><div className="match-bar"><span /></div><p>3 requirements need your review</p></div><button className="button button-light full" onClick={() => setActive("jobs")}>Review matching <ArrowUpRight size={16} /></button></div></section>
    <section className="bottom-note"><div className="note-icon"><Sparkles size={18} /></div><div><strong>Start with the source, not the sentence.</strong><span>문장을 만들기 전에, 내가 실제로 해온 일을 먼저 확인해 보세요.</span></div><button className="text-button" onClick={() => setActive("experiences")}>Review source <ArrowUpRight size={15} /></button></section>
    {showJob && <JobModal close={() => setShowJob(false)} />}
  </main>;
}

function JobModal({ close }: { close: () => void }) {
  const [added, setAdded] = useState(false);
  return <div className="modal-backdrop" role="dialog" aria-modal="true"><div className="modal"><div className="modal-head"><div><div className="eyebrow small">NEW INPUT</div><h3>Add a job post</h3></div><IconButton label="닫기" onClick={close}><X size={18} /></IconButton></div>{added ? <div className="success-state"><div className="success-icon"><Check size={24} /></div><h4>Job post added</h4><p>공고가 저장되었습니다. 요구사항을 분석할 준비가 되었어요.</p><button className="button button-dark" onClick={close}>Done</button></div> : <><label className="field-label">Paste the job description</label><textarea className="textarea" placeholder="Paste the full job description here…" /><div className="upload-drop"><Upload size={18} /><span>or upload PDF / DOCX / TXT</span><small>파일은 원본 그대로 보존됩니다.</small></div><div className="modal-actions"><button className="button button-ghost" onClick={close}>Cancel</button><button className="button button-dark" onClick={() => setAdded(true)}>Save & analyze <Sparkles size={15} /></button></div></>}</div></div>;
}

function Experiences({ setActive }: { setActive: (section: Section) => void }) {
  return <main className="main-content"><div className="page-title-row"><div><div className="eyebrow small">SOURCE OF TRUTH</div><h1 className="page-title">Career source</h1><p className="page-subtitle">문서보다 먼저, 내가 실제로 해온 일을 관리하세요.</p></div><button className="button button-dark"><Plus size={16} /> Add experience</button></div><div className="filter-row"><button className="filter active">All <span>12</span></button><button className="filter">Needs review <span>3</span></button><button className="filter">Verified <span>9</span></button><div className="filter-spacer" /><button className="button button-light"><Upload size={15} /> Import source</button></div><div className="source-table"><div className="source-table-head"><span>EXPERIENCE</span><span>STATUS</span><span>LAST UPDATED</span><span /></div>{experiences.map((item, i) => <div className="source-table-row" key={item.title}><div className="table-experience"><div className={`experience-icon ${item.accent}`}>{i === 0 ? <GitBranch size={18} /> : i === 1 ? <ShieldCheck size={18} /> : <Sparkles size={18} />}</div><div><strong>{item.title}</strong><span>{item.org} · {item.time}</span><small>{item.note}</small></div></div><Pill tone={item.status === "검증됨" ? "green" : "amber"}>{item.status}</Pill><span className="muted-text">Today, 10:24</span><MoreHorizontal size={18} className="row-more" /></div>)}</div><div className="empty-import"><div className="empty-illustration"><FolderOpen size={25} /></div><h3>Have more to add?</h3><p>기존 CV나 긴 메모를 올리면 경험 후보로 정리해드려요.</p><button className="text-button"><Upload size={15} /> Import a document</button></div></main>;
}

function Jobs({ setActive }: { setActive: (section: Section) => void }) {
  return <main className="main-content"><div className="page-title-row"><div><div className="eyebrow small">ROLE FIT</div><h1 className="page-title">Job posts</h1><p className="page-subtitle">공고를 읽고, 내 경험과의 연결을 확인하세요.</p></div><button className="button button-dark"><Plus size={16} /> Add a job post</button></div><div className="job-detail-layout"><div className="job-list panel"><div className="panel-head"><h3>Saved job posts</h3><Pill tone="blue">1 active</Pill></div><div className="saved-job active"><div className="job-logo">◎</div><div><strong>Payments Product Analyst</strong><span>Fintech Labs · Singapore / Hybrid</span><small>Added 2 days ago</small></div><ChevronDown size={17} /></div><div className="job-placeholder"><BriefcaseBusiness size={18} /><span>More roles will appear here</span></div></div><div className="analysis panel"><div className="analysis-top"><div><div className="eyebrow small">MATCHING PREVIEW</div><h3>Payments Product Analyst</h3><p>Fintech Labs · 8 requirements extracted</p></div><Pill tone="green">Analysis ready</Pill></div><div className="requirements">{requirements.map(req => <div className="requirement" key={req.label}><div className="requirement-mark">{req.tone === "green" ? <Check size={14} /> : req.tone === "amber" ? "~" : "—"}</div><div><strong>{req.label}</strong><span>{req.evidence}</span></div><Pill tone={req.tone}>{req.kind}</Pill></div>)}</div><div className="analysis-footer"><span><CircleHelp size={15} /> Explanation-first matching</span><button className="button button-dark" onClick={() => setActive("documents")}>Create tailored CV <ArrowUpRight size={15} /></button></div></div></div></main>;
}

function Documents() {
  const [selected, setSelected] = useState("Payments Product CV");
  const docs = [{ title: "Payments Product CV", meta: "Tailored · Fintech Labs", state: "Draft", tone: "amber" }, { title: "LinkedIn — concise", meta: "General profile", state: "Ready", tone: "green" }, { title: "Product Engineer CV", meta: "Role-based version", state: "Draft", tone: "amber" }];
  return <main className="main-content"><div className="page-title-row"><div><div className="eyebrow small">OUTPUT LIBRARY</div><h1 className="page-title">Documents</h1><p className="page-subtitle">원본과 공고의 스냅샷을 기준으로 저장된 문서입니다.</p></div><button className="button button-dark"><Plus size={16} /> New document</button></div><div className="document-layout"><div className="document-list panel">{docs.map(doc => <button key={doc.title} className={`document-item ${selected === doc.title ? "selected" : ""}`} onClick={() => setSelected(doc.title)}><div className="doc-icon"><FileText size={17} /></div><div><strong>{doc.title}</strong><span>{doc.meta}</span><small>Updated today</small></div><Pill tone={doc.tone}>{doc.state}</Pill></button>)}</div><div className="document-preview panel"><div className="preview-toolbar"><div><Pill tone="blue">CV · Tailored</Pill><h3>{selected}</h3></div><div className="preview-actions"><button className="button button-light">Edit</button><button className="button button-dark">Export PDF <ArrowUpRight size={15} /></button></div></div><div className="cv-paper"><div className="cv-top"><div><h2>Minji Kim</h2><p>Payments Product Analyst · Financial Services · Product</p></div><span>v1.2 <Check size={13} /></span></div><div className="cv-divider" /><div className="cv-section"><h5>SUMMARY</h5><p>금융 업무 흐름에 대한 실제 경험과 웹·앱 개발 배경을 바탕으로, 복잡한 결제 문제를 사용자와 제품의 언어로 구조화합니다.</p><div className="evidence-tag"><ShieldCheck size={13} /> 2 verified experiences</div></div><div className="cv-section"><h5>EXPERIENCE</h5><div className="cv-experience"><div><strong>KB국민은행</strong><span>기업금융 · 2021 — 현재</span></div><ul><li>해외송금과 수출입 업무 흐름을 바탕으로 고객·운영 관점의 문제를 구조화</li><li>관련 팀과 협업하며 실제 업무 맥락과 개선 기회를 정리</li></ul><div className="evidence-tag"><ShieldCheck size={13} /> Source: Career source / #01</div></div></div><div className="cv-section"><h5>SKILLS</h5><div className="skill-tags"><span>Payments</span><span>Product thinking</span><span>Web development</span><span>Security fundamentals</span></div></div></div><div className="preview-note"><Sparkles size={15} /><span>Every key sentence links back to your verified source.</span></div></div></div></main>;
}

export function Dashboard() {
  const [active, setActive] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const content = useMemo(() => {
    if (active === "experiences") return <Experiences setActive={setActive} />;
    if (active === "jobs") return <Jobs setActive={setActive} />;
    if (active === "documents") return <Documents />;
    return <Overview setActive={setActive} />;
  }, [active]);
  return <div className="app-shell"><div className={mobileOpen ? "mobile-overlay open" : "mobile-overlay"} onClick={() => setMobileOpen(false)} /><div className={mobileOpen ? "sidebar-wrap mobile-visible" : "sidebar-wrap"}><Sidebar active={active} setActive={(s) => { setActive(s); setMobileOpen(false); }} /></div><div className="workspace"><Topbar active={active} onMenu={() => setMobileOpen(true)} />{content}</div></div>;
}
