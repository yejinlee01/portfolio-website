import ArchiveClient from "../archive-client";
import { archive } from "@/lib/archive";

export default function About() {
  return <ArchiveClient {...archive} initialSection="about" />;
}
