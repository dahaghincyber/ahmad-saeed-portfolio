import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/ProjectDetail";
import { getProject, projects } from "@/data/projects";
import { hreflangAlternates, localizePath } from "@/lib/locale";
import { resolveProjectMedia } from "@/lib/media";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const title = `${project.title.en} — Ahmad Saeed`;
  const canonicalPath = localizePath("en", `/projects/${project.slug}/`);

  return {
    title: project.title.en,
    description: project.logline.en,
    alternates: {
      canonical: canonicalPath,
      languages: hreflangAlternates(`/projects/${project.slug}/`),
    },
    openGraph: {
      title,
      description: project.logline.en,
      type: "article",
      url: canonicalPath,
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
      title,
      description: project.logline.en,
      images: ["/og.png"],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <ProjectDetail project={project} media={resolveProjectMedia(project.slug)} />
  );
}
