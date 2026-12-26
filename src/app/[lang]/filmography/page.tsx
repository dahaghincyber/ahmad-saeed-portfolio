import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FilmographyPage from "@/components/FilmographyPage";
import { hreflangAlternates, LOCALES, isLocale, localizePath } from "@/lib/locale";
import type { Lang } from "@/data/types";

type LangFilmographyProps = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const COPY: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Filmography",
    description:
      "A curated record of formats, drama and documentaries produced between 2014 and 2025.",
  },
  ar: {
    title: "قائمة الأعمال",
    description: "سجل مختار للفورمات والدراما والأفلام الوثائقية المنتجة بين 2014 و2025.",
  },
  fa: {
    title: "فیلموگرافی",
    description: "گزیده‌ای از برنامه‌ها، سریال‌ها و مستندهای تولیدشده میان سال‌های ۲۰۱۴ تا ۲۰۲۵.",
  },
};

export async function generateMetadata({ params }: LangFilmographyProps): Promise<Metadata> {
  const { lang } = await params;
  const key: Lang = isLocale(lang) ? lang : "en";
  return {
    title: COPY[key].title,
    description: COPY[key].description,
    alternates: {
      canonical: localizePath(key, "/filmography/"),
      languages: hreflangAlternates("/filmography/"),
    },
    openGraph: {
      title: `${COPY[key].title} — Ahmad Saeed`,
      description: COPY[key].description,
      url: localizePath(key, "/filmography/"),
      locale: key === "ar" ? "ar_AR" : key === "fa" ? "fa_IR" : "en_US",
    },
  };
}

export default async function LocalizedFilmographyRoute({ params }: LangFilmographyProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <FilmographyPage />;
}
