import { readArchive } from "@/lib/archive";
import { searchProjects } from "@/lib/project-search";
import { mapThumbnailUrl } from "@/lib/media";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 200) ?? "";
  if (!query) return Response.json({ projects: [], total: 0 });
  const archive = await readArchive();
  const matches = searchProjects(archive.projects, archive.categories, query);
  return Response.json({ total: matches.length, projects: matches.slice(0, 30).map(project => ({
    id: project.id, titleKo: project.titleKo, titleEn: project.titleEn,
    year: project.year, image: project.images[0] ? mapThumbnailUrl(project.images[0].storageKey) : null,
  })) }, { headers: { "Cache-Control": "no-store" } });
}
