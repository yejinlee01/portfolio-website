import { env } from "cloudflare:workers";
import { requireAdminResponse } from "@/lib/admin-auth";

// Import the exact original snapshot through the ordinary owner login.
// Copy-only: this action never updates or deletes existing records or images.
const SNAPSHOT_HASH = "dac33637b4953ba0499a3cb477b48d3139094ed2f95c883054549fec3d40f5b7";
const MEDIA = new Set<string>(["96ebefee-6466-48ca-82f6-ce5ec092c13c.png","b39da70e-de22-4395-ac24-2686aa5830f4.jpg","843fdc8f-6da0-48e8-92c6-5daa159f0784.jpg","7c002fcc-6e5f-4cbb-824e-ab971abcbb51.png","2e51f6ac-0937-491c-a2e0-c1f1c68353e5.jpg","2847d7c2-1db0-4d11-b61e-1b57229c6348.jpg","89309a3c-7f31-4b55-95c1-73632b34ca6e.png","1b121090-8c26-436f-b2ec-d371e5697e40.png","7c5c681c-81c3-4fa7-b0d0-3b3d49b4e29f.png","1d25240f-a71f-4f61-aba5-007af02bafc7.png","03bd4f2b-efac-4ce7-9c44-6d63f2f52558.png","759923fe-0d54-485f-af85-dcc0f871dadc.png","bf78dac3-acff-4c9d-84aa-dfe99b2e3951.jpg","8870b0fd-f2c0-4dd9-b06e-7a2c86dc766d.png","2d292ad5-9bb0-4521-a3b4-859e6870f6f4.png","9354855f-3a50-4a38-8cdd-7e5953266a60.png","53c78821-c6ec-46a8-b1ea-9547470ba7ba.png","11d1b23d-8657-459c-b722-b15a7bae4aca.png","c37d2c32-b10b-4b90-a561-c628e4e04fdc.jpg","5691e202-af0d-48b2-9948-8afaa07164e1.jpg","341c3d6f-09a0-428a-b98d-a22f0e923ecd.png"]);
const TABLES = {
  categories: ["id","name_ko","name_en","sort_order"],
  projects: ["id","title_ko","title_en","summary_ko","summary_en","body_ko","body_en","year","role_ko","role_en","medium_ko","medium_en","location_ko","location_en","video_url","status","sort_order","created_at","updated_at"],
  project_categories: ["project_id","category_id"],
  project_images: ["id","project_id","storage_key","alt_ko","alt_en","sort_order"],
  site_settings: ["id","about_ko","about_en","contact_email","site_title","footer_ko","footer_en","resume_entries","profile_links"],
} as const;

const hash = async (value: ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", value))).map((n) => n.toString(16).padStart(2,"0")).join("");
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function PUT(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!MEDIA.has(key) || !env.BUCKET) return json({ error: "Unknown file" }, 400);
  if (await env.BUCKET.head(key)) return json({ copied: true });
  const type = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" }[key.split(".").at(-1) ?? ""];
  const length = Number(request.headers.get("content-length"));
  if (!type || request.headers.get("content-type")?.split(";")[0] !== type || length < 1 || length > 12*1024*1024) return json({ error: "Invalid image" }, 400);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength !== length) return json({ error: "Invalid image size" }, 400);
  await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: type } });
  return json({ copied: true });
}

export async function POST(request: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  const db = env.DB;
  if (!db || !env.BUCKET) return json({ error: "Storage unavailable" }, 503);
  if (await db.prepare("SELECT id FROM projects LIMIT 1").first()) return json({ error: "Archive already initialized" }, 409);
  const length = Number(request.headers.get("content-length"));
  if (length < 1 || length > 2*1024*1024) return json({ error: "Invalid snapshot size" }, 400);
  const bytes = await request.arrayBuffer();
  if (await hash(bytes) !== SNAPSHOT_HASH) return json({ error: "Invalid snapshot" }, 400);
  const snapshot = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, Record<string, unknown>[]>;
  const writes = Object.entries(TABLES).flatMap(([table, columns]) => snapshot[table].map((row) =>
    db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`).bind(
      ...columns.map((key) => row[key] == null || ["string","number"].includes(typeof row[key]) ? (row[key] ?? null) : JSON.stringify(row[key])),
    ),
  ));
  await db.batch(writes);
  return json({ copied: true, counts: Object.fromEntries(Object.keys(TABLES).map((table) => [table, snapshot[table].length])) });
}
