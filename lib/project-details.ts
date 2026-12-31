import type { Project } from "./archive";

export function projectDetails(project: Project, language: "ko" | "en") {
  const text = (ko: string, en: string) => language === "ko" ? ko || en : en || ko;
  const type = text(project.typeKo, project.typeEn);
  // Titles are stored as "name: subtitle"; the subtitle is set in a lighter weight.
  const [name, ...subtitle] = text(project.titleKo, project.titleEn).split(": ");
  return {
    name,
    subtitle: subtitle.join(": "),
    body: text(project.bodyKo, project.bodyEn),
    metadata: [
      type ? [text("유형", "Type"), [type, project.year].filter(Boolean).join(", ")] : [text("연도", "Year"), project.year],
      [text("위치", "Location"), text(project.locationKo, project.locationEn)],
      [text("규모", "Scale"), text(project.scaleKo, project.scaleEn)],
      [text("역할", "Role"), text(project.roleKo, project.roleEn)],
      [text("수상", "Award"), text(project.awardKo, project.awardEn)],
    ].filter((row): row is [string, string] => Boolean(row[1])),
  };
}
