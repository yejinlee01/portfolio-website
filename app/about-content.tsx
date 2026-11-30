import type { Settings } from "@/lib/archive";
import { resumeSections } from "@/lib/about-content";

export default function AboutContent({ settings, language, admin }: { settings: Settings; language: "ko" | "en"; admin: boolean }) {
  const t = (ko: string, en: string) => language === "ko" ? ko || en : en || ko;

  return <section className="resume-page" aria-labelledby="about-name">
    <div className="resume-identity">
      <div><h1 id="about-name">{settings.siteTitle}</h1></div>
      <div className="resume-contact">{settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
        {settings.profileLinks.map(link => <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span><span className="sr-only">{t(" (새 창)", " (opens in a new tab)")}</span></a>)}
      </div>
    </div>

    {resumeSections.map((section) => {
      const entries = settings.resumeEntries.filter((entry) => entry.section === section.value);
      const showAdd = admin && section.value === "education" && !entries.length;
      if (!entries.length && !showAdd) return null;
      const headingId = `resume-${section.value}`;
      return <section className="resume-section" key={section.value} aria-labelledby={headingId}>
        <h2 id={headingId} className="resume-label">{section.en}</h2>
        <div className="resume-section-body">
          {entries.map((entry) => {
            const description = t(entry.descriptionKo, entry.descriptionEn);
            return <div className={entry.period ? "resume-entry" : "resume-entry resume-entry-undated"} key={entry.id}>
              {entry.period && <span className="resume-period">{entry.period}</span>}
              <div><h3>{t(entry.titleKo, entry.titleEn)}</h3>{description && <p>{description}</p>}</div>
            </div>;
          })}
          {showAdd && <a href="/admin?tab=about#resume-editor-title">{t("학력 추가", "Add education")} ↗</a>}
        </div>
      </section>;
    })}
  </section>;
}
