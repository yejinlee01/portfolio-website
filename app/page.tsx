import { readArchive } from "@/lib/archive";
import LandingMap from "./landing-map";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { projects, settings } = await readArchive();
  return <LandingMap projects={projects} title={settings.siteTitle} hasContact={Boolean(settings.contactEmail || settings.profileLinks.length)} />;
}
