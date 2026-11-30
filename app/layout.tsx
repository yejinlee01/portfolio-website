import type { Metadata } from "next";
import "./globals.css";
import { readSiteSettings } from "@/lib/archive";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await readSiteSettings();
  return {
  title: settings.siteTitle,
  description: settings.footerEn || settings.footerKo,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
