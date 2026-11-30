import ArchiveClient from "../archive-client";
import { readArchive } from "@/lib/archive";
import { isArchiveAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function Works({ searchParams }: { searchParams?: Promise<{ view?: string; project?: string }> }) {
  const [archive, admin, query] = await Promise.all([readArchive(), isArchiveAdmin(), searchParams]);
  const open = archive.projects.find((project) => project.id === query?.project)?.id;
  return <ArchiveClient {...archive} admin={admin} initialView={query?.view === "index" ? "index" : "grid"} initialOpenId={open} />;
}
