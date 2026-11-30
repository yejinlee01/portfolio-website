import ArchiveClient from "../archive-client";
import { readArchive } from "@/lib/archive";
import { isArchiveAdmin } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
export default async function About() {
  const [archive, admin] = await Promise.all([readArchive(), isArchiveAdmin()]);
  return <ArchiveClient {...archive} admin={admin} initialSection="about" />;
}
