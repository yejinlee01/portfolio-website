"use client";

import { useEffect, useState } from "react";
import type { Category, Project, ProjectImage, Settings } from "@/lib/archive";
import { mediaUrl } from "@/lib/media";
import "./admin.css";
import AboutEditor from "./about-editor";
import SiteWordmark from "../site-wordmark";
import SortableList from "./sortable-list";

type Tab = "projects" | "categories" | "about";
type Draft = Pick<Project, "id" | "titleKo" | "titleEn" | "summaryKo" | "summaryEn" | "bodyKo" | "bodyEn" | "year" | "roleKo" | "roleEn" | "mediumKo" | "mediumEn" | "locationKo" | "locationEn" | "videoUrl" | "status" | "sortOrder" | "categoryIds" | "images">;
const blank = (): Draft => ({ id: "", titleKo: "", titleEn: "", summaryKo: "", summaryEn: "", bodyKo: "", bodyEn: "", year: "", roleKo: "", roleEn: "", mediumKo: "", mediumEn: "", locationKo: "", locationEn: "", videoUrl: "", status: "draft", sortOrder: 0, categoryIds: [], images: [] });

async function postJson(url: string, payload: unknown) {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json() as { error?: string };
  if (!response.ok) throw new Error(data.error || "저장에 실패했습니다.");
  return data;
}

function Field({ label, value, onChange, multiline = false, hint }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; hint?: string }) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={hint ? 7 : 3} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}{hint && <small>{hint}</small>}</label>;
}

