import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ContentProvider } from "@/context/ContentContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ViewModeProvider } from "@/context/ViewModeContext";
import SiteShell from "@/components/SiteShell";
import SmoothScroll from "@/components/SmoothScroll";
import { ENABLE_PERSIAN_PREVIEW, site } from "@/data/site";
import { resolveAllCovers } from "@/lib/media";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
});

const plexArabic = localFont({
  src: [
    {
      path: "./fonts/ibm-plex-sans-arabic-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-sans-arabic-500.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-arabic",
  display: "swap",
});

const vazirmatn = localFont({
  src: "./fonts/vazirmatn-arabic.woff2",
  weight: "300 500",
  style: "normal",
  variable: "--font-fa",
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

const bootstrapScript = `(function(){var root=document.documentElement;try{var lang=localStorage.getItem('as-lang');var fa=${ENABLE_PERSIAN_PREVIEW ? "true" : "false"};if(lang==='ar'||(fa&&lang==='fa')){root.lang=lang;root.dir='rtl';}}catch(e){}var theme='light';try{var stored=localStorage.getItem('as-theme');if(stored==='dark'||stored==='light')theme=stored;else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)theme='dark';}catch(e){}root.dataset.theme=theme;root.style.colorScheme=theme;})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const covers = resolveAllCovers();

  return (
    <html lang="en" dir="ltr" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
      </head>
      <body
        className={`${inter.variable} ${jetBrainsMono.variable} ${plexArabic.variable} ${vazirmatn.variable}`}
      >
        <ThemeProvider>
          <ContentProvider>
            <LanguageProvider>
              <ViewModeProvider>
                <SmoothScroll />
                <SiteShell covers={covers}>{children}</SiteShell>
              </ViewModeProvider>
            </LanguageProvider>
          </ContentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
