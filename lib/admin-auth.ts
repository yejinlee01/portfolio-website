import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";

export async function isArchiveAdmin() {
  const user = await getChatGPTUser();
  if (!user) return false;
  const configuredEmail = (env as Cloudflare.Env).ARCHIVE_ADMIN_EMAIL?.trim().toLowerCase();
  // Fail closed: only the configured owner may manage this archive in any environment.
  return Boolean(configuredEmail) && user.email.trim().toLowerCase() === configuredEmail;
}

export async function requireAdminResponse() {
  return (await isArchiveAdmin()) ? null : Response.json({ error: "사이트 소유자만 관리할 수 있습니다." }, { status: 403, headers: { "Cache-Control": "no-store" } });
}
