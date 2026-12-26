import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomeFilmstrip from "@/components/HomeFilmstrip";
import { resolveAllCovers } from "@/lib/media";
import { hreflangAlternates, LOCALES, isLocale, localizePath } from "@/lib/locale";
import type { Lang } from "@/data/types";

type LangHomeProps = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const TITLES: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Ahmad Saeed — Executive Producer & Format Creator",
    description:
      "The portfolio of Ahmad Saeed, executive producer and format creator working across reality formats, scripted drama and international documentaries.",
  },
  ar: {
    title: "أحمد سعيد — منتج تنفيذي ومبتكر فورمات",
    description:
      "موقع أحمد سعيد، منتج تنفيذي ومبتكر فورمات يعمل عبر فورمات الواقع والدراما المكتوبة والأفلام الوثائقية الدولية.",
  },
  fa: {
    title: "احمد شفیعی — تهیه‌کننده و طراح فرمت",
    description:
      "نمایندگی آثار احمد شفیعی، تهیه‌کننده و طراح فرمت در حوزه برنامه‌های واقع‌نما، سریال و مستند بین‌المللی.",
  },
};

export async function generateMetadata({ params }: LangHomeProps): Promise<Metadata> {
  const { lang } = await params;
  const key: Lang = isLocale(lang) ? lang : "en";
  const meta = TITLES[key];
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: localizePath(key, "/"),
      languages: hreflangAlternates("/"),
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: localizePath(key, "/"),
      locale: key === "ar" ? "ar_AR" : key === "fa" ? "fa_IR" : "en_US",
    },
  };
}

export default async function LocalizedHomePage({ params }: LangHomeProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <HomeFilmstrip covers={resolveAllCovers()} />;
}
