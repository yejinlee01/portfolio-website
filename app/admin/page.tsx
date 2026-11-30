import { redirect } from "next/navigation";
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from "@/app/chatgpt-auth";
import { isArchiveAdmin } from "@/lib/admin-auth";
import { readArchive } from "@/lib/archive";
import AdminClient from "./admin-client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await getChatGPTUser();
  if (!user) redirect(chatGPTSignInPath("/admin"));
  if (!(await isArchiveAdmin())) return <main style={{ padding: "4rem", fontFamily: "sans-serif" }}><h1>사이트 소유자만 접근할 수 있습니다.</h1><p>이 사이트를 만든 ChatGPT 계정으로 로그인해 주세요.</p><a href={chatGPTSignOutPath("/admin")} target="_top">다른 계정으로 로그인</a><p><a href="/">사이트로 돌아가기</a></p></main>;
  const archive = await readArchive(true);
  if (!archive.projects.length && !archive.categories.length) redirect("/admin/import-archive");
  return <AdminClient {...archive} />;
}
