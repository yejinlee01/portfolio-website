"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Category, Project, Settings } from "@/lib/archive";
import { mediaUrl } from "@/lib/media";
import AboutContent from "./about-content";
import ContactContent from "./contact-content";
import PortfolioHeader from "./portfolio-header";
import { projectDetails } from "@/lib/project-details";

type Language = "ko" | "en";
type Props = { categories: Category[]; projects: Project[]; settings: Settings; admin: boolean; initialSection?: "works" | "about" | "contact"; initialView?: "grid" | "index"; initialOpenId?: string };
const ui = {
  ko: { all: "전체", year: "연도", empty: "아직 공개된 작품이 없습니다.", first: "첫 작품 등록", filtered: "선택한 조건에 맞는 작품이 없습니다.", reset: "필터 초기화", close: "닫기", video: "영상 보기 ↗", role: "역할", medium: "매체", location: "위치", intro: "공간, 이미지, 문장을 기록하는 개인 아카이브.", about: "소개 글을 준비 중입니다.", admin: "관리", count: "작품", noImage: "이미지 없음" },
  en: { all: "All", year: "Year", empty: "No published work yet.", first: "Add your first work", filtered: "No work matches these filters.", reset: "Reset filters", close: "Close", video: "Watch video ↗", role: "Role", medium: "Medium", location: "Location", intro: "A personal archive of spaces, images and words.", about: "An introduction is coming soon.", admin: "Manage", count: "works", noImage: "No image" },
};

