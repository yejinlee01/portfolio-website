import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projectCategories, projectImages, projects, siteSettings } from "@/db/schema";
import { applyPortfolioProjectCopy } from "./portfolio-projects";
import { applyPortfolioCv } from "./portfolio-cv";
import { siteDefaults } from "./site-defaults";
import portfolioPreview from "./portfolio-preview.json";

export type Category = typeof categories.$inferSelect;
export type ProjectImage = typeof projectImages.$inferSelect;
export type Project = typeof projects.$inferSelect & {
  categoryIds: string[];
  images: ProjectImage[];
};
export type Settings = typeof siteSettings.$inferSelect;
const preview = portfolioPreview as { categories: Category[]; projects: Project[]; settings: Settings };

const withPortfolioCv = (settings: Settings): Settings => ({ ...settings, resumeEntries: applyPortfolioCv(settings.resumeEntries) });

const defaultSettings: Settings = { id: "main", aboutKo: "", aboutEn: "", contactEmail: "", resumeEntries: [], profileLinks: [], ...siteDefaults };

export async function readSiteSettings(): Promise<Settings> {
  const rows = await getDb().select().from(siteSettings).where(eq(siteSettings.id, "main"));
  return withPortfolioCv(rows[0] ?? preview.settings);
}

export async function readArchive(includeDrafts = false) {
  const db = getDb();
  const [allCategories, projectRows, joins, images, settingsRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.nameKo)),
    includeDrafts
      ? db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.createdAt))
      : db.select().from(projects).where(eq(projects.status, "published")).orderBy(asc(projects.sortOrder), asc(projects.createdAt)),
    db.select().from(projectCategories),
    db.select().from(projectImages).orderBy(asc(projectImages.sortOrder)),
    db.select().from(siteSettings).where(eq(siteSettings.id, "main")),
  ]);
  if (!includeDrafts && !allCategories.length && !projectRows.length && !settingsRows.length) return { ...preview, projects: preview.projects.map(applyPortfolioProjectCopy), settings: withPortfolioCv(preview.settings) };
  const projectList: Project[] = projectRows.map((project) => ({
    ...project,
    categoryIds: joins.filter((item) => item.projectId === project.id).map((item) => item.categoryId),
    images: images.filter((item) => item.projectId === project.id),
  }));
  return {
    categories: allCategories,
    projects: projectList.map(applyPortfolioProjectCopy),
    settings: withPortfolioCv(settingsRows[0] ?? (includeDrafts ? preview.settings : defaultSettings)),
  };
}

