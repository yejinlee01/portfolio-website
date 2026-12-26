import ArchiveClient from "../archive-client";
import { archive } from "@/lib/archive";

export default function Works() {
  return <ArchiveClient {...archive} />;
}
