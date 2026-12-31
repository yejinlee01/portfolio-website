import content from "@/content/portfolio.json";

// All site content lives in content/portfolio.json. Array order is display order.
export type Category = { id: string; nameKo: string; nameEn: string };
export type ProjectImage = { id: string; file: string; width: number; height: number; altKo: string; altEn: string };
export type Project = {
  id: string; titleKo: string; titleEn: string; year: string;
  typeKo: string; typeEn: string; locationKo: string; locationEn: string; scaleKo: string; scaleEn: string;
  roleKo: string; roleEn: string; awardKo: string; awardEn: string;
  videoUrl: string; summaryKo: string; summaryEn: string; bodyKo: string; bodyEn: string;
  categoryIds: string[]; images: ProjectImage[];
};
export type ResumeEntry = { id: string; section: string; period: string; titleKo: string; titleEn: string; descriptionKo: string; descriptionEn: string };
export type ProfileLink = { id: string; label: string; url: string };
export type Settings = {
  siteTitle: string; footerKo: string; footerEn: string; aboutKo: string; aboutEn: string;
  contactEmail: string; resumeEntries: ResumeEntry[]; profileLinks: ProfileLink[]; landingImages: string[];
};

export const archive: { settings: Settings; categories: Category[]; projects: Project[] } = content;
