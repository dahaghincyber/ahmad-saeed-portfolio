import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/ProjectDetail";
import { getProject, projects } from "@/data/projects";
import type { Lang } from "@/data/types";
import { hreflangAlternates, isLocale, localizePath, LOCALES } from "@/lib/locale";
import { resolveProjectMedia } from "@/lib/media";

type LocalizedProjectPageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  const result: Array<{ lang: Lang; slug: string }> = [];
  for (const lang of LOCALES) {
    for (const project of projects) {
      result.push({ lang, slug: project.slug });
    }
  }
  return result;
}

export async function generateMetadata({
  params,
}: LocalizedProjectPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = getProject(slug);
  if (!project || !isLocale(lang)) return {};
  const title = (project.title[lang] ?? project.title.en) || project.title.en;
  const description = (project.logline[lang] ?? project.logline.en) || project.logline.en;
  const path = localizePath(lang, `/projects/${project.slug}/`);
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: hreflangAlternates(`/projects/${project.slug}/`),
    },
    openGraph: {
      title: `${title} — Ahmad Saeed`,
      description,
      type: "article",
      url: path,
      locale: lang === "ar" ? "ar_AR" : lang === "fa" ? "fa_IR" : "en_US",
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — Ahmad Saeed`,
      description,
      images: ["/og.png"],
    },
  };
}

export default async function LocalizedProjectPage({ params }: LocalizedProjectPageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <ProjectDetail project={project} media={resolveProjectMedia(project.slug)} />
  );
}
