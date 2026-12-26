"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/site";
import type { Localized, MediaSet, Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { useLiveProjectMedia } from "@/lib/galleryClient";
import { getLenis, startScroll, stopScroll } from "@/lib/lenis";
import { localizePath, projectSlugFromPath } from "@/lib/locale";
import { navigateWithTransition } from "@/lib/viewTransition";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "./icons";
import Overlay from "./Overlay";

type ProjectDetailProps = {
  project: Project;
  media: MediaSet;
};

type LightboxItem = {
  src: string;
  caption: Localized;
};

type TrailerSource =
  | { kind: "video"; src: string }
  | { kind: "embed"; src: string }
  | null;

function parseTrailerSource(raw?: string): TrailerSource {
  const url = String(raw || "").trim();
  if (!url) return null;
  if (/^https?:\/\//i.test(url) === false && !url.startsWith("/")) return null;
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    return { kind: "video", src: url };
  }
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) {
    return { kind: "embed", src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { kind: "embed", src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  const aparatMatch = url.match(/aparat\.com\/v\/([A-Za-z0-9]+)/);
  if (aparatMatch) {
    return {
      kind: "embed",
      src: `https://www.aparat.com/video/video/embed/videohash/${aparatMatch[1]}/vt/frame`,
    };
  }
  return null;
}

const PLACEHOLDER_MEDIA: MediaSet = {
  cover: "/images/placeholder-cover.svg",
  stills: ["/images/placeholder-cover.svg"],
};

export default function ProjectDetail({
  project: fallbackProject,
  media: fallbackMedia,
}: ProjectDetailProps) {
  const {
    content,
    featuredProjects,
    hydratedFromServer,
    getProjectBySlug,
    getNextProject,
    getPreviousProject,
  } = useContent();
  const pathname = usePathname();
  const activeSlug = useMemo(
    () => projectSlugFromPath(pathname) || fallbackProject.slug,
    [pathname, fallbackProject.slug],
  );

  const matchedProject = getProjectBySlug(activeSlug);
  const isDynamicSlug = activeSlug !== fallbackProject.slug;
  const project = matchedProject ?? fallbackProject;
  const projectHidden = matchedProject?.hidden === true;
  const site = content.site;
  const { t, isRtl, lang } = useLanguage();
  const router = useRouter();
  const effectiveFallbackMedia = isDynamicSlug ? PLACEHOLDER_MEDIA : fallbackMedia;
  const { media, captions: liveCaptions } = useLiveProjectMedia(
    project.slug,
    effectiveFallbackMedia,
    project.stills,
  );
  const trailerSource = useMemo(
    () => parseTrailerSource(project.trailerUrl),
    [project.trailerUrl],
  );
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const lightboxCloseTimerRef = useRef<number | null>(null);

  const minimapTrackRef = useRef<HTMLDivElement>(null);
  const minimapFrameRef = useRef<HTMLSpanElement>(null);
  const draggingMinimapRef = useRef(false);
  const navigatingRef = useRef(false);

  const nextProject = getNextProject(project.slug);
  const prevProject = getPreviousProject(project.slug);
  const nextDisplayIndex = useMemo(() => {
    const featIdx = featuredProjects.findIndex((p) => p.slug === nextProject.slug);
    if (featIdx !== -1) return featIdx + 1;
    const allIdx = content.projects.findIndex((p) => p.slug === nextProject.slug);
    return allIdx !== -1 ? allIdx + 1 : nextProject.order;
  }, [featuredProjects, content.projects, nextProject]);
  const isDocumentary = project.category === "documentary";

  const lightboxItems: LightboxItem[] = useMemo(
    () => [
      { src: media.cover, caption: project.title },
      ...media.stills.map((src, index) => ({
        src,
        caption: liveCaptions[index] || { en: "", ar: "", fa: "" },
      })),
    ],
    [media.cover, media.stills, liveCaptions, project.title],
  );

  // Build alternating editorial rows: 2-up pair, wide single, 2-up pair, wide single...
  const galleryRows = useMemo(() => {
    const rows: Array<
      | { kind: "pair"; items: Array<{ src: string; caption: Localized; index: number }> }
      | { kind: "wide"; item: { src: string; caption: Localized; index: number } }
    > = [];
    let cursor = 0;
    let takePair = true;
    while (cursor < media.stills.length) {
      if (takePair && cursor + 1 < media.stills.length) {
        rows.push({
          kind: "pair",
          items: [
            { src: media.stills[cursor], caption: liveCaptions[cursor] || { en: "", ar: "", fa: "" }, index: cursor + 1 },
            { src: media.stills[cursor + 1], caption: liveCaptions[cursor + 1] || { en: "", ar: "", fa: "" }, index: cursor + 2 },
          ],
        });
        cursor += 2;
      } else {
        rows.push({
          kind: "wide",
          item: { src: media.stills[cursor], caption: liveCaptions[cursor] || { en: "", ar: "", fa: "" }, index: cursor + 1 },
        });
        cursor += 1;
      }
      takePair = !takePair;
    }
    return rows;
  }, [media.stills, liveCaptions]);

  const closeTrailer = useCallback(() => setTrailerOpen(false), []);

  const openLightbox = useCallback((index: number) => {
    if (lightboxCloseTimerRef.current !== null) {
      window.clearTimeout(lightboxCloseTimerRef.current);
      lightboxCloseTimerRef.current = null;
    }
    setLightboxIndex(index);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setLightboxVisible(true));
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxVisible(false);
    if (lightboxCloseTimerRef.current !== null) {
      window.clearTimeout(lightboxCloseTimerRef.current);
    }
    lightboxCloseTimerRef.current = window.setTimeout(() => {
      lightboxCloseTimerRef.current = null;
      setLightboxIndex(null);
    }, 300);
  }, []);

  useEffect(() => {
    return () => {
      if (lightboxCloseTimerRef.current !== null) {
        window.clearTimeout(lightboxCloseTimerRef.current);
      }
    };
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((current) => {
        if (current === null) return null;
        return (current + delta + lightboxItems.length) % lightboxItems.length;
      });
    },
    [lightboxItems.length],
  );

  const goToProject = useCallback(
    (slug: string) => {
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      navigateWithTransition(router, localizePath(lang, `/projects/${slug}/`));
    },
    [router, lang],
  );

  // Reset scroll to top on project mount
  useEffect(() => {
    navigatingRef.current = false;
    setLightboxIndex(null);
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [project.slug]);

  // Lightbox keyboard controls & scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return;
    stopScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowRight") stepLightbox(isRtl ? -1 : 1);
      else if (event.key === "ArrowLeft") stepLightbox(isRtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      startScroll();
    };
  }, [lightboxIndex, closeLightbox, stepLightbox, isRtl]);

  // Continuous minimap viewport frame + top indicator tracking
  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const scrollable = Math.max(1, docHeight - winHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));

      setAtTop(window.scrollY < 140);

      const track = minimapTrackRef.current;
      const frame = minimapFrameRef.current;
      if (track && frame) {
        const trackHeight = track.clientHeight;
        const viewportRatio = Math.min(1, winHeight / Math.max(winHeight, docHeight));
        const frameHeight = Math.max(26, Math.min(trackHeight * 0.45, trackHeight * viewportRatio));
        const maxOffset = Math.max(0, trackHeight - frameHeight);
        frame.style.height = `${frameHeight.toFixed(1)}px`;
        frame.style.transform = `translate3d(0, ${(ratio * maxOffset).toFixed(2)}px, 0)`;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [project.slug]);

  // Minimap click & drag-to-scrub
  const scrubToClientY = useCallback((clientY: number, immediate: boolean) => {
    const track = minimapTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
    const scrollable = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetTop = ratio * scrollable;
    const lenis = getLenis();
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(targetTop, immediate ? { immediate: true } : { duration: 0.9 });
    } else {
      window.scrollTo({ top: targetTop, behavior: immediate ? "auto" : "smooth" });
    }
  }, []);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (!draggingMinimapRef.current) return;
      scrubToClientY(event.clientY, true);
    };
    const onPointerUp = () => {
      draggingMinimapRef.current = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [scrubToClientY]);

  const metadata: Array<{ label: Localized; value: Localized }> = [
    { label: ui.detail.role, value: project.role },
    { label: ui.detail.format, value: project.format },
    { label: ui.detail.episodes, value: project.episodes },
    { label: ui.detail.year, value: { en: project.year, ar: project.year, fa: project.year } },
  ];

  const activeLightbox = lightboxIndex !== null ? lightboxItems[lightboxIndex] : null;

  // Hidden projects 404 on the public site; unknown dynamic slugs wait for /api/content.
  if (projectHidden || (isDynamicSlug && !matchedProject)) {
    if (!projectHidden && !hydratedFromServer) {
      return (
        <article className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 text-[var(--ink-muted)]">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">Loading…</span>
        </article>
      );
    }
    return (
      <article className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 text-center text-[var(--ink)]">
        <p className="eyebrow text-muted">{t(ui.notFound.eyebrow)}</p>
        <h1 className="mt-3 text-[24px] font-medium">{t(ui.notFound.title)}</h1>
        <p className="mt-3 max-w-md text-[13px] text-secondary">{t(ui.notFound.body)}</p>
        <button
          type="button"
          onClick={() => router.push(localizePath(lang, "/"))}
          className="mt-6 border-b border-ink/40 pb-1 text-[12px] text-ink hover:border-ink"
        >
          {t(ui.notFound.cta)}
        </button>
      </article>
    );
  }

  return (
    <article className="min-h-screen bg-[var(--bg)] pb-24 text-[var(--ink)]">
      {/* Top cue: Previous Project link aligned at 16.5vw */}
      <div
        className={cn(
          "fixed start-[16.5vw] top-[0.85vw] z-[52] hidden items-center gap-2 transition-opacity duration-300 lg:flex",
          atTop ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => goToProject(prevProject.slug)}
          className="group inline-flex items-center gap-2 text-muted transition-colors duration-200 hover:text-ink"
        >
          <ArrowLeft className={cn("h-3 w-3 transition-transform group-hover:-translate-x-0.5", isRtl && "directional")} />
          <span
            className={cn(
              isRtl
                ? "font-arabic text-[12px]"
                : "text-[clamp(9px,0.68vw,11px)] font-medium uppercase tracking-[0.06em]",
            )}
          >
            {t(ui.detail.scrollUpPrev)}
          </span>
        </button>
      </div>

      {/* Main editorial column: offset 16.5vw, width 65.7vw */}
      <div className="px-4 pt-24 sm:px-6 lg:ms-[16.5vw] lg:w-[65.7vw] lg:px-0 lg:pt-[11vh]">
        {/* Project Info Header (3 columns) */}
        <header className="grid gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)_auto] md:items-start md:gap-10">
          <div>
            <h1
              className={cn(
                "font-medium text-ink",
                isRtl
                  ? "text-[16px] leading-snug"
                  : "text-[clamp(10px,0.78vw,12px)] uppercase tracking-[0.06em]",
              )}
            >
              {t(project.title)}
            </h1>
            {t(project.tagline).trim().length > 0 && (
              <p
                className={cn(
                  "mt-3 max-w-[44ch] text-muted",
                  isRtl
                    ? "text-[12.5px] leading-[1.8]"
                    : "text-[clamp(10px,0.72vw,11.5px)] uppercase tracking-[0.04em]",
                )}
              >
                {t(project.tagline)}
              </p>
            )}
            <p
              className={cn(
                "mt-3 max-w-[44ch] text-secondary",
                isRtl
                  ? "text-[13.5px] leading-[1.85]"
                  : "text-[clamp(11px,0.82vw,13px)] leading-[1.65]",
              )}
            >
              {t(project.logline)}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1 md:gap-y-2.5">
            {metadata.map((item, index) => (
              <div key={index} className="flex flex-col">
                <dt className="eyebrow text-muted">{t(item.label)}</dt>
                <dd
                  className={cn(
                    "mt-0.5 leading-snug text-ink",
                    isRtl
                      ? "text-[12.5px]"
                      : "text-[clamp(10px,0.72vw,11.5px)] uppercase tracking-[0.04em]",
                  )}
                >
                  {t(item.value)}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            className={cn(
              "inline-flex w-fit items-center gap-1.5 border-b border-ink/25 pb-0.5 text-ink transition-colors hover:border-ink",
              isRtl
                ? "text-[12.5px]"
                : "text-[clamp(9.5px,0.72vw,11px)] font-medium uppercase tracking-[0.06em]",
            )}
          >
            {t(ui.detail.watchTrailer)}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </header>

        {/* Hero Media Block — clickable to open Lightbox */}
        <figure
          data-gallery-item
          data-gallery-index="0"
          className="mt-10 lg:mt-14"
        >
          <button
            type="button"
            onClick={() => openLightbox(0)}
            aria-label={t(project.title)}
            className="group relative block aspect-[16/9] w-full cursor-zoom-in overflow-hidden bg-surface"
          >
            <Image
              src={media.cover}
              alt={t(project.title)}
              fill
              priority
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.015]"
            />
          </button>
        </figure>

        {/* Project Description (cleared localized fields stay empty, never fall back) */}
        {project.description.some((paragraph) => t(paragraph).trim().length > 0) && (
          <section data-project-description className="mt-12 max-w-[68ch] space-y-4 lg:mt-14">
            {project.description.map((paragraph, index) => {
              const text = t(paragraph);
              if (!text.trim()) return null;
              return (
                <p
                  key={index}
                  className={cn(
                    "text-secondary",
                    isRtl ? "text-[13.5px] leading-[1.9]" : "text-[12.5px] leading-[1.8]",
                  )}
                >
                  {text}
                </p>
              );
            })}
          </section>
        )}

        {/* Editorial Mechanics + Impact */}
        <section className="mt-14 grid gap-10 md:grid-cols-[minmax(0,1.45fr)_minmax(0,0.8fr)] lg:mt-16">
          <div>
            <p className="eyebrow text-muted">
              {t(isDocumentary ? ui.detail.approach : ui.detail.mechanics)}
            </p>
            <div className="mt-5 space-y-5">
              {project.mechanics.map((mechanic, index) => (
                <div key={index} className="grid grid-cols-[1.8rem_1fr] gap-3">
                  <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2
                      className={cn(
                        "font-medium leading-snug text-ink",
                        isRtl ? "text-[13px]" : "text-[11px] uppercase tracking-[0.04em]",
                      )}
                    >
                      {t(mechanic.label)}
                    </h2>
                    <p
                      className={cn(
                        "mt-1 max-w-[52ch] text-secondary",
                        isRtl
                          ? "text-[13px] leading-[1.8]"
                          : "text-[12px] leading-[1.65]",
                      )}
                    >
                      {t(mechanic.text)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside>
            <p className="eyebrow text-muted">{t(ui.detail.impact)}</p>
            <div className="mt-5 space-y-5">
              {project.impact.map((item, index) => (
                <div key={index}>
                  <p className="text-[clamp(15px,1.35vw,18px)] font-medium leading-none text-ink">
                    {t(item.value)}
                  </p>
                  <p
                    className={
                      isRtl
                        ? "mt-1.5 text-[10.5px] leading-relaxed text-muted"
                        : "mt-1.5 text-[9px] uppercase tracking-[0.08em] text-muted"
                    }
                  >
                    {t(item.label)}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </section>

        {project.festivals.length > 0 && (
          <section className="mt-14 lg:mt-16">
            <p className="eyebrow text-muted">{t(ui.detail.festivals)}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {project.festivals.map((festival, index) => (
                <li
                  key={index}
                  className={cn(
                    "text-secondary",
                    isRtl ? "text-[12.5px] leading-relaxed" : "text-[10px] uppercase tracking-[0.08em]",
                  )}
                >
                  {t(festival)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Stills Gallery — every image clickable for Lightbox */}
        <section className="mt-14 space-y-3 lg:mt-16 lg:space-y-[0.75vw]">
          {galleryRows.map((row, rowIdx) =>
            row.kind === "pair" ? (
              <div key={`row-${rowIdx}`} className="grid gap-3 sm:grid-cols-2 lg:gap-[0.75vw]">
                {row.items.map((item) => (
                  <GalleryFigure
                    key={`${item.src}-${item.index}`}
                    src={item.src}
                    caption={item.caption}
                    index={item.index}
                    onOpen={() => openLightbox(item.index)}
                  />
                ))}
              </div>
            ) : (
              <GalleryFigure
                key={`${row.item.src}-${row.item.index}`}
                src={row.item.src}
                caption={row.item.caption}
                index={row.item.index}
                wide
                onOpen={() => openLightbox(row.item.index)}
              />
            ),
          )}
        </section>

        {/* Bottom bar: RTL-aware Next Project block at logical end (bottom-right LTR, bottom-left RTL) */}
        <section className="mt-20 pb-8 lg:mt-24">
          <div className="flex w-full items-center gap-6">
            <span
              aria-hidden="true"
              className="relative hidden h-[1px] flex-1 overflow-hidden bg-ink/15 sm:block"
            />
            <button
              type="button"
              onClick={() => goToProject(nextProject.slug)}
              className="group ms-auto flex shrink-0 flex-col items-end text-end"
            >
              <span
                className={cn(
                  "inline-flex items-center gap-2 text-ink transition-opacity duration-200 group-hover:opacity-65",
                  isRtl
                    ? "font-arabic text-[13px] font-medium"
                    : "text-[clamp(9.5px,0.72vw,11px)] font-medium uppercase tracking-[0.06em]",
                )}
              >
                {t(ui.detail.scrollDownNext)}
                {isRtl ? (
                  <ArrowLeft className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-ink" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink" />
                )}
              </span>
              <span
                className={cn(
                  "mt-1 block text-muted transition-colors group-hover:text-ink",
                  isRtl ? "text-[12px]" : "text-[9.5px] uppercase tracking-[0.08em]",
                )}
              >
                {String(nextDisplayIndex).padStart(2, "0")}/ {t(nextProject.title)}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Right-side Continuous Vertical Minimap */}
      <aside
        aria-label={t(ui.detail.gallery)}
        className="fixed end-[4vw] top-1/2 z-40 hidden w-[74px] -translate-y-1/2 select-none lg:block"
      >
        <div
          ref={minimapTrackRef}
          role="slider"
          aria-label={t(ui.detail.scrollProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onPointerDown={(event) => {
            draggingMinimapRef.current = true;
            scrubToClientY(event.clientY, false);
          }}
          className="relative flex cursor-ns-resize flex-col gap-[3px]"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface">
            <span
              aria-hidden="true"
              className="block h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url(${media.cover})` }}
            />
          </div>

          {galleryRows.map((row, rowIdx) =>
            row.kind === "pair" ? (
              <div key={`mini-row-${rowIdx}`} className="grid grid-cols-2 gap-[2px]">
                {row.items.map((item) => (
                  <div
                    key={`mini-${item.src}-${item.index}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-surface"
                  >
                    <span
                      aria-hidden="true"
                      className="block h-full w-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${item.src})` }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div key={`mini-row-${rowIdx}`} className="relative aspect-[16/9] w-full overflow-hidden bg-surface">
                <span
                  aria-hidden="true"
                  className="block h-full w-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${row.item.src})` }}
                />
              </div>
            ),
          )}

          <span
            ref={minimapFrameRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[3px] top-0 border border-ink bg-transparent will-change-transform"
            style={{ height: "36px" }}
          />
        </div>
      </aside>

      {/* Fullscreen Editorial Lightbox */}
      {activeLightbox && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(activeLightbox.caption)}
          onClick={(event) => {
            const target = event.target as HTMLElement | null;
            if (
              target?.closest(
                "a, button, video, iframe, input, textarea, select, [data-overlay-interactive]",
              )
            ) {
              return;
            }
            const selection = window.getSelection()?.toString().trim() ?? "";
            if (selection.length > 0) return;
            closeLightbox();
          }}
          className={cn(
            "fixed inset-0 z-[80] flex cursor-zoom-out items-center justify-center p-4 sm:p-10",
            lightboxVisible ? "pointer-events-auto" : "pointer-events-none",
          )}
          style={{
            backgroundColor: lightboxVisible ? "var(--overlay-bg)" : "transparent",
            backdropFilter: lightboxVisible ? "blur(6px)" : "blur(0px)",
            WebkitBackdropFilter: lightboxVisible ? "blur(6px)" : "blur(0px)",
            transition:
              "background-color 300ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 300ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-backdrop-filter 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Prev / Next arrows */}
          <button
            type="button"
            data-lightbox-keep
            onClick={() => stepLightbox(-1)}
            aria-label={t(ui.a11y.prev)}
            className={cn(
              "fixed start-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-ink/20 bg-[var(--bg)]/80 text-ink transition-all duration-300 hover:border-ink hover:bg-[var(--bg)] sm:start-8",
              lightboxVisible ? "opacity-100" : "opacity-0",
            )}
          >
            <ArrowLeft className={cn("h-4 w-4", isRtl && "directional")} />
          </button>

          <button
            type="button"
            data-lightbox-keep
            onClick={() => stepLightbox(1)}
            aria-label={t(ui.a11y.next)}
            className={cn(
              "fixed end-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-ink/20 bg-[var(--bg)]/80 text-ink transition-all duration-300 hover:border-ink hover:bg-[var(--bg)] sm:end-8",
              lightboxVisible ? "opacity-100" : "opacity-0",
            )}
          >
            <ArrowRight className={cn("h-4 w-4", isRtl && "directional")} />
          </button>

          <figure
            data-lightbox-keep
            className={cn(
              "relative flex max-h-[86vh] w-full max-w-[84vw] cursor-default flex-col items-center transition-[opacity,transform] duration-300 ease-editorial",
              lightboxVisible ? "scale-100 opacity-100" : "scale-[0.97] opacity-0",
            )}
          >
            <div className="relative aspect-[16/9] max-h-[76vh] w-full overflow-hidden bg-surface shadow-2xl">
              <Image
                key={activeLightbox.src}
                src={activeLightbox.src}
                alt={t(activeLightbox.caption)}
                fill
                sizes="84vw"
                priority
                className="object-contain"
              />
            </div>
            <figcaption className="mt-4 flex w-full items-baseline justify-between gap-4">
              {t(activeLightbox.caption).trim().length > 0 && (
                <span
                  className={cn(
                    "text-ink",
                    isRtl ? "font-arabic text-[13px]" : "text-[11px] uppercase tracking-[0.06em]",
                  )}
                >
                  {t(activeLightbox.caption)}
                </span>
              )}
              <span className="ms-auto font-mono text-[10px] tracking-[0.1em] text-muted">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(lightboxItems.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        </div>
      )}

      <Overlay
        open={trailerOpen}
        onClose={closeTrailer}
        label={t(ui.detail.trailerTitle)}
        tone={trailerSource ? "centered" : "default"}
      >
        {trailerSource ? (
          <div className="mx-auto w-[min(90vw,960px)] px-4 pb-16">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow text-muted">{t(project.title)}</p>
                <p className="mt-1 text-[16px] font-medium text-ink">
                  {t(ui.detail.trailerTitle)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeTrailer}
                className="border-b border-ink/30 pb-0.5 text-[11px] text-ink transition-opacity hover:opacity-60"
              >
                {t(ui.detail.close)}
              </button>
            </div>
            <div
              data-overlay-interactive
              className="relative aspect-video w-full overflow-hidden bg-black shadow-2xl"
            >
              {trailerSource.kind === "video" ? (
                <video
                  src={trailerSource.src}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <iframe
                  src={trailerSource.src}
                  title={t(project.title)}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col justify-center px-5 pb-24 sm:px-8">
            <p className="eyebrow text-muted">{t(project.title)}</p>
            <p className="mt-3 text-[clamp(22px,2.6vw,32px)] font-medium leading-tight tracking-[-0.02em] text-ink">
              {t(ui.detail.trailerTitle)}
            </p>
            <p className="mt-5 max-w-md text-[13px] leading-[1.85] text-secondary">
              {t(site.trailerNote)}
            </p>
            <a
              href={`mailto:${site.email}`}
              className={cn(
                "mt-8 inline-flex w-fit items-center gap-2 border-b border-ink/30 pb-1 text-ink transition-colors hover:border-ink",
                isRtl ? "text-[13px]" : "text-[11px] tracking-[0.04em]",
              )}
            >
              {site.email}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        )}
      </Overlay>
    </article>
  );
}

type GalleryFigureProps = {
  src: string;
  caption: Localized;
  index: number;
  wide?: boolean;
  onOpen: () => void;
};

function GalleryFigure({ src, caption, index, wide = false, onOpen }: GalleryFigureProps) {
  const { t, isRtl } = useLanguage();
  const captionText = t(caption).trim();
  const hasCaption = captionText.length > 0;

  return (
    <figure data-gallery-item data-gallery-index={index}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={hasCaption ? captionText : `Still ${index}`}
        className={cn(
          "group relative block w-full cursor-zoom-in overflow-hidden bg-surface",
          wide ? "aspect-[16/9]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={src}
          alt={hasCaption ? captionText : ""}
          fill
          sizes={wide ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.02]"
        />
      </button>
      <figcaption className="mt-1.5 flex items-baseline justify-between gap-4 opacity-70">
        {hasCaption && (
          <span
            className={cn(
              "leading-relaxed text-muted",
              isRtl ? "text-[11px]" : "text-[9.5px] uppercase tracking-[0.05em]",
            )}
          >
            {captionText}
          </span>
        )}
        <span className="ms-auto font-mono text-[9px] tracking-[0.08em] text-muted">
          {String(index).padStart(2, "0")}
        </span>
      </figcaption>
    </figure>
  );
}
