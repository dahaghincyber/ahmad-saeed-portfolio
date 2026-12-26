"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { filmography as defaultFilmography } from "@/data/filmography";
import { projects as defaultProjects } from "@/data/projects";
import { defaultAboutContent, defaultSeoSettings, defaultSiteSettings } from "@/data/site";
import type {
  AboutContent,
  ContentBundle,
  ContentOverrides,
  Project,
  SeoSettingsContent,
  SiteSettingsContent,
} from "@/data/types";

export const DEFAULT_CONTENT: ContentBundle = {
  site: defaultSiteSettings,
  about: defaultAboutContent,
  seo: defaultSeoSettings,
  projects: defaultProjects.map((p) => ({
    ...p,
    featuredOnHome: true,
    hidden: false,
    custom: false,
  })),
  filmography: defaultFilmography,
};

const LEGACY_FILMOGRAPHY_PROJECT_SLUGS: Record<string, string> = {
  "No-Return Flight": "no-return-flight",
  "Bad Safar": "bad-safar",
  "Let's Build": "lets-build",
  Ziyafet: "ziyafet",
  "Karsaz & Karouya": "karsaz",
  Karsaz: "karsaz",
  Karouya: "karsaz",
  Alderee: "alderee",
  Maher: "maher",
  "Mr. Judge": "mr-judge",
  "Our Home": "our-home",
  "Our Home (Seasons 9–14)": "our-home",
  "Bride of the Flood": "bride-of-the-flood",
};

export function resolveFilmographyProjectSlug(
  entry: { projectSlug?: string; title?: { en?: string } } | null | undefined,
): string | null {
  if (!entry) return null;
  if (entry.projectSlug) return entry.projectSlug;
  const en = entry.title?.en || "";
  return LEGACY_FILMOGRAPHY_PROJECT_SLUGS[en] || null;
}

function normalizeCustomProject(slug: string, raw: Partial<Project>, fallbackOrder: number): Project {
  const titleEn = raw.title?.en || slug;
  const titleAr = raw.title?.ar || titleEn;
  const titleFa = raw.title?.fa || titleEn;
  return {
    slug,
    order: typeof raw.order === "number" && Number.isFinite(raw.order) ? raw.order : fallbackOrder,
    featuredOnHome: typeof raw.featuredOnHome === "boolean" ? raw.featuredOnHome : true,
    hidden: raw.hidden === true,
    custom: true,
    updatedAt: raw.updatedAt ?? null,
    category: raw.category === "drama" || raw.category === "documentary" ? raw.category : "reality",
    collection: raw.collection === "international" ? "international" : "formats",
    title: { en: titleEn, ar: titleAr, fa: titleFa },
    subtitle: {
      en: raw.subtitle?.en || titleEn,
      ar: raw.subtitle?.ar || titleAr,
      fa: raw.subtitle?.fa || titleFa,
    },
    tagline: {
      en: raw.tagline?.en || "",
      ar: raw.tagline?.ar || "",
      fa: raw.tagline?.fa || "",
    },
    logline: {
      en: raw.logline?.en || "",
      ar: raw.logline?.ar || "",
      fa: raw.logline?.fa || "",
    },
    description: Array.isArray(raw.description) ? raw.description : [],
    year: raw.year || String(new Date().getFullYear()),
    role: {
      en: raw.role?.en || "Executive Producer",
      ar: raw.role?.ar || "منتج تنفيذي",
      fa: raw.role?.fa || "تهیه‌کننده",
    },
    episodes: {
      en: raw.episodes?.en || "TBD",
      ar: raw.episodes?.ar || "قريباً",
      fa: raw.episodes?.fa || "در حال تولید",
    },
    duration: {
      en: raw.duration?.en || "50 min",
      ar: raw.duration?.ar || "50 دقيقة",
      fa: raw.duration?.fa || "۵۰ دقیقه",
    },
    format: {
      en: raw.format?.en || "Format",
      ar: raw.format?.ar || "فورمات",
      fa: raw.format?.fa || "فرمت",
    },
    broadcast: {
      en: raw.broadcast?.en || "In development",
      ar: raw.broadcast?.ar || "قيد التطوير",
      fa: raw.broadcast?.fa || "در مرحله توسعه",
    },
    trailerUrl: typeof raw.trailerUrl === "string" ? raw.trailerUrl : undefined,
    mechanics: Array.isArray(raw.mechanics) ? raw.mechanics : [],
    impact: Array.isArray(raw.impact) ? raw.impact : [],
    festivals: Array.isArray(raw.festivals) ? raw.festivals : [],
    stills: Array.isArray(raw.stills) ? raw.stills : [],
  };
}

