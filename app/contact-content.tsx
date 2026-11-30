import type { Settings } from "@/lib/archive";

export default function ContactContent({ settings, language, admin }: { settings: Settings; language: "ko" | "en"; admin: boolean }) {
  const text = (ko: string, en: string) => language === "ko" ? ko : en;
  const { contactEmail, profileLinks } = settings;
  return <section className="about-section contact-section">
    <span className="mono-label">CONTACT / {settings.siteTitle}</span>
    <div className="about-content contact-content">
      <h1>{text("연락처", "Contact")}</h1>
      {contactEmail && <section className="contact-group" aria-labelledby="contact-email-heading">
        <h2 className="mono-label" id="contact-email-heading">EMAIL</h2>
        <p>{text("작업과 협업에 관한 문의는 이메일로 보내 주세요.", "For project and collaboration inquiries, please get in touch by email.")}</p>
        <a className="contact-email" href={`mailto:${contactEmail}`}>{contactEmail} <span aria-hidden="true">↗</span></a>
      </section>}
      {profileLinks.length > 0 && <section className="contact-group" aria-labelledby="contact-links-heading">
        <h2 className="mono-label" id="contact-links-heading">ELSEWHERE</h2>
        <div className="about-links">{profileLinks.map((link) => <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span><span className="sr-only">{text(" (새 창)", " (opens in a new tab)")}</span></a>)}</div>
      </section>}
      {!contactEmail && !profileLinks.length && <p>{text("아직 등록된 연락처가 없습니다.", "Contact details are not available yet.")}</p>}
      {admin && <a className="lemon-link" href="/admin?tab=about">{text("연락처와 링크 수정", "Edit contact and links")} ↗</a>}
    </div>
  </section>;
}