export default function AdminClient({ categories, projects, settings }: { categories: Category[]; projects: Project[]; settings: Settings }) {
  const [tab, setTab] = useState<Tab>("projects");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("tab") === "about") setTab("about"); }, []);
  useEffect(() => { if (tab === "about" && window.location.hash === "#resume-editor-title") document.getElementById("resume-editor-title")?.scrollIntoView(); }, [tab]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [categoryDraft, setCategoryDraft] = useState({ id: "", nameKo: "", nameEn: "", sortOrder: 0 });
  const [siteDraft, setSiteDraft] = useState(settings);
  const [displayTitle, setDisplayTitle] = useState(settings.siteTitle);
  const [busy, setBusy] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [projectItems, setProjectItems] = useState(projects);
  const [categoryItems, setCategoryItems] = useState(categories);
  const [message, setMessage] = useState("");
  const set = (key: keyof Draft, value: Draft[keyof Draft]) => setDraft((current) => ({ ...current, [key]: value }));
  const showError = (error: unknown) => setMessage(error instanceof Error ? error.message : "작업을 완료하지 못했습니다.");
  const saveOrder = async (type: "projects" | "categories", next: Project[] | Category[]) => {
    if (busy || ordering) return;
    const previous = type === "projects" ? projectItems : categoryItems;
    if (type === "projects") setProjectItems(next as Project[]);
    else setCategoryItems(next as Category[]);
    setOrdering(true); setMessage("순서를 저장하고 있습니다…");
    try {
      await postJson("/api/admin/order", { type, ids: next.map((item) => item.id), previousIds: previous.map((item) => item.id) });
      setMessage("순서를 저장했습니다. 방문 화면에도 반영되었습니다.");
    } catch (error) {
      if (type === "projects") setProjectItems(previous as Project[]);
      else setCategoryItems(previous as Category[]);
      showError(error);
    } finally { setOrdering(false); }
  };
  const saveProject = async (status: "draft" | "published") => {
    setBusy(true); setMessage("");
    try { await postJson("/api/admin/projects", { ...draft, status }); window.location.reload(); }
    catch (error) { showError(error); setBusy(false); }
  };
  const saveCategory = async () => {
    setBusy(true); setMessage("");
    try { await postJson("/api/admin/categories", categoryDraft); window.location.reload(); }
    catch (error) { showError(error); setBusy(false); }
  };
  const saveSettings = async () => {
    setBusy(true); setMessage("");
    try { await postJson("/api/admin/settings", siteDraft); setDisplayTitle(siteDraft.siteTitle); document.title = siteDraft.siteTitle; setMessage("사이트 설정을 저장했습니다."); }
    catch (error) { showError(error); }
    setBusy(false);
  };
  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setMessage("");
    try {
      const next: ProjectImage[] = [];
      for (const file of Array.from(files)) {
        const form = new FormData(); form.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body: form });
        const result = await response.json() as { error?: string; key?: string };
        if (!response.ok) throw new Error(result.error || "이미지 업로드에 실패했습니다.");
        if (!result.key) throw new Error("이미지 저장 위치를 받지 못했습니다.");
        next.push({ id: crypto.randomUUID(), projectId: draft.id, storageKey: result.key, altKo: "", altEn: "", sortOrder: draft.images.length + next.length });
      }
      setDraft((current) => ({ ...current, images: [...current.images, ...next] }));
      setMessage(`${next.length}개 이미지를 추가했습니다. 대표 이미지는 맨 첫 번째입니다.`);
    } catch (error) { showError(error); }
    setBusy(false);
  };
  const updateImage = (id: string, key: "altKo" | "altEn", value: string) => setDraft((current) => ({ ...current, images: current.images.map((image) => image.id === id ? { ...image, [key]: value } : image) }));
  const moveImage = (index: number, direction: number) => setDraft((current) => { const images = [...current.images]; const target = index + direction; if (target < 0 || target >= images.length) return current; [images[index], images[target]] = [images[target], images[index]]; return { ...current, images }; });

  return <div className="admin-shell"><aside className="admin-sidebar"><SiteWordmark title={displayTitle} className="admin-brand" /><p>관리 화면</p><nav aria-label="관리 메뉴"><button className={tab === "projects" ? "current" : ""} onClick={() => setTab("projects")}>01 작품 <span>{projects.length}</span></button><button className={tab === "categories" ? "current" : ""} onClick={() => setTab("categories")}>02 분류 <span>{categories.length}</span></button><button className={tab === "about" ? "current" : ""} onClick={() => setTab("about")}>03 사이트 설정</button></nav><a className="admin-view" href="/">방문 화면 보기 ↗</a></aside>
    <main className="admin-main"><div className="admin-topline"><span>{displayTitle} / EDITOR</span><span>비공개 사이트</span></div>
      {tab === "projects" && <><div className="admin-title-row"><div><span className="admin-overline">01 / WORKS</span><h1>작품</h1></div><button className="primary-button" onClick={() => { setDraft(blank()); setMessage(""); }}>+ 새 작품</button></div><div className="admin-layout"><div className="admin-list"><h2>등록된 작품</h2>{projectItems.length ? <SortableList items={projectItems} label="작품 표시 순서" itemLabel={(project) => project.titleKo || "제목 없는 초안"} disabled={busy || ordering} onReorder={(next) => void saveOrder("projects", next)} renderItem={(project) => <button type="button" className={`sort-select ${draft.id === project.id ? "chosen" : ""}`} disabled={busy || ordering} onClick={() => { setDraft({ ...project }); setMessage(""); }}><strong>{project.titleKo || "제목 없는 초안"}</strong><span>{project.status === "published" ? "공개" : "초안"} · {project.year || "연도 없음"}</span></button>} /> : <p>아직 등록된 작품이 없습니다. 오른쪽에서 첫 작품을 작성해 보세요.</p>}</div><div className="admin-editor"><h2>{draft.id ? "작품 수정" : "새 작품"}</h2><p className="admin-help">초안은 일부 항목만 입력해도 저장할 수 있습니다. 공개하려면 두 언어의 제목과 짧은 소개를 입력하세요.</p>
        <div className="admin-grid"><Field label="제목 / 한국어 *" value={draft.titleKo} onChange={(value) => set("titleKo", value)} /><Field label="Title / English *" value={draft.titleEn} onChange={(value) => set("titleEn", value)} /><Field label="짧은 소개 / 한국어 *" value={draft.summaryKo} onChange={(value) => set("summaryKo", value)} multiline /><Field label="Short intro / English *" value={draft.summaryEn} onChange={(value) => set("summaryEn", value)} multiline /><Field label="상세 설명 / 한국어" value={draft.bodyKo} onChange={(value) => set("bodyKo", value)} multiline hint="줄바꿈을 포함해 자유롭게 작성하세요." /><Field label="Project text / English" value={draft.bodyEn} onChange={(value) => set("bodyEn", value)} multiline hint="Paragraph breaks are preserved." /><Field label="연도" value={draft.year} onChange={(value) => set("year", value)} /><Field label="위치 / 한국어" value={draft.locationKo} onChange={(value) => set("locationKo", value)} /><Field label="Location / English" value={draft.locationEn} onChange={(value) => set("locationEn", value)} /><Field label="역할 / 한국어" value={draft.roleKo} onChange={(value) => set("roleKo", value)} /><Field label="Role / English" value={draft.roleEn} onChange={(value) => set("roleEn", value)} /><Field label="매체 / 한국어" value={draft.mediumKo} onChange={(value) => set("mediumKo", value)} /><Field label="Medium / English" value={draft.mediumEn} onChange={(value) => set("mediumEn", value)} /><Field label="영상 링크 (https)" value={draft.videoUrl} onChange={(value) => set("videoUrl", value)} /></div>
        <div className="admin-subsection"><h3>분류</h3>{categories.length ? <div className="category-checks">{categories.map((item) => <label key={item.id}><input type="checkbox" checked={draft.categoryIds.includes(item.id)} onChange={(event) => set("categoryIds", event.target.checked ? [...draft.categoryIds, item.id] : draft.categoryIds.filter((id) => id !== item.id))} />{item.nameKo} / {item.nameEn}</label>)}</div> : <p>분류 탭에서 첫 분류를 만든 뒤 작품에 지정할 수 있습니다.</p>}</div>
        <div className="admin-subsection"><h3>이미지</h3><p className="admin-help">JPG, PNG, WebP, GIF · 각 12MB 이하. 첫 이미지가 대표 이미지입니다.</p><label className="upload-button">+ 이미지 선택<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => { void uploadImages(event.target.files); event.currentTarget.value = ""; }} /></label><div className="image-editor-list">{draft.images.map((image, index) => <div key={image.id} className="image-editor"><img src={mediaUrl(image.storageKey)} alt="" /><div><span>{index === 0 ? "대표 이미지" : `이미지 ${index + 1}`}</span><Field label="대체 텍스트 / 한국어" value={image.altKo} onChange={(value) => updateImage(image.id, "altKo", value)} /><Field label="Alt text / English" value={image.altEn} onChange={(value) => updateImage(image.id, "altEn", value)} /><div className="image-actions"><button onClick={() => moveImage(index, -1)} disabled={index === 0}>↑ 앞쪽</button><button onClick={() => moveImage(index, 1)} disabled={index === draft.images.length - 1}>↓ 뒤쪽</button><button onClick={() => set("images", draft.images.filter((item) => item.id !== image.id))}>목록에서 제거</button></div></div></div>)}</div></div>
        <p className="admin-help sort-editor-hint">표시 순서는 등록된 작품 목록에서 드래그해 바꿀 수 있습니다. 새 작품은 목록 맨 뒤에 추가됩니다.</p>
        <div className="admin-actions"><button type="button" onClick={() => void saveProject("draft")} disabled={busy || ordering}>초안 저장</button><button type="button" className="primary-button" onClick={() => void saveProject("published")} disabled={busy || ordering}>작품 공개</button></div></div></div></>}
      {tab === "categories" && <><div className="admin-title-row"><div><span className="admin-overline">02 / CATEGORIES</span><h1>분류</h1></div></div><div className="admin-layout"><div className="admin-list"><h2>등록된 분류</h2>{categoryItems.length ? <SortableList items={categoryItems} label="분류 표시 순서" itemLabel={(item) => item.nameKo} disabled={busy || ordering} onReorder={(next) => void saveOrder("categories", next)} renderItem={(item) => <button type="button" className={`sort-select ${categoryDraft.id === item.id ? "chosen" : ""}`} disabled={busy || ordering} onClick={() => setCategoryDraft(item)}><strong>{item.nameKo}</strong><span>{item.nameEn}</span></button>} /> : <p>분류가 없습니다. 건축, 사진, 글처럼 원하는 이름으로 추가하세요.</p>}</div><div className="admin-editor"><h2>{categoryDraft.id ? "분류 수정" : "새 분류"}</h2><div className="admin-grid"><Field label="이름 / 한국어" value={categoryDraft.nameKo} onChange={(value) => setCategoryDraft({ ...categoryDraft, nameKo: value })} /><Field label="Name / English" value={categoryDraft.nameEn} onChange={(value) => setCategoryDraft({ ...categoryDraft, nameEn: value })} /></div><p className="admin-help sort-editor-hint">표시 순서는 등록된 분류 목록에서 드래그해 바꿀 수 있습니다. 새 분류는 목록 맨 뒤에 추가됩니다.</p><div className="admin-actions"><button onClick={() => setCategoryDraft({ id: "", nameKo: "", nameEn: "", sortOrder: 0 })}>새 분류</button><button className="primary-button" onClick={() => void saveCategory()} disabled={busy || ordering}>분류 저장</button></div></div></div></>}
      {tab === "about" && <><div className="admin-title-row"><div><span className="admin-overline">03 / SETTINGS</span><h1>사이트 설정</h1></div></div><div className="admin-editor settings-editor">
        <p className="admin-help">사이트 이름, 하단 문구와 ABOUT의 소개·이력·프로필 링크를 수정합니다. 맨 아래 정보 저장을 누르면 방문 화면에 반영됩니다.</p>
        <Field label="사이트 이름" value={siteDraft.siteTitle} onChange={(value) => setSiteDraft({ ...siteDraft, siteTitle: value })} hint="상단 이름, 브라우저 탭 제목, 하단 저작권 표시에 사용됩니다. 최대 80자." />
        <Field label="하단 문구 / 한국어" value={siteDraft.footerKo} onChange={(value) => setSiteDraft({ ...siteDraft, footerKo: value })} multiline />
        <Field label="Footer text / English" value={siteDraft.footerEn} onChange={(value) => setSiteDraft({ ...siteDraft, footerEn: value })} multiline />
        <h2 className="settings-section-title">소개 · 연락</h2>
        <Field label="소개 / 한국어" value={siteDraft.aboutKo} onChange={(value) => setSiteDraft({ ...siteDraft, aboutKo: value })} multiline hint="방문자에게 보여줄 짧은 소개를 적어 주세요." />
        <Field label="About / English" value={siteDraft.aboutEn} onChange={(value) => setSiteDraft({ ...siteDraft, aboutEn: value })} multiline hint="Write a short introduction for English readers." />
        <Field label="공개용 이메일" value={siteDraft.contactEmail} onChange={(value) => setSiteDraft({ ...siteDraft, contactEmail: value })} />
        <AboutEditor entries={siteDraft.resumeEntries} links={siteDraft.profileLinks} onEntriesChange={(resumeEntries) => setSiteDraft((current) => ({ ...current, resumeEntries }))} onLinksChange={(profileLinks) => setSiteDraft((current) => ({ ...current, profileLinks }))} busy={busy} />
        <div className="admin-actions"><a href="/about" target="_blank" rel="noopener noreferrer">ABOUT 보기 ↗</a><button className="primary-button" onClick={() => void saveSettings()} disabled={busy || ordering}>{busy ? "저장 중…" : "정보 저장"}</button></div></div></>}
      {message && <p className="admin-message" role="status">{message}</p>}
    </main></div>;
}