export function mergeContentOverrides(
  base: ContentBundle,
  overrides?: ContentOverrides | null,
): ContentBundle {
  if (!overrides || typeof overrides !== "object") return base;

  const mergedSite: SiteSettingsContent = {
    ...base.site,
    ...(overrides.site || {}),
    name: {
      ...base.site.name,
      ...(overrides.site?.name || {}),
    },
    role: {
      ...base.site.role,
      ...(overrides.site?.role || {}),
    },
    trailerNote: {
      ...base.site.trailerNote,
      ...(overrides.site?.trailerNote || {}),
    },
    enablePersian:
      typeof overrides.site?.enablePersian === "boolean"
        ? overrides.site.enablePersian
        : base.site.enablePersian,
  };

  const mergedAbout: AboutContent = {
    ...base.about,
    ...(overrides.about || {}),
    portrait:
      overrides.about?.portrait === null
        ? null
        : overrides.about?.portrait?.src
          ? overrides.about.portrait
          : base.about.portrait ?? null,
    eyebrow: { ...base.about.eyebrow, ...(overrides.about?.eyebrow || {}) },
    title: { ...base.about.title, ...(overrides.about?.title || {}) },
    philosophy: { ...base.about.philosophy, ...(overrides.about?.philosophy || {}) },
    festivalsTitle: {
      ...base.about.festivalsTitle,
      ...(overrides.about?.festivalsTitle || {}),
    },
    contactTitle: {
      ...base.about.contactTitle,
      ...(overrides.about?.contactTitle || {}),
    },
    contactBody: {
      ...base.about.contactBody,
      ...(overrides.about?.contactBody || {}),
    },
    inquiryLabel: {
      ...base.about.inquiryLabel,
      ...(overrides.about?.inquiryLabel || {}),
    },
    emailLabel: { ...base.about.emailLabel, ...(overrides.about?.emailLabel || {}) },
    response: { ...base.about.response, ...(overrides.about?.response || {}) },
    bio:
      Array.isArray(overrides.about?.bio) && overrides.about.bio.length > 0
        ? overrides.about.bio
        : base.about.bio,
    metrics:
      Array.isArray(overrides.about?.metrics) && overrides.about.metrics.length > 0
        ? overrides.about.metrics
        : base.about.metrics,
    festivals: Array.isArray(overrides.about?.festivals)
      ? overrides.about.festivals
      : base.about.festivals,
    inquiryTypes:
      Array.isArray(overrides.about?.inquiryTypes) &&
      overrides.about.inquiryTypes.length > 0
        ? overrides.about.inquiryTypes
        : base.about.inquiryTypes,
  };

  const mergedSeo: SeoSettingsContent = {
    ...base.seo,
    ...(overrides.seo || {}),
    ogImage:
      overrides.seo?.ogImage === null
        ? null
        : typeof overrides.seo?.ogImage === "string" && overrides.seo.ogImage
          ? overrides.seo.ogImage
          : base.seo.ogImage,
  };

  const hiddenFromPublicApi = new Set(
    Array.isArray(overrides.hiddenProjects) ? overrides.hiddenProjects : [],
  );
  const projectOverrides = overrides.projects || {};
  const baseSlugs = new Set(base.projects.map((p) => p.slug));
  const mergedBuiltins: Project[] = base.projects.map((proj) => {
    const patch = projectOverrides[proj.slug];
    const hiddenByPublicApi = hiddenFromPublicApi.has(proj.slug);
    if (!patch || typeof patch !== "object") {
      return {
        ...proj,
        featuredOnHome: proj.featuredOnHome !== false,
        hidden: hiddenByPublicApi || proj.hidden === true,
        custom: false,
      };
    }
    return {
      ...proj,
      ...patch,
      slug: proj.slug,
      custom: false,
      hidden: hiddenByPublicApi || patch.hidden === true || proj.hidden === true,
      order:
        typeof patch.order === "number" && Number.isFinite(patch.order)
          ? patch.order
          : proj.order,
      featuredOnHome:
        typeof patch.featuredOnHome === "boolean"
          ? patch.featuredOnHome
          : proj.featuredOnHome !== false,
      title: { ...proj.title, ...(patch.title || {}) },
      subtitle: { ...proj.subtitle, ...(patch.subtitle || {}) },
      tagline: { ...proj.tagline, ...(patch.tagline || {}) },
      logline: { ...proj.logline, ...(patch.logline || {}) },
      role: { ...proj.role, ...(patch.role || {}) },
      episodes: { ...proj.episodes, ...(patch.episodes || {}) },
      duration: { ...proj.duration, ...(patch.duration || {}) },
      format: { ...proj.format, ...(patch.format || {}) },
      broadcast: { ...proj.broadcast, ...(patch.broadcast || {}) },
      description: Array.isArray(patch.description) ? patch.description : proj.description,
      mechanics: Array.isArray(patch.mechanics) ? patch.mechanics : proj.mechanics,
      impact: Array.isArray(patch.impact) ? patch.impact : proj.impact,
      festivals: Array.isArray(patch.festivals) ? patch.festivals : proj.festivals,
      stills: Array.isArray(patch.stills) ? patch.stills : proj.stills,
      trailerUrl:
        typeof patch.trailerUrl === "string" ? patch.trailerUrl : proj.trailerUrl,
    };
  });

  let nextOrder = mergedBuiltins.reduce((max, p) => Math.max(max, p.order), 0) + 1;
  const customProjects: Project[] = [];
  for (const [slug, patch] of Object.entries(projectOverrides)) {
    if (baseSlugs.has(slug) || !patch || typeof patch !== "object") continue;
    if (!/^[a-z0-9-]+$/.test(slug) || slug === "_template" || slug === "site") continue;
    customProjects.push(normalizeCustomProject(slug, patch, nextOrder++));
  }

  const mergedProjects: Project[] = [...mergedBuiltins, ...customProjects].sort(
    (a, b) => a.order - b.order,
  );

  const mergedFilmography = Array.isArray(overrides.filmography)
    ? overrides.filmography
    : base.filmography;

  return {
    site: mergedSite,
    about: mergedAbout,
    seo: mergedSeo,
    projects: mergedProjects,
    filmography: mergedFilmography,
  };
}

