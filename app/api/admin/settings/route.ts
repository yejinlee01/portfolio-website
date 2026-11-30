import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";
import { siteDefaults } from "@/lib/site-defaults";
import { parseStoredArray, profileLinksSchema, resumeEntriesSchema } from "@/lib/about-content";

type StoredSettings = typeof siteDefaults & { aboutKo: string; aboutEn: string; contactEmail: string; resumeEntries: string; profileLinks: string };

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return Response.json({ error: "입력 형식을 확인해 주세요." }, { status: 400 }); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return Response.json({ error: "입력 형식을 확인해 주세요." }, { status: 400 });
  if (!env.DB) return Response.json({ error: "저장소에 연결할 수 없습니다." }, { status: 503 });
  const existing = await env.DB.prepare("SELECT site_title AS siteTitle, footer_ko AS footerKo, footer_en AS footerEn, about_ko AS aboutKo, about_en AS aboutEn, contact_email AS contactEmail, resume_entries AS resumeEntries, profile_links AS profileLinks FROM site_settings WHERE id='main'").first<StoredSettings>();
  const saved = existing ?? { ...siteDefaults, aboutKo: "", aboutEn: "", contactEmail: "", resumeEntries: "[]", profileLinks: "[]" };
  const aboutKo = typeof input.aboutKo === "string" ? input.aboutKo.trim().slice(0, 10000) : saved.aboutKo;
  const aboutEn = typeof input.aboutEn === "string" ? input.aboutEn.trim().slice(0, 10000) : saved.aboutEn;
  const contactEmail = typeof input.contactEmail === "string" ? input.contactEmail.trim().slice(0, 254) : saved.contactEmail;
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return Response.json({ error: "이메일 주소를 확인해 주세요." }, { status: 400 });
  const siteTitle = typeof input.siteTitle === "string" ? input.siteTitle.trim() : saved.siteTitle;
  const footerKo = typeof input.footerKo === "string" ? input.footerKo.trim() : saved.footerKo;
  const footerEn = typeof input.footerEn === "string" ? input.footerEn.trim() : saved.footerEn;
  if (!siteTitle || siteTitle.length > 80) return Response.json({ error: "사이트 이름을 1~80자로 입력해 주세요." }, { status: 400 });
  if (footerKo.length > 500 || footerEn.length > 500) return Response.json({ error: "하단 문구는 언어별로 500자 이하로 입력해 주세요." }, { status: 400 });
  const resumeResult = resumeEntriesSchema.safeParse(input.resumeEntries === undefined ? parseStoredArray(saved.resumeEntries) : input.resumeEntries);
  if (!resumeResult.success) return Response.json({ error: "이력을 확인해 주세요. 항목명은 한 가지 언어 이상 입력하고, 최대 100개까지 등록할 수 있습니다." }, { status: 400 });
  const linksResult = profileLinksSchema.safeParse(input.profileLinks === undefined ? parseStoredArray(saved.profileLinks) : input.profileLinks);
  if (!linksResult.success) return Response.json({ error: "프로필 링크의 이름과 https://로 시작하는 전체 주소를 확인해 주세요. 최대 20개까지 등록할 수 있습니다." }, { status: 400 });
  await env.DB.prepare("INSERT INTO site_settings (id,about_ko,about_en,contact_email,site_title,footer_ko,footer_en,resume_entries,profile_links) VALUES ('main',?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET about_ko=excluded.about_ko,about_en=excluded.about_en,contact_email=excluded.contact_email,site_title=excluded.site_title,footer_ko=excluded.footer_ko,footer_en=excluded.footer_en,resume_entries=excluded.resume_entries,profile_links=excluded.profile_links").bind(aboutKo, aboutEn, contactEmail, siteTitle, footerKo, footerEn, JSON.stringify(resumeResult.data), JSON.stringify(linksResult.data)).run();
  return Response.json({ ok: true });
}
