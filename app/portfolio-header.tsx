"use client";

import { useEffect, useId, useRef, useState } from "react";
import SiteWordmark from "./site-wordmark";

type Props = {
  title: string;
  hasContact: boolean;
  language: "ko" | "en";
  section?: "about" | "works" | "contact";
};
type Result = { id: string; titleKo: string; titleEn: string; year: string; image: string | null };

export default function PortfolioHeader({ title, language, section }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const resultId = useId();
  const t = (ko: string, en: string) => language === "ko" ? ko : en;
  const close = () => { setOpen(false); setQuery(""); setResults([]); setStatus("idle"); };

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const outside = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open || !query.trim()) { setResults([]); setStatus("idle"); return; }
    const controller = new AbortController();
    setStatus("loading"); setResults([]);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json() as { projects: Result[]; total: number };
        if (controller.signal.aborted) return;
        setResults(data.projects); setTotal(data.total); setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [open, query]);

  return <header className="portfolio-header">
    <SiteWordmark title={title} />
    <nav aria-label={t("주 메뉴", "Main navigation")}>
      <a href="/about" aria-current={section === "about" ? "page" : undefined}>About</a>
      <a href="/works" aria-current={section === "works" ? "page" : undefined}>Projects</a>
      <div ref={root} className={`header-search${open ? " is-open" : ""}`} onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); trigger.current?.focus(); }
      }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close(); }}>
        <button ref={trigger} className="search-trigger" type="button" aria-expanded={open} aria-controls={resultId} onClick={() => { setOpen(true); input.current?.focus(); }} tabIndex={open ? -1 : 0}>Search</button>
        {open && <>
          <form role="search" className="search-form" onSubmit={event => event.preventDefault()}>
            <input ref={input} type="search" aria-label={t("프로젝트 검색", "Search projects")} placeholder={t("키워드 검색", "Search projects")} value={query} maxLength={200} onChange={event => setQuery(event.target.value)} aria-controls={resultId} autoComplete="off" />
            <button type="button" className="search-close" aria-label={t("검색 닫기", "Close search")} onClick={() => { close(); trigger.current?.focus(); }}>×</button>
          </form>
          <div className="search-results" id={resultId}>
            <p className="search-status" role="status">{status === "loading" ? t("검색 중…", "Searching…") : status === "error" ? t("검색하지 못했습니다. 다시 입력해 주세요.", "Search failed. Please try again.") : status === "ready" ? (total ? t(`${total}개의 프로젝트`, `${total} projects`) : t("검색 결과가 없습니다.", "No matching projects.")) : t("프로젝트명, 설명, 연도, 분류로 검색하세요.", "Search by project, description, year or category.")}</p>
            {status === "ready" && <ul>{results.map(project => <li key={project.id}><a href={`/works?project=${encodeURIComponent(project.id)}`}>
              {project.image && <img src={project.image} alt="" loading="lazy" />}
              <span>{language === "ko" ? project.titleKo || project.titleEn : project.titleEn || project.titleKo}{project.year && <small>{project.year}</small>}</span>
            </a></li>)}</ul>}
          </div>
        </>}
      </div>
    </nav>
  </header>;
}
