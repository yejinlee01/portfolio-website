import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";

const types: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  if (!env.BUCKET) return Response.json({ error: "이미지 저장소에 연결할 수 없습니다." }, { status: 503 });
  const data = await request.formData();
  const file = data.get("file");
  if (!(file instanceof File) || !types[file.type] || file.size === 0 || file.size > 12 * 1024 * 1024) {
    return Response.json({ error: "12MB 이하의 JPG, PNG, WebP 또는 GIF 이미지를 선택해 주세요." }, { status: 400 });
  }
  const key = `${crypto.randomUUID()}.${types[file.type]}`;
  await env.BUCKET.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return Response.json({ key, url: `/media/${key}` });
}
