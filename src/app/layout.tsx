import type { Metadata, Viewport } from "next";
import { Golos_Text } from "next/font/google";
import { bootScript, polyfillScript } from "@/lib/boot";
import { getIntro, getRepos } from "@/lib/content";
import { site } from "@/site.config";
import { BASE } from "@/lib/base";
import { ogImage } from "@/lib/og-meta";
import "./globals.css";
import { plain } from "@posticum/markup/rich";
import { InlineScript, ThemeScript } from "@/components/inline-script";

const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-golos" });

export const metadata: Metadata = {
  title: { default: plain(site.tagline ? `${site.name}. ${site.tagline}` : site.name), template: `%s. ${plain(site.name)}` },
  description: plain(site.about.join(" ")),
  // Месенджери приймають лише повну адресу картинки прев'ю, тому їй потрібна адреса сайту (SITE_URL на хостингу).
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  openGraph: { siteName: plain(site.name), locale: site.locale, type: "website", ...ogImage("/", plain(site.tagline ? `${site.name}. ${site.tagline}` : site.name)).openGraph },
  twitter: ogImage("/", plain(site.name)).twitter,
  // Сайт має власну темну тему. Без цього Dark Reader перефарбовує її вдруге й ламає гідратацію.
  other: { "darkreader-lock": "true" },
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.lang} className={golos.variable} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <InlineScript html={polyfillScript} />
        <ThemeScript />
        <InlineScript html={bootScript([...(getIntro() ? [getIntro()!.slug] : []), ...getRepos().map((r) => r.slug)], `${BASE}/`)} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
