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
import { defaultAboutContent, defaultSiteSettings } from "@/data/site";
import type {
  AboutContent,
  ContentBundle,
  ContentOverrides,
  Project,
  SiteSettingsContent,
} from "@/data/types";

export const DEFAULT_CONTENT: ContentBundle = {
  site: defaultSiteSettings,
  about: defaultAboutContent,
  projects: defaultProjects,
  filmography: defaultFilmography,
};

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

  const projectOverrides = overrides.projects || {};
  const mergedProjects: Project[] = base.projects.map((proj) => {
    const patch = projectOverrides[proj.slug];
    if (!patch || typeof patch !== "object") return proj;
    return {
      ...proj,
      ...patch,
      slug: proj.slug,
      order: proj.order,
      title: { ...proj.title, ...(patch.title || {}) },
      subtitle: { ...proj.subtitle, ...(patch.subtitle || {}) },
      tagline: { ...proj.tagline, ...(patch.tagline || {}) },
      logline: { ...proj.logline, ...(patch.logline || {}) },
      role: { ...proj.role, ...(patch.role || {}) },
      episodes: { ...proj.episodes, ...(patch.episodes || {}) },
      duration: { ...proj.duration, ...(patch.duration || {}) },
      format: { ...proj.format, ...(patch.format || {}) },
      broadcast: { ...proj.broadcast, ...(patch.broadcast || {}) },
      description:
        Array.isArray(patch.description) && patch.description.length > 0
          ? patch.description
          : proj.description,
      mechanics:
        Array.isArray(patch.mechanics) && patch.mechanics.length > 0
          ? patch.mechanics
          : proj.mechanics,
      impact:
        Array.isArray(patch.impact) && patch.impact.length > 0
          ? patch.impact
          : proj.impact,
      festivals: Array.isArray(patch.festivals) ? patch.festivals : proj.festivals,
      stills:
        Array.isArray(patch.stills) && patch.stills.length > 0
          ? patch.stills
          : proj.stills,
      trailerUrl:
        typeof patch.trailerUrl === "string" ? patch.trailerUrl : proj.trailerUrl,
    };
  });

  const mergedFilmography =
    Array.isArray(overrides.filmography) && overrides.filmography.length > 0
      ? overrides.filmography
      : base.filmography;

  return {
    site: mergedSite,
    about: mergedAbout,
    projects: mergedProjects,
    filmography: mergedFilmography,
  };
}

type ContentContextValue = {
  content: ContentBundle;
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

  const getProjectBySlug = useCallback(
    (slug: string) => content.projects.find((p) => p.slug === slug),
    [content.projects],
  );

  const getNextProject = useCallback(
    (slug: string) => {
      const index = content.projects.findIndex((p) => p.slug === slug);
      if (index === -1) return content.projects[0];
      return content.projects[(index + 1) % content.projects.length];
    },
    [content.projects],
  );

  const getPreviousProject = useCallback(
    (slug: string) => {
      const index = content.projects.findIndex((p) => p.slug === slug);
      if (index === -1) return content.projects[0];
      return content.projects[(index - 1 + content.projects.length) % content.projects.length];
    },
    [content.projects],
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      hydratedFromServer,
      refreshContent,
      applyOverrides,
      getProjectBySlug,
      getNextProject,
      getPreviousProject,
    }),
    [
      content,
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