type ContentContextValue = {
  content: ContentBundle;
  publicProjects: Project[];
  publicFilmography: ContentBundle["filmography"];
  featuredProjects: Project[];
  hydratedFromServer: boolean;
  refreshContent: () => Promise<void>;
  applyOverrides: (overrides: ContentOverrides | null) => void;
  getProjectBySlug: (slug: string) => Project | undefined;
  getNextProject: (slug: string) => Project;
  getPreviousProject: (slug: string) => Project;
};

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<ContentBundle>(DEFAULT_CONTENT);
  const [hydratedFromServer, setHydratedFromServer] = useState(false);

  const applyOverrides = useCallback((overrides: ContentOverrides | null) => {
    setContent(mergeContentOverrides(DEFAULT_CONTENT, overrides));
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { content?: ContentOverrides | null };
      if (json && "content" in json) {
        setContent(mergeContentOverrides(DEFAULT_CONTENT, json.content ?? null));
        setHydratedFromServer(true);
      }
    } catch {
      // Static preview or offline mode: keep bundled defaults silently.
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  const publicProjects = useMemo(
    () => content.projects.filter((p) => p.hidden !== true),
    [content.projects],
  );

  const hiddenSlugs = useMemo(
    () => new Set(content.projects.filter((p) => p.hidden === true).map((p) => p.slug)),
    [content.projects],
  );

  const publicFilmography = useMemo(
    () =>
      content.filmography.filter((entry) => {
        const slug = resolveFilmographyProjectSlug(entry);
        return !slug || !hiddenSlugs.has(slug);
      }),
    [content.filmography, hiddenSlugs],
  );

  const featuredProjects = useMemo(() => {
    const filtered = publicProjects.filter((p) => p.featuredOnHome !== false);
    return filtered.length > 0 ? filtered : publicProjects.slice(0, 1);
  }, [publicProjects]);

  const getProjectBySlug = useCallback(
    (slug: string) => content.projects.find((p) => p.slug === slug),
    [content.projects],
  );

  const getNextProject = useCallback(
    (slug: string) => {
      if (publicProjects.length === 0) return content.projects[0];
      const featIdx = featuredProjects.findIndex((p) => p.slug === slug);
      if (featIdx !== -1) {
        return featuredProjects[(featIdx + 1) % featuredProjects.length];
      }
      const index = publicProjects.findIndex((p) => p.slug === slug);
      if (index === -1) return featuredProjects[0] ?? publicProjects[0];
      return publicProjects[(index + 1) % publicProjects.length];
    },
    [publicProjects, featuredProjects, content.projects],
  );

  const getPreviousProject = useCallback(
    (slug: string) => {
      if (publicProjects.length === 0) return content.projects[0];
      const featIdx = featuredProjects.findIndex((p) => p.slug === slug);
      if (featIdx !== -1) {
        return featuredProjects[(featIdx - 1 + featuredProjects.length) % featuredProjects.length];
      }
      const index = publicProjects.findIndex((p) => p.slug === slug);
      if (index === -1) return featuredProjects[0] ?? publicProjects[0];
      return publicProjects[(index - 1 + publicProjects.length) % publicProjects.length];
    },
    [publicProjects, featuredProjects, content.projects],
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      publicProjects,
      publicFilmography,
      featuredProjects,
      hydratedFromServer,
      refreshContent,
      applyOverrides,
      getProjectBySlug,
      getNextProject,
      getPreviousProject,
    }),
    [
      content,
      publicProjects,
      publicFilmography,
      featuredProjects,
      hydratedFromServer,
      refreshContent,
      applyOverrides,
      getProjectBySlug,
      getNextProject,
      getPreviousProject,
    ],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error("useContent must be used inside ContentProvider");
  }
  return ctx;
}
