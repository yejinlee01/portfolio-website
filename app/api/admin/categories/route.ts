import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return Response.json({ error: "입력 형식을 확인해 주세요." }, { status: 400 }); }
  const nameKo = typeof input.nameKo === "string" ? input.nameKo.trim().slice(0, 80) : "";
  const nameEn = typeof input.nameEn === "string" ? input.nameEn.trim().slice(0, 80) : "";
  if (!nameKo || !nameEn) return Response.json({ error: "분류 이름을 두 언어로 입력해 주세요." }, { status: 400 });
  const id = typeof input.id === "string" && input.id ? input.id.slice(0, 100) : crypto.randomUUID();
  if (!env.DB) return Response.json({ error: "저장소에 연결할 수 없습니다." }, { status: 503 });
  await env.DB.prepare("INSERT INTO categories (id,name_ko,name_en,sort_order) VALUES (?,?,?,(SELECT COALESCE(MAX(sort_order),-1)+1 FROM categories)) ON CONFLICT(id) DO UPDATE SET name_ko=excluded.name_ko,name_en=excluded.name_en").bind(id, nameKo, nameEn).run();
  return Response.json({ id });
}
