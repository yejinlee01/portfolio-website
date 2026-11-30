import type { ResumeEntry } from "./about-content";

type CvRow = [id: string, period: string, title: string, description?: string];
const educationId = "e567fa70-60ae-48de-bba8-5da50385251b";
const exhibitionId = "8570ba75-c26a-4bb2-ae4b-580a5ef464e6";

const cv: [ResumeEntry["section"], CvRow[]][] = [
  ["education", [
    ["cv-textiles", "", "이화여자대학교 신산업융합대학 의류산업학과 주전공"],
    [educationId, "", "이화여자대학교 엘텍공과대학 건축학과 복수전공", "설계과목 GPA 4.37/4.5 · 건축전공 GPA 4.23/4.5 · 전체 GPA 4.20/4.5"],
  ]],
  ["experience", [
    ["cv-sua", "2026.07–2026.11", "SUA design Lab 인턴", "AI 기반의 공공건축 복합화 최적화 연구 보조 및 중간주택 관련 공모전 참여"],
    ["cv-open-house", "2025.10–2025.11", "오픈하우스 진행요원"],
    ["cv-lab", "2023.10–2024.03", "이화여자대학교 의류소재연구실 인턴", "AI 생성형 데이터 전처리 사업 참여, 소재 관련 실험 보조 및 학술문헌 조사"],
    ["cv-handsome", "2022.01–2022.08", "한섬 LATT, MINE VMD실 인턴", "매장 디자인 무드보드 제작, 상품 연출, 촬영 지원"],
  ]],
  ["awards", [
    ["cv-aik", "2026", "대한건축학회 학생작품전 우수상"],
    ["cv-graduation", "2026", "졸업설계작품 우수상"],
    ["cv-studio-7", "2026", "건축설계7 우수작품 선정"],
    ["cv-structure", "2025", "건축구조시스템 구조마스터 선정"],
    ["cv-studio-6", "2025", "건축설계6 우수작품 선정"],
    ["cv-studio-3", "2024", "건축설계3 우수작품 선정"],
    ["cv-studio-2", "2023", "건축설계2 우수작품 선정"],
    ["cv-expression", "2022", "디자인표현1 우수작품 선정"],
    ["cv-foundations", "2022", "디자인기초 우수작품 선정"],
  ]],
  ["publications", [
    ["cv-urban", "2025.12", "Urban Architecture"],
    ["cv-breathing", "2025.12", "Breathing Spaces: Rethinking Green and Open Areas in Dense Cities"],
    ["cv-container", "2024.12", "Container Units: From Creative Cuts to Vertical Layers"],
  ]],
  ["other", [
    ["cv-eaa", "2026.09–", "건축 AI 동아리 EAA"],
    ["cv-red", "2022.03–2022.06", "디자인 동아리 Re:D"],
    ["cv-caret", "2022.01–2022.07", "대학내일 트렌드 미디어 캐릿 자문단"],
  ]],
  ["exhibitions", [
    [exhibitionId, "2026.07", "청색공명", "ECC 대신갤러리"],
    ["cv-mayday", "2024.05–2024.06", "MAYDAY", "신촌 박스퀘어"],
    ["cv-color", "2021.06–2021.09", "Color-Full전", "온라인"],
  ]],
  ["languages", [
    ["cv-languages", "", "한국어 (Native), 영어 (Fluent), 일본어 (Intermediate)"],
  ]],
  ["skills", [
    ["cv-skills", "", "Rhino, SketchUp, AutoCAD, D5, Twinmotion, Enscape, Photoshop, Illustrator, InDesign, Premiere Pro"],
  ]],
];

export const portfolioCv: ResumeEntry[] = cv.flatMap(([section, rows]) =>
  rows.map(([id, period, titleKo, descriptionKo = ""]) => ({
    id, section, period, titleKo, descriptionKo, titleEn: "", descriptionEn: "",
  })),
);

export function applyPortfolioCv(entries: ResumeEntry[]) {
  const hasOriginalEducation = entries.some((entry) =>
    entry.id === educationId && !entry.period && entry.titleKo === "이화여자대학교" && entry.descriptionKo === "건축학과" && !entry.titleEn && !entry.descriptionEn,
  );
  const hasOriginalExhibition = entries.some((entry) =>
    entry.id === exhibitionId && !entry.period && entry.titleKo === "청색공명" && !entry.descriptionKo && !entry.titleEn && !entry.descriptionEn,
  );
  if (!hasOriginalEducation || !hasOriginalExhibition) return entries;

  return [...portfolioCv, ...entries.filter((entry) => entry.id !== educationId && entry.id !== exhibitionId)];
}
