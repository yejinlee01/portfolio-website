import type { Metadata } from "next";
import "./globals.css";
import { archive } from "@/lib/archive";

export const metadata: Metadata = {
  title: archive.settings.siteTitle,
  description: archive.settings.footerEn || archive.settings.footerKo,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
