import { z } from "zod";

export const resumeSections = [
  { value: "education", ko: "학력", en: "Education" },
  { value: "experience", ko: "경력", en: "Experience" },
  { value: "awards", ko: "수상 및 선정", en: "Awards / Honors" },
  { value: "publications", ko: "출판", en: "Publications" },
  { value: "other", ko: "교외 활동", en: "Extracurricular Activities" },
  { value: "exhibitions", ko: "전시", en: "Exhibitions" },
  { value: "languages", ko: "언어", en: "Languages" },
  { value: "skills", ko: "사용 도구", en: "Skills" },
] as const;

const entrySchema = z.object({
  id: z.string().min(1).max(80),
  section: z.enum(["education", "experience", "awards", "publications", "other", "exhibitions", "languages", "skills"]),
  period: z.string().trim().max(80),
  titleKo: z.string().trim().max(300),
  titleEn: z.string().trim().max(300),
  descriptionKo: z.string().trim().max(2000),
  descriptionEn: z.string().trim().max(2000),
}).refine((entry) => Boolean(entry.titleKo || entry.titleEn), "이력의 항목명을 한국어 또는 영어로 입력해 주세요.");

const linkSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().max(2048).url().refine((value) => {
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; }
    catch { return false; }
  }, "프로필 링크는 https://로 시작하는 전체 주소를 입력해 주세요."),
});

export const resumeEntriesSchema = z.array(entrySchema).max(100).refine((items) => new Set(items.map((item) => item.id)).size === items.length, "이력 항목이 중복되었습니다.");
export const profileLinksSchema = z.array(linkSchema).max(20).refine((items) => new Set(items.map((item) => item.id)).size === items.length, "링크 항목이 중복되었습니다.");
export type ResumeEntry = z.infer<typeof entrySchema>;
export type ProfileLink = z.infer<typeof linkSchema>;

export function parseStoredArray(value: unknown): unknown {
  if (typeof value !== "string") return value ?? [];
  try { return JSON.parse(value); } catch { return []; }
}
