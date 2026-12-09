"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { getNextProject } from "@/data/projects";
import { categoryLabels } from "@/data/labels";
import { site, ui } from "@/data/site";
import type { Localized, MediaSet, Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/lenis";
import { ArrowLeft, ArrowRight, ArrowUpRight, LaurelMark, PlayIcon } from "./icons";
import Overlay from "./Overlay";

type ProjectDetailProps = {
  project: Project;
  media: MediaSet;
};

export default function ProjectDetail({ project, media }: ProjectDetailProps) {
  const { t, isRtl } = useLanguage();
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [activeThumb, setActiveThumb] = useState(0);
  const [progress, setProgress] = useState(0);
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

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const value =
        scrollable > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)))
          : 0;
      setProgress(value);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jumpToThumb = (index: number) => {
    const node = document.querySelector<HTMLElement>(
      `[data-gallery-index="${index}"]`,
    );
    if (node) scrollToElement(node, { offset: -76 });
  };

  const specs: Array<{ label: Localized; value: Localized }> = [
    { label: ui.detail.role, value: project.role },
    { label: ui.detail.episodes, value: project.episodes },
    { label: ui.detail.duration, value: project.duration },
    { label: ui.detail.genre, value: project.format },
    { label: ui.detail.year, value: { en: project.year, ar: project.year } },
    { label: ui.detail.broadcast, value: project.broadcast },
  ];

  return (
    <article className="pb-10">
      <header className="px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex items-center justify-between gap-4 border-b border-hairline py-4">
            <Link
              href="/"
              className="nav-link group inline-flex items-center gap-2 text-muted transition hover:text-ink md:hidden"
            >
              <ArrowLeft
                className={cn(
                  "h-3.5 w-3.5 transition group-hover:-translate-x-0.5",
                  isRtl && "directional",
                )}
              />
              {t(ui.detail.back)}
            </Link>
            <p className="eyebrow text-muted">
              {String(project.order).padStart(2, "0")} / 10
            </p>
          </div>

          <div className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:pt-14">
            <div>
              <p className="eyebrow text-secondary">
                {t(categoryLabels[project.category])}
                <span className="mx-2 text-muted">·</span>
                {project.year}
              </p>
              <h1 className="mt-4 text-[clamp(34px,5vw,64px)] font-medium leading-[1.02] tracking-[-0.03em] text-ink">
                {t(project.title)}
              </h1>
              <p className="mt-3 text-sm text-muted">{t(project.subtitle)}</p>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-secondary md:text-base">
                {t(project.tagline)}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="tag inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-medium text-canvas transition hover:bg-accent"
                >
                  <PlayIcon className="h-3 w-3" />
                  {t(ui.detail.watchTrailer)}
                </button>
                <a
                  href={`mailto:${site.email}`}
                  className="tag inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 font-medium text-secondary transition hover:border-ink/40 hover:text-ink"
                >
                  {t(ui.nav.contact)}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            <dl className="grid h-fit grid-cols-2 gap-x-6 gap-y-5">
              {specs.map((spec, index) => (
                <div
                  key={index}
                  className={cn(
                    "border-t border-hairline pt-3",
                    (index === 0 || index === specs.length - 1) && "col-span-2",
                  )}
                >
                  <dt className="eyebrow text-muted">{t(spec.label)}</dt>
                  <dd className="mt-1.5 text-[13px] leading-snug text-ink">
                    {t(spec.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <figure
        data-gallery-item
        data-gallery-index="0"
        className="mt-10 lg:mt-14"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface">
          <Image
            src={media.cover}
            alt={t(project.title)}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        </div>
        <figcaption className="mx-auto flex max-w-[1500px] items-baseline justify-between gap-4 px-4 pt-3 sm:px-6 lg:px-10">
          <span className="text-[11px] text-muted">
            {t(project.title)} — {project.year}
          </span>
          <span className="font-mono text-[9px] tracking-[0.12em] text-muted">
            16:9
          </span>
        </figcaption>
      </figure>

      <section className="mx-auto mt-16 max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
          <div>
            <p className="eyebrow text-accent">{t(ui.detail.logline)}</p>
            <p className="mt-4 max-w-3xl text-[clamp(20px,2.4vw,28px)] leading-[1.45] text-ink">
              {t(project.logline)}
            </p>
            <div className="mt-8 max-w-[65ch] space-y-5 text-[15px] leading-[1.8] text-secondary">
              {project.description.map((paragraph, index) => (
                <p key={index}>{t(paragraph)}</p>
              ))}
            </div>
          </div>

          <aside className="h-fit border-t border-hairline pt-5">
            <p className="eyebrow text-muted">{t(ui.detail.impact)}</p>
            <div className="mt-4 divide-y divide-hairline border-b border-hairline">
              {project.impact.map((item, index) => (
                <div key={index} className="py-4">
                  <p className="text-[clamp(18px,2vw,24px)] font-medium leading-tight text-ink">
                    {t(item.value)}
                  </p>
                  <p className="eyebrow mt-1.5 text-muted">
                    {t(item.label)}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="mt-16 border-y border-hairline bg-surface/50">
        <div className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
          <div className="flex items-end justify-between border-b border-hairline pb-4">
            <p className="eyebrow text-ink">
              {t(isDocumentary ? ui.detail.approach : ui.detail.mechanics)}
            </p>
            <span className="font-mono text-[9px] tracking-[0.12em] text-muted">
              {String(project.mechanics.length).padStart(2, "0")}
            </span>
          </div>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {project.mechanics.map((mechanic, index) => (
              <div key={index} className="border-t border-ink/20 pt-4">
                <span className="font-mono text-[10px] tracking-[0.12em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-3 text-lg font-medium leading-snug text-ink">
                  {t(mechanic.label)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  {t(mechanic.text)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {project.festivals.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1500px] px-4 sm:px-6 lg:px-10">
          <p className="eyebrow text-muted">{t(ui.detail.festivals)}</p>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {project.festivals.map((festival, index) => (
              <li
                key={index}
                className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-canvas px-4 py-2"
              >
                <LaurelMark className="h-5 w-5 shrink-0 text-muted" />
                <span className="text-xs text-secondary">{t(festival)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto mt-16 max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between border-b border-hairline pb-3">
          <p className="eyebrow text-ink">{t(ui.detail.gallery)}</p>
          <p className="eyebrow text-muted">
            {String(project.stills.length).padStart(2, "0")} / 05
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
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
          <div className="grid gap-2 sm:grid-cols-2">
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

      <section className="mx-auto mt-20 max-w-[1500px] px-4 pb-16 sm:px-6 lg:px-10">
        <Link
          href={`/projects/${nextProject.slug}/`}
          className="group flex flex-col gap-3 border-t border-hairline pt-6"
        >
          <span className="eyebrow text-muted">{t(ui.detail.next)}</span>
          <span className="flex items-baseline justify-between gap-6">
            <span className="text-[clamp(26px,4.5vw,54px)] font-medium leading-none tracking-[-0.02em] text-ink transition-colors duration-300 group-hover:text-accent">
              {t(nextProject.title)}
            </span>
            <ArrowRight
              className={cn(
                "h-6 w-6 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-accent",
                isRtl && "directional",
              )}
            />
          </span>
        </Link>
      </section>

      <nav
        aria-label={t(ui.detail.gallery)}
        className="fixed end-3 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      >
        <div className="flex flex-col gap-1.5 border border-hairline bg-canvas/80 p-1.5 backdrop-blur-md">
          {thumbnails.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => jumpToThumb(index)}
              aria-label={`${t(ui.a11y.jumpTo)} ${index + 1}`}
              aria-current={activeThumb === index ? "true" : undefined}
              className={cn(
                "relative h-[30px] w-[48px] overflow-hidden border transition duration-300",
                activeThumb === index
                  ? "border-accent opacity-100"
                  : "border-transparent opacity-55 hover:opacity-90",
              )}
            >
              <span
                aria-hidden="true"
                className="block h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${src})` }}
              />
            </button>
          ))}
        </div>
      </nav>

      <div
        role="progressbar"
        aria-label={t(ui.detail.scrollProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="fixed bottom-4 start-4 z-40 flex items-center gap-2 bg-canvas/80 px-2 py-1 backdrop-blur"
      >
        <span className="font-mono text-[10px] tabular-nums tracking-[0.08em] text-ink">
          {progress}%
        </span>
        <span className="relative block h-px w-10 overflow-hidden bg-hairline">
          <span
            className="absolute inset-y-0 start-0 bg-accent transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </span>
      </div>

      <Overlay
        open={trailerOpen}
        onClose={closeTrailer}
        label={t(ui.detail.trailerTitle)}
        tone="centered"
      >
        <div className="mx-auto w-full max-w-4xl px-5 pb-24 sm:px-8">
          <div className="relative flex min-h-[340px] flex-col items-center justify-center gap-5 border border-hairline bg-ink px-6 py-10 text-center text-canvas sm:aspect-video sm:min-h-0">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-canvas/25">
              <PlayIcon className="ms-1 h-6 w-6 text-canvas/90" />
            </span>
            <div>
              <p className="eyebrow text-canvas/60">{t(project.title)}</p>
              <p className="mt-2 text-lg font-medium">{t(ui.detail.trailerTitle)}</p>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-canvas/65">
              {t(ui.detail.trailerNote)}
            </p>
            <a
              href={`mailto:${site.email}`}
              className="mt-1 inline-flex items-center gap-2 border-b border-canvas/40 pb-1 text-[10px] uppercase tracking-label text-canvas/90 transition hover:border-accent hover:text-white"
            >
              {site.email}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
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
  const { t } = useLanguage();

  return (
    <figure data-gallery-item data-gallery-index={index}>
      <div
        className={cn(
          "relative overflow-hidden bg-surface",
          wide ? "aspect-[16/9]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={src}
          alt={t(caption)}
          fill
          sizes={wide ? "100vw" : "(min-width: 1024px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-editorial hover:scale-[1.02]"
        />
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-4">
        <span className="text-[11px] text-muted">{t(caption)}</span>
        <span className="font-mono text-[9px] tracking-[0.12em] text-muted">
          {String(index).padStart(2, "0")}
        </span>
      </figcaption>
    </figure>
  );
}
