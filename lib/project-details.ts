import type { Project } from "./archive";

export function projectDetails(project: Project, language: "ko" | "en") {
  const text = (ko: string, en: string) => language === "ko" ? ko || en : en || ko;
  const content = text(project.bodyKo, project.bodyEn);
  // The portfolio stores this editable information in a final labelled paragraph.
  const match = content.match(/(?:^|\n\n)(?:유형|Type):\s*([^\n]+)\n(?:프로그램|Program):\s*([^\n]+)(?:\n(?:층수|Floors):\s*([^\n]+))?\s*$/);
  return {
    body: match ? content.slice(0, match.index).trimEnd() : content,
    metadata: [
      [text("연도", "Year"), project.year],
      [text("위치", "Location"), text(project.locationKo, project.locationEn)],
      [text("유형", "Type"), match?.[1]?.trim()],
      [text("프로그램", "Program"), match?.[2]?.trim()],
      [text("층수", "Floors"), match?.[3]?.trim()],
      [text("역할", "Role"), text(project.roleKo, project.roleEn)],
      [text("매체", "Medium"), text(project.mediumKo, project.mediumEn)],
    ].filter((row): row is [string, string] => Boolean(row[1])),
  };
}
