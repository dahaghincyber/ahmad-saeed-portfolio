import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ViewModeProvider } from "@/context/ViewModeContext";
import SiteShell from "@/components/SiteShell";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/data/site";
import { resolveAllCovers } from "@/lib/media";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500"],
  variable: "--font-arabic",
  display: "swap",
});

const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Ahmad Saeed — Executive Producer & Format Creator",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Ahmad Saeed — Executive Producer & Format Creator",
    template: "%s — Ahmad Saeed",
  },
  description:
    "The bilingual portfolio of Ahmad Saeed, executive producer and format creator working across reality formats, scripted drama and international documentaries.",
  keywords: [
    "Ahmad Saeed",
    "executive producer",
    "format creator",
    "reality formats",
    "documentary",
    "television",
    "أحمد سعيد",
    "منتج تنفيذي",
  ],
  authors: [{ name: "Ahmad Saeed" }],
  creator: "Ahmad Saeed",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_AR"],
    url: site.url,
    siteName: "Ahmad Saeed",
    title: "Ahmad Saeed — Executive Producer & Format Creator",
    description:
      "Reality formats, scripted drama and international documentaries. Selected works 2014—2025.",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmad Saeed — Executive Producer & Format Creator",
    description:
      "Reality formats, scripted drama and international documentaries. Selected works 2014—2025.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  alternates: {
    canonical: "/",
  },
};

const languageScript = `(function(){try{var lang=localStorage.getItem('as-lang');if(lang==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl';}if(sessionStorage.getItem('as-preloader-seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('preloader-seen');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const covers = resolveAllCovers();

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body
        className={`${inter.variable} ${jetBrainsMono.variable} ${plexArabic.variable}`}
      >
        <LanguageProvider>
          <ViewModeProvider>
            <SmoothScroll />
            <SiteShell covers={covers}>{children}</SiteShell>
          </ViewModeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
