import { archive } from "@/lib/archive";
import LandingMap from "./landing-map";

export default function Home() {
  return <LandingMap projects={archive.projects} imageIds={archive.settings.landingImages} title={archive.settings.siteTitle} />;
}
