import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { isArchiveAdmin } from "@/lib/admin-auth";

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  if (!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(key) || !env.DB || !env.BUCKET) return new Response(null, { status: 404 });
  const image = await env.DB.prepare("SELECT p.status FROM project_images i JOIN projects p ON p.id=i.project_id WHERE i.storage_key=? LIMIT 1").bind(key).first<{ status: string }>();
  if (image?.status !== "published" && !(await isArchiveAdmin())) return new Response(null, { status: 404 });
  const object = await env.BUCKET.get(key);
  if (!object) return new Response(null, { status: 404 });
  const contentType = object.httpMetadata?.contentType || "application/octet-stream";
  return new Response(object.body, { headers: { "Content-Type": contentType, "Cache-Control": image?.status === "published" ? "public, max-age=3600" : "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
