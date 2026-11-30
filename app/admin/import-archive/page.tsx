import { redirect } from "next/navigation";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { isArchiveAdmin } from "@/lib/admin-auth";
import ImportArchive from "./import-client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function ImportArchivePage() {
  await requireChatGPTUser("/admin/import-archive");
  if (!(await isArchiveAdmin())) redirect("/admin");
  return <ImportArchive />;
}
