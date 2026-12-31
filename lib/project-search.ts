import type { Category, Project } from "./archive";

const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, " ").trim();
export function searchProjects(projects: Project[], categories: Category[], query: string) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  return projects.filter(project => {
    const categoryNames = categories.filter(category => project.categoryIds.includes(category.id)).flatMap(category => [category.nameKo, category.nameEn]);
    const text = normalize([project.titleKo, project.titleEn, project.summaryKo, project.summaryEn, project.bodyKo, project.bodyEn, project.year, project.locationKo, project.locationEn, project.roleKo, project.roleEn, project.typeKo, project.typeEn, project.scaleKo, project.scaleEn, project.awardKo, project.awardEn, ...categoryNames].filter(Boolean).join(" "));
    return words.every(word => text.includes(word));
  });
}
