"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { archive } from "@/lib/archive";
import { mapThumbnailUrl } from "@/lib/media";
import { searchProjects } from "@/lib/project-search";
import { projectPath, sitePath } from "@/lib/site-path";
import SiteWordmark from "./site-wordmark";

type Props = {
  title: string;
  language: "ko" | "en";
  section?: "about" | "works";
};

export default function PortfolioHeader({ title, language, section }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searching = Boolean(query.trim());
  const results = useMemo(() => searchProjects(archive.projects, archive.categories, query), [query]);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const resultId = useId();
  const t = (ko: string, en: string) => language === "ko" ? ko : en;
  const close = () => { setOpen(false); setQuery(""); };

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const outside = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return <header className="portfolio-header">
    <SiteWordmark title={title} />
    <nav aria-label={t("주 메뉴", "Main navigation")}>
      <a href={sitePath("/about/")} aria-current={section === "about" ? "page" : undefined}>About</a>
      <a href={sitePath("/works/")} aria-current={section === "works" ? "page" : undefined}>Projects</a>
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
            <p className="search-status" role="status">{searching ? (results.length ? t(`${results.length}개의 프로젝트`, `${results.length} projects`) : t("검색 결과가 없습니다.", "No matching projects.")) : t("프로젝트명, 설명, 연도, 분류로 검색하세요.", "Search by project, description, year or category.")}</p>
            {searching && <ul>{results.map(project => <li key={project.id}><a href={projectPath(project.id)}>
              {project.images[0] && <img src={mapThumbnailUrl(project.images[0])} alt="" loading="lazy" />}
              <span>{language === "ko" ? project.titleKo || project.titleEn : project.titleEn || project.titleKo}{project.year && <small>{project.year}</small>}</span>
            </a></li>)}</ul>}
          </div>
        </>}
      </div>
    </nav>
  </header>;
}
