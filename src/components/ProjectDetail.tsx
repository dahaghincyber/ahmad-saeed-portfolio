"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { getNextProject } from "@/data/projects";
import { site, ui } from "@/data/site";
import type { Localized, MediaSet, Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/lenis";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "./icons";
import Overlay from "./Overlay";

type ProjectDetailProps = {
  project: Project;
  media: MediaSet;
};

export default function ProjectDetail({ project, media }: ProjectDetailProps) {
  const { t, isRtl } = useLanguage();
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [activeThumb, setActiveThumb] = useState(0);
  const nextProject = getNextProject(project.slug);
  const thumbnails = [media.cover, ...media.stills];
  const isDocumentary = project.category === "documentary";

  const closeTrailer = useCallback(() => setTrailerOpen(false), []);

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-gallery-item]"),
    );
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number((entry.target as HTMLElement).dataset.galleryIndex);
          if (!Number.isNaN(index)) setActiveThumb(index);
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const jumpToThumb = (index: number) => {
    const node = document.querySelector<HTMLElement>(
      `[data-gallery-index="${index}"]`,
    );
    if (node) scrollToElement(node, { offset: -80 });
  };

  const metadata: Array<{ label: Localized; value: Localized }> = [
    { label: ui.detail.role, value: project.role },
    { label: ui.detail.format, value: project.format },
    { label: ui.detail.episodes, value: project.episodes },
    { label: ui.detail.year, value: { en: project.year, ar: project.year } },
  ];

  return (
    <article className="bg-[var(--bg)] pb-24 text-[var(--ink)]">
      <div className="mx-auto max-w-[1600px] px-4 pt-28 sm:px-6 lg:px-10 lg:pt-32">
        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-2 text-muted transition-colors hover:text-ink",
            isRtl
              ? "text-[13px]"
              : "text-[10px] uppercase tracking-[0.12em]",
          )}
        >
          <ArrowLeft className={cn("h-3 w-3", isRtl && "directional")} />
          {t(ui.detail.back)}
        </Link>

        <header className="mt-10 lg:mt-14">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_auto] md:items-start md:gap-12">
            <div>
              <h1 className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink sm:text-base">
                {t(project.title)}
              </h1>
              <p
                className={cn(
                  "mt-3 max-w-lg text-secondary",
                  isRtl
                    ? "text-[14px] leading-[1.8]"
                    : "text-[13px] leading-[1.7]",
                )}
              >
                {t(project.logline)}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-1">
              {metadata.map((item, index) => (
                <div key={index}>
                  <dt className="eyebrow text-muted">{t(item.label)}</dt>
                  <dd
                    className={cn(
                      "mt-1 leading-snug text-ink",
                      isRtl ? "text-[13px]" : "text-[12px]",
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
                "inline-flex w-fit items-center gap-2 border-b border-ink/30 pb-1 text-ink transition-colors hover:border-ink",
                isRtl
                  ? "text-[13px]"
                  : "text-[10px] uppercase tracking-[0.12em]",
              )}
            >
              {t(ui.detail.watchTrailer)}
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        </header>
      </div>

      <figure
        data-gallery-item
        data-gallery-index="0"
        className="mx-auto mt-14 w-[78vw] max-w-[1500px] lg:mt-20"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <Image
            src={media.cover}
            alt={t(project.title)}
            fill
            priority
            sizes="78vw"
            className="object-cover"
          />
        </div>
      </figure>

      <section className="mx-auto mt-16 grid max-w-[1500px] gap-12 px-4 sm:px-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)] lg:px-10">
        <div>
          <p className="eyebrow text-muted">
            {t(isDocumentary ? ui.detail.approach : ui.detail.mechanics)}
          </p>
          <div className="mt-5 space-y-5">
            {project.mechanics.map((mechanic, index) => (
              <div key={index} className="grid grid-cols-[2rem_1fr] gap-4">
                <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-[12px] font-medium leading-snug text-ink">
                    {t(mechanic.label)}
                  </h2>
                  <p
                    className={cn(
                      "mt-1.5 max-w-[52ch] text-secondary",
                      isRtl
                        ? "text-[13px] leading-[1.8]"
                        : "text-[11px] leading-relaxed",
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
                <p className="text-[clamp(15px,1.4vw,18px)] font-medium leading-none text-ink">
                  {t(item.value)}
                </p>
                <p
                  className={
                    isRtl
                      ? "mt-1.5 text-[10px] leading-relaxed text-muted"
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
        <section className="mx-auto mt-20 max-w-[1500px] px-4 sm:px-6 lg:px-10">
          <p className="eyebrow text-muted">{t(ui.detail.festivals)}</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {project.festivals.map((festival, index) => (
              <li
                key={index}
                className="text-[10px] uppercase tracking-[0.08em] text-secondary"
              >
                {t(festival)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto mt-20 max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="flex items-baseline justify-between">
          <p className="eyebrow text-muted">{t(ui.detail.gallery)}</p>
          <p className="eyebrow text-muted">
            {String(project.stills.length).padStart(2, "0")} / 05
          </p>
        </div>

        <div className="mt-8 space-y-12">
          <div className="grid gap-8 sm:grid-cols-2">
            {project.stills.slice(0, 2).map((caption, index) => (
              <GalleryFigure
                key={index}
                src={media.stills[index]}
                caption={caption}
                index={index + 1}
              />
            ))}
          </div>
          <GalleryFigure
            src={media.stills[2]}
            caption={project.stills[2]}
            index={3}
            wide
          />
          <div className="grid gap-8 sm:grid-cols-2">
            {project.stills.slice(3, 5).map((caption, index) => (
              <GalleryFigure
                key={index + 3}
                src={media.stills[index + 3]}
                caption={caption}
                index={index + 4}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-28 max-w-[1500px] px-4 pb-20 sm:px-6 lg:px-10">
        <Link
          href={`/projects/${nextProject.slug}/`}
          className="group inline-flex flex-col gap-3"
        >
          <span className="eyebrow text-muted">{t(ui.detail.next)}</span>
          <span className="flex items-center gap-3">
            <span
              className={cn(
                "font-medium leading-snug text-ink transition-opacity group-hover:opacity-50",
                isRtl ? "text-[15px]" : "text-[13px] tracking-[0.02em]",
              )}
            >
              {t(nextProject.title)}
            </span>
            <ArrowRight
              className={cn(
                "h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-ink",
                isRtl && "directional",
              )}
            />
          </span>
        </Link>
      </section>

      <nav
        aria-label={t(ui.detail.gallery)}
        className="fixed end-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      >
        <div className="relative flex flex-col gap-1">
          {thumbnails.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => jumpToThumb(index)}
              aria-label={`${t(ui.a11y.jumpTo)} ${index + 1}`}
              aria-current={activeThumb === index ? "true" : undefined}
              className={cn(
                "relative h-6 w-9 overflow-hidden transition-opacity duration-300",
                activeThumb === index
                  ? "opacity-100"
                  : "opacity-40 hover:opacity-75",
              )}
            >
              <span
                aria-hidden="true"
                className="block h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${src})` }}
              />
            </button>
          ))}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-px top-0 h-6 border border-[color:var(--ink)] transition-transform duration-300 ease-editorial"
            style={{ transform: `translateY(${activeThumb * 28}px)` }}
          />
        </div>
      </nav>

      <Overlay
        open={trailerOpen}
        onClose={closeTrailer}
        label={t(ui.detail.trailerTitle)}
      >
        <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col justify-center px-5 pb-24 sm:px-8">
          <p className="eyebrow text-muted">{t(project.title)}</p>
          <p className="mt-3 text-[clamp(22px,2.6vw,32px)] font-medium leading-tight tracking-[-0.02em] text-ink">
            {t(ui.detail.trailerTitle)}
          </p>
          <p className="mt-5 max-w-md text-[13px] leading-[1.75] text-secondary">
            {t(ui.detail.trailerNote)}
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
      </Overlay>
    </article>
  );
}

type GalleryFigureProps = {
  src: string;
  caption: Localized;
  index: number;
  wide?: boolean;
};

function GalleryFigure({ src, caption, index, wide = false }: GalleryFigureProps) {
  const { t, isRtl } = useLanguage();

  return (
    <figure data-gallery-item data-gallery-index={index}>
      <div
        className={cn(
          "relative overflow-hidden",
          wide ? "aspect-[16/9]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={src}
          alt={t(caption)}
          fill
          sizes={wide ? "78vw" : "(min-width: 1024px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-editorial hover:scale-[1.01]"
        />
      </div>
      <figcaption className="mt-2.5 flex items-baseline justify-between gap-4">
        <span
          className={cn(
            "leading-relaxed text-muted",
            isRtl ? "text-[11px]" : "text-[10px]",
          )}
        >
          {t(caption)}
        </span>
        <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
          {String(index).padStart(2, "0")}
        </span>
      </figcaption>
    </figure>
  );
}