export default function ArchiveClient({ categories, projects, settings, admin, initialSection = "works", initialView = "grid", initialOpenId }: Props) {
  const [language, setLanguage] = useState<Language>("ko");
  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");
  const [view, setView] = useState(initialView);
  const [openId, setOpenId] = useState<string | null>(initialOpenId ?? null);
  const [columns, setColumns] = useState(8);
  const detailRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stored = localStorage.getItem("archive-language");
    if (stored === "en") setLanguage("en");
    const resize = () => setColumns(window.innerWidth >= 1280 ? 8 : window.innerWidth >= 1000 ? 6 : window.innerWidth >= 700 ? 4 : 2);
    resize(); window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    if (!openId) return;
    detailRef.current?.focus({ preventScroll: true });
    detailRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" });
  }, [openId, view]);
  const t = ui[language];
  const localized = (ko: string, en: string) => language === "ko" ? ko : en;
  const filtered = useMemo(() => projects.filter((p) => (category === "all" || p.categoryIds.includes(category)) && (year === "all" || p.year === year)), [projects, category, year]);
  const years = [...new Set(projects.map((p) => p.year).filter(Boolean))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  const activeIndex = filtered.findIndex((p) => p.id === openId);
  const active = filtered[activeIndex];
  const activeDetails = active ? projectDetails(active, language) : null;
  const rowEnd = activeIndex < 0 ? -1 : Math.min(filtered.length - 1, Math.floor(activeIndex / columns) * columns + columns - 1);
  const chooseLanguage = (next: Language) => { setLanguage(next); localStorage.setItem("archive-language", next); };
  const close = () => { const id = openId; setOpenId(null); requestAnimationFrame(() => document.getElementById(`work-${view}-${id}`)?.focus()); };
  const names = (p: Project) => categories.filter((c) => p.categoryIds.includes(c.id)).map((c) => localized(c.nameKo, c.nameEn));
  const changeView = (next: "grid" | "index") => { setView(next); setOpenId(null); };
  const detail = active && <div className="work-detail" ref={detailRef} tabIndex={-1} onKeyDown={(e) => { if (e.key === "Escape") close(); }} aria-label={localized(active.titleKo, active.titleEn)}>
    <div className="detail-toolbar"><span>{String(projects.findIndex((p) => p.id === active.id) + 1).padStart(2, "0")} / {localized(active.titleKo, active.titleEn)}</span><button type="button" onClick={close}>{t.close} [ − ]</button></div>
    <div className="detail-layout"><div className="detail-images">{active.images.length ? active.images.map((image, i) => <figure key={image.id}><img src={mediaUrl(image.storageKey)} loading={i ? "lazy" : "eager"} alt={localized(image.altKo, image.altEn) || localized(active.titleKo, active.titleEn)} /><figcaption><span>{String(i + 1).padStart(2, "0")}</span>{localized(image.altKo, image.altEn)}</figcaption></figure>) : <div className="text-work-label">TEXT / NOTE</div>}</div>
      <div className="detail-copy"><h2>{localized(active.titleKo, active.titleEn)}</h2><dl>{(activeDetails?.metadata ?? []).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="detail-body">{activeDetails?.body}</p>{active.videoUrl && <a className="lemon-link" href={active.videoUrl} target="_blank" rel="noopener noreferrer">{t.video}</a>}</div></div>
  </div>;

  return <div className={`site-shell${initialSection === "about" ? " about-page" : ""}`} id="top">
    <PortfolioHeader title={settings.siteTitle} hasContact={Boolean(settings.contactEmail || settings.profileLinks.length)} language={language} section={initialSection} />
    <main>{initialSection === "works" ? <section className="works-section" aria-label="Works">
      <div className="archive-controls"><div className="control-group" aria-label={localized("작품 분류", "Category")}><button className={category === "all" ? "chosen" : ""} aria-pressed={category === "all"} onClick={() => { setCategory("all"); setOpenId(null); }}><span>{t.all}</span><span>[{category === "all" ? "×" : " "}]</span></button>{categories.map((c) => <button key={c.id} className={category === c.id ? "chosen" : ""} aria-pressed={category === c.id} onClick={() => { setCategory(c.id); setOpenId(null); }}><span>{localized(c.nameKo, c.nameEn)}</span><span>[{category === c.id ? "×" : " "}]</span></button>)}</div>
        <div className="control-group year-controls" aria-label={t.year}><button className={year === "all" ? "chosen" : ""} aria-pressed={year === "all"} onClick={() => { setYear("all"); setOpenId(null); }}><span>{t.all}</span><span>[{year === "all" ? "×" : " "}]</span></button>{years.map((value) => <button key={value} className={year === value ? "chosen" : ""} aria-pressed={year === value} onClick={() => { setYear(value); setOpenId(null); }}><span>{value}</span><span>[{year === value ? "×" : " "}]</span></button>)}</div>
        <div className="control-group view-controls" aria-label="View"><button className={view === "grid" ? "chosen" : ""} aria-pressed={view === "grid"} onClick={() => changeView("grid")}><span>GRID</span><span>[{view === "grid" ? "×" : " "}]</span></button><button className={view === "index" ? "chosen" : ""} aria-pressed={view === "index"} onClick={() => changeView("index")}><span>INDEX</span><span>[{view === "index" ? "×" : " "}]</span></button></div><p className="work-count" aria-live="polite">{String(filtered.length).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} {t.count}</p></div>
      {filtered.length ? view === "grid" ? <div className="works-grid">{filtered.map((p, i) => <Fragment key={p.id}><button id={`work-grid-${p.id}`} type="button" className={`work-card ${openId === p.id ? "is-open" : ""}`} aria-expanded={openId === p.id} onClick={() => openId === p.id ? close() : setOpenId(p.id)}><span className="work-image">{p.images[0] ? <img src={mediaUrl(p.images[0].storageKey)} loading={i >= columns ? "lazy" : "eager"} alt={localized(p.images[0].altKo, p.images[0].altEn) || localized(p.titleKo, p.titleEn)} /> : <span className="image-missing"><span>TEXT / NOTE</span><span>{String(i + 1).padStart(2, "0")}</span></span>}</span><span className="work-caption"><span className="work-title">{localized(p.titleKo, p.titleEn)} {p.year && `[${p.year}]`}</span><span className="work-categories">{names(p).map((name) => <span key={name}>{name}</span>)}</span></span></button>{active && i === rowEnd && detail}</Fragment>)}</div> : <div className="index-board">{filtered.map((p, i) => <section className="index-project" key={p.id}><button id={`work-index-${p.id}`} className="index-project-meta" aria-expanded={openId === p.id} onClick={() => openId === p.id ? close() : setOpenId(p.id)}><span className="index-number">{String(i + 1).padStart(2, "0")}</span><strong>{localized(p.titleKo, p.titleEn)}</strong><span>{p.year}</span><span className="index-categories">{names(p).map((name) => <span key={name}>{name}</span>)}</span></button>{p.images.length ? p.images.map((image, n) => <button className="index-image" key={image.id} onClick={() => setOpenId(p.id)} aria-label={`${localized(p.titleKo, p.titleEn)} / ${n + 1}`}><span>{String(i + 1).padStart(2, "0")}.{n + 1}</span><span className="index-image-label">{localized(image.altKo, image.altEn)}</span><img src={mediaUrl(image.storageKey)} alt={localized(image.altKo, image.altEn) || localized(p.titleKo, p.titleEn)} loading="lazy" /></button>) : <div className="index-text-note">TEXT / NOTE</div>}{openId === p.id && detail}</section>)}</div> : <div className="empty-state"><span className="empty-number">[ 00 ]</span><div><h1>{projects.length ? t.filtered : t.empty}</h1><p>{t.intro}</p>{projects.length ? <button className="lemon-link" onClick={() => { setCategory("all"); setYear("all"); }}>{t.reset} ↗</button> : admin && <a className="lemon-link" href="/admin">{t.first} ↗</a>}</div></div>}
    </section> : initialSection === "about" ? <AboutContent settings={settings} language={language} admin={admin} /> : <ContactContent settings={settings} language={language} admin={admin} />}</main>
    <footer className="site-footer"><span>© {settings.siteTitle} {new Date().getFullYear()}</span><div className="footer-description">{localized(settings.footerKo, settings.footerEn)}</div><div className="footer-actions">{admin && <a href="/admin">{t.admin} ↗</a>}<div className="language-switch" aria-label="Language"><button aria-pressed={language === "ko"} onClick={() => chooseLanguage("ko")}>KO</button><span>/</span><button aria-pressed={language === "en"} onClick={() => chooseLanguage("en")}>EN</button></div><a href="#top" aria-label={localized("맨 위로", "Back to top")}>↑</a></div></footer>
  </div>;
}
