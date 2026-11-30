import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";

const validIds = (value: unknown): value is string[] => Array.isArray(value) && value.length > 0 && value.length <= 1000 && value.every((id) => typeof id === "string" && id.length > 0 && id.length <= 100) && new Set(value).size === value.length;

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  let input: { type?: unknown; ids?: unknown; previousIds?: unknown };
  try { input = await request.json(); } catch { return Response.json({ error: "입력 형식을 확인해 주세요." }, { status: 400 }); }
  if (!input || (input.type !== "projects" && input.type !== "categories") || !validIds(input.ids) || !validIds(input.previousIds)) {
    return Response.json({ error: "정렬할 목록을 확인해 주세요." }, { status: 400 });
  }
  const database = env.DB;
  if (!database) return Response.json({ error: "저장소에 연결할 수 없습니다." }, { status: 503 });
  // Both identifiers are chosen from a fixed allowlist, never from user-supplied SQL.
  const table = input.type;
  const tieBreaker = table === "projects" ? "created_at" : "name_ko";
  try {
    const current = await database.prepare(`SELECT id FROM ${table} ORDER BY sort_order ASC, ${tieBreaker} ASC`).all<{ id: string }>();
    const ids = input.ids;
    const previousIds = input.previousIds;
    if (current.results.length !== ids.length || previousIds.length !== ids.length || current.results.some((item, index) => item.id !== previousIds[index]) || ids.some((id) => !previousIds.includes(id))) {
      return Response.json({ error: "다른 창에서 목록이 변경되었습니다. 새로고침한 뒤 순서를 다시 바꿔 주세요." }, { status: 409 });
    }
    await database.batch(ids.map((id, index) => database.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`).bind(index, id)));
    return Response.json({ saved: true });
  } catch {
    return Response.json({ error: "순서를 저장하지 못했습니다. 다시 시도해 주세요." }, { status: 500 });
  }
}
