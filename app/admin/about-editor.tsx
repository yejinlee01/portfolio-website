"use client";

import { resumeSections, type ProfileLink, type ResumeEntry } from "@/lib/about-content";

function TextField({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea rows={3} value={value} onChange={(event) => onChange(event.target.value)} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}</label>;
}

function move<T>(items: T[], index: number, direction: number): T[] {
  const next = [...items]; const target = index + direction;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function AboutEditor({ entries, links, onEntriesChange, onLinksChange, busy }: {
  entries: ResumeEntry[]; links: ProfileLink[]; onEntriesChange: (items: ResumeEntry[]) => void; onLinksChange: (items: ProfileLink[]) => void; busy: boolean;
}) {
  const updateEntry = (index: number, patch: Partial<ResumeEntry>) => onEntriesChange(entries.map((item, i) => i === index ? { ...item, ...patch } : item));
  const updateLink = (index: number, patch: Partial<ProfileLink>) => onLinksChange(links.map((item, i) => i === index ? { ...item, ...patch } : item));
  return <>
    <section className="settings-repeat-section" aria-labelledby="resume-editor-title">
      <div className="settings-repeat-heading"><h2 id="resume-editor-title">이력 / CV</h2><span>{entries.length} / 100</span></div>
      <p className="admin-help">학력·경력·전시·수상 등을 추가하세요. 위에서부터 입력한 순서로 ABOUT에 표시됩니다. 영어는 선택 사항이며, 비워 두면 한국어가 표시됩니다.</p>
      {!entries.length && <p className="settings-empty">아직 등록된 이력이 없습니다.</p>}
      {entries.map((entry, index) => <fieldset className="settings-repeat-card" key={entry.id} disabled={busy}>
        <legend>이력 {String(index + 1).padStart(2, "0")}</legend>
        <div className="admin-grid">
          <label className="admin-field"><span>분류</span><select value={entry.section} onChange={(event) => updateEntry(index, { section: event.target.value as ResumeEntry["section"] })}>{resumeSections.map((section) => <option value={section.value} key={section.value}>{section.ko} / {section.en}</option>)}</select></label>
          <TextField label="연도 · 기간" value={entry.period} onChange={(period) => updateEntry(index, { period })} />
          <TextField label="항목명 / 한국어" value={entry.titleKo} onChange={(titleKo) => updateEntry(index, { titleKo })} />
          <TextField label="Title / English" value={entry.titleEn} onChange={(titleEn) => updateEntry(index, { titleEn })} />
          <TextField label="상세 내용 / 한국어" value={entry.descriptionKo} onChange={(descriptionKo) => updateEntry(index, { descriptionKo })} multiline />
          <TextField label="Details / English" value={entry.descriptionEn} onChange={(descriptionEn) => updateEntry(index, { descriptionEn })} multiline />
        </div>
        <div className="settings-item-actions"><button type="button" aria-label={`이력 ${index + 1} 위로`} disabled={index === 0} onClick={() => onEntriesChange(move(entries, index, -1))}>↑ 위로</button><button type="button" aria-label={`이력 ${index + 1} 아래로`} disabled={index === entries.length - 1} onClick={() => onEntriesChange(move(entries, index, 1))}>↓ 아래로</button><button type="button" onClick={() => onEntriesChange(entries.filter((_, i) => i !== index))}>이력 삭제</button></div>
      </fieldset>)}
      <button className="settings-add-button" type="button" disabled={busy || entries.length >= 100} onClick={() => onEntriesChange([...entries, { id: crypto.randomUUID(), section: "education", period: "", titleKo: "", titleEn: "", descriptionKo: "", descriptionEn: "" }])}>+ 이력 추가</button>
    </section>
    <section className="settings-repeat-section" aria-labelledby="links-editor-title">
      <div className="settings-repeat-heading"><h2 id="links-editor-title">계정 · 외부 링크</h2><span>{links.length} / 20</span></div>
      <p className="admin-help">Instagram, Behance, LinkedIn, 블로그 등 원하는 이름과 프로필 주소를 입력하세요. 주소는 https://로 시작해야 하며, 저장하면 ABOUT에서 새 창으로 열립니다.</p>
      {!links.length && <p className="settings-empty">아직 연결한 계정이 없습니다.</p>}
      {links.map((link, index) => <fieldset className="settings-repeat-card" key={link.id} disabled={busy}>
        <legend>링크 {String(index + 1).padStart(2, "0")}</legend>
        <div className="admin-grid"><TextField label="표시 이름" value={link.label} onChange={(label) => updateLink(index, { label })} /><label className="admin-field"><span>프로필 주소 (https://)</span><input type="url" inputMode="url" placeholder="https://www.instagram.com/yourname/" value={link.url} onChange={(event) => updateLink(index, { url: event.target.value })} /></label></div>
        <div className="settings-item-actions"><button type="button" aria-label={`링크 ${index + 1} 위로`} disabled={index === 0} onClick={() => onLinksChange(move(links, index, -1))}>↑ 위로</button><button type="button" aria-label={`링크 ${index + 1} 아래로`} disabled={index === links.length - 1} onClick={() => onLinksChange(move(links, index, 1))}>↓ 아래로</button><button type="button" onClick={() => onLinksChange(links.filter((_, i) => i !== index))}>링크 삭제</button></div>
      </fieldset>)}
      <button className="settings-add-button" type="button" disabled={busy || links.length >= 20} onClick={() => onLinksChange([...links, { id: crypto.randomUUID(), label: "", url: "" }])}>+ 링크 추가</button>
    </section>
  </>;
}
