import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";

const str = (value: unknown, max = 4000) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return Response.json({ error: "입력 형식을 확인해 주세요." }, { status: 400 }); }
  const id = str(input.id, 100) || crypto.randomUUID();
  const now = new Date().toISOString();
  const status = input.status === "published" ? "published" : "draft";
  const fields = ["titleKo", "titleEn", "summaryKo", "summaryEn", "bodyKo", "bodyEn", "year", "roleKo", "roleEn", "mediumKo", "mediumEn", "locationKo", "locationEn", "videoUrl"] as const;
  const values = Object.fromEntries(fields.map((key) => [key, str(input[key], key.startsWith("body") ? 20000 : 4000)])) as Record<(typeof fields)[number], string>;
  if (status === "published" && (!values.titleKo || !values.titleEn || !values.summaryKo || !values.summaryEn)) {
    return Response.json({ error: "공개하려면 한·영 제목과 짧은 소개를 모두 입력해 주세요." }, { status: 400 });
  }
  if (values.videoUrl) {
    try { if (new URL(values.videoUrl).protocol !== "https:") throw new Error(); }
    catch { return Response.json({ error: "영상 링크는 https 주소로 입력해 주세요." }, { status: 400 }); }
  }
  const categoryIds = Array.isArray(input.categoryIds) ? [...new Set(input.categoryIds.filter((item): item is string => typeof item === "string"))].slice(0, 20) : [];
  const images = Array.isArray(input.images) ? input.images.slice(0, 40) as Record<string, unknown>[] : [];
  if (images.some((image) => !str(image.storageKey, 200) || !/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(str(image.storageKey, 200)))) {
    return Response.json({ error: "이미지 정보를 확인해 주세요." }, { status: 400 });
  }
  const database = env.DB;
  if (!database) return Response.json({ error: "저장소에 연결할 수 없습니다." }, { status: 503 });
  const existing = await database.prepare("SELECT id FROM projects WHERE id = ?").bind(id).first();
  const knownCategories = categoryIds.length ? await database.prepare(`SELECT id FROM categories WHERE id IN (${categoryIds.map(() => "?").join(",")})`).bind(...categoryIds).all() : { results: [] };
  if (knownCategories.results.length !== categoryIds.length) return Response.json({ error: "존재하지 않는 분류가 포함되어 있습니다." }, { status: 400 });
  const statements = [
    database.prepare(`INSERT INTO projects (id,title_ko,title_en,summary_ko,summary_en,body_ko,body_en,year,role_ko,role_en,medium_ko,medium_en,location_ko,location_en,video_url,status,sort_order,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,(SELECT COALESCE(MAX(sort_order),-1)+1 FROM projects),?,?)
      ON CONFLICT(id) DO UPDATE SET title_ko=excluded.title_ko,title_en=excluded.title_en,summary_ko=excluded.summary_ko,summary_en=excluded.summary_en,body_ko=excluded.body_ko,body_en=excluded.body_en,year=excluded.year,role_ko=excluded.role_ko,role_en=excluded.role_en,medium_ko=excluded.medium_ko,medium_en=excluded.medium_en,location_ko=excluded.location_ko,location_en=excluded.location_en,video_url=excluded.video_url,status=excluded.status,updated_at=excluded.updated_at`)
      .bind(id, values.titleKo, values.titleEn, values.summaryKo, values.summaryEn, values.bodyKo, values.bodyEn, values.year, values.roleKo, values.roleEn, values.mediumKo, values.mediumEn, values.locationKo, values.locationEn, values.videoUrl, status, now, now),
    database.prepare("DELETE FROM project_categories WHERE project_id = ?").bind(id),
    database.prepare("DELETE FROM project_images WHERE project_id = ?").bind(id),
    ...categoryIds.map((categoryId) => database.prepare("INSERT INTO project_categories (project_id,category_id) VALUES (?,?)").bind(id, categoryId)),
    ...images.map((image, index) => database.prepare("INSERT INTO project_images (id,project_id,storage_key,alt_ko,alt_en,sort_order) VALUES (?,?,?,?,?,?)").bind(str(image.id, 100) || crypto.randomUUID(), id, str(image.storageKey, 200), str(image.altKo, 300), str(image.altEn, 300), index)),
  ];
  try { await database.batch(statements); }
  catch { return Response.json({ error: "저장에 실패했습니다. 다시 시도해 주세요." }, { status: 500 }); }
  return Response.json({ id, created: !existing });
}
