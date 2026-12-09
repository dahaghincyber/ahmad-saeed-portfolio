"use client";

import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { projects } from "@/data/projects";
import { categoryLabels } from "@/data/labels";
import { site, ui } from "@/data/site";
import type { Localized, Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/lenis";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "./icons";

type ViewMode = "list" | "slider";

type HomeFilmstripProps = {
  covers: string[];
};

export default function HomeFilmstrip({ covers }: HomeFilmstripProps) {
  const { t } = useLanguage();
  const [view, setView] = useState<ViewMode>("list");
  const [active, setActive] = useState(0);
  const frameRefs = useRef<Array<HTMLElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view !== "list") return;
    const nodes = frameRefs.current.filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (!Number.isNaN(index)) setActive(index);
        });
      },
      { rootMargin: "-47% 0px -47% 0px", threshold: 0 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [view]);

  useEffect(() => {
    if (view !== "list") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.from("[data-frame]", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, listRef);
    return () => context.revert();
  }, [view]);

  const goToProject = useCallback(
    (index: number) => {
      setActive(index);
      if (view !== "list") return;
      const node = frameRefs.current[index];
      if (node) scrollToElement(node, { center: true });
    },
    [view],
  );

  const stepProject = useCallback((delta: number) => {
    setActive((current) => (current + delta + projects.length) % projects.length);
  }, []);

  const chooseView = (next: ViewMode) => {
    setView(next);
    if (next === "list") {
      window.setTimeout(() => {
        const node = frameRefs.current[active];
        if (node) scrollToElement(node, { center: true });
      }, 90);
    }
  };

  const renderIndex = (items: Project[], heading: Localized, range: string) => (
    <aside className="hidden lg:block">
      <div className="sticky top-24 flex h-[calc(100vh-7rem)] flex-col justify-center pb-10">
        <p className="eyebrow mb-6 text-muted">{t(heading)}</p>
        <ol className="space-y-4">
          {items.map((project) => {
            const index = project.order - 1;
            const selected = active === index;
            return (
              <li key={project.slug}>
                <button
                  type="button"
                  onClick={() => goToProject(index)}
                  className="group block w-full text-start"
                  aria-current={selected ? "true" : undefined}
                >
                  <span className="flex items-baseline gap-3">
                    <span
                      className={cn(
                        "font-mono text-[10px] tracking-[0.12em] transition-colors duration-300",
                        selected ? "text-accent" : "text-muted",
                      )}
                    >
                      {String(project.order).padStart(2, "0")}/
                    </span>
                    <span
                      className={cn(
                        "index-title text-[12px] font-medium uppercase leading-snug tracking-[0.06em] transition-colors duration-300",
                        selected
                          ? "text-ink"
                          : "text-muted group-hover:text-secondary",
                      )}
                    >
                      {t(project.title)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="eyebrow mt-10 text-muted">{range}</p>
      </div>
    </aside>
  );

  return (
    <div>
      <section className="border-b border-hairline px-4 pb-9 pt-10 sm:px-6 lg:px-10 lg:pb-12 lg:pt-16">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow text-secondary">{t(site.role)}</p>
            <h1 className="mt-4 text-[clamp(24px,3.4vw,46px)] font-medium leading-[1.14] tracking-[-0.02em] text-ink">
              {t(site.intro)}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-3 border-t border-hairline pt-4 text-muted lg:border-t-0 lg:pt-0">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="eyebrow">{site.years}</span>
          </div>
        </div>
      </section>

      <div className="sticky top-14 z-30 border-b border-hairline bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <p className="eyebrow text-muted">
            {t(ui.home.indexLabel)}
            <span className="mx-2 text-hairline">/</span>
            01—10
          </p>
          <div
            className="flex items-center gap-0.5 rounded-full border border-hairline bg-canvas p-0.5"
            role="group"
            aria-label={t(ui.home.view)}
          >
            {(["list", "slider"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => chooseView(mode)}
                aria-pressed={view === mode}
                className={cn(
                  "tag rounded-full px-3.5 py-1.5 transition-colors duration-300",
                  view === mode
                    ? "bg-ink text-canvas"
                    : "text-muted hover:text-ink",
                )}
              >
                {t(mode === "list" ? ui.home.list : ui.home.slider)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="px-4 pb-10 pt-6 sm:px-6 lg:px-10">
        {view === "list" ? (
          <div
            ref={listRef}
            className="mx-auto grid max-w-[1800px] gap-10 lg:grid-cols-[minmax(0,25fr)_minmax(0,42fr)_minmax(0,25fr)] lg:gap-8"
          >
            {renderIndex(
              projects.slice(0, 5),
              ui.home.formats,
              "01—05",
            )}

            <div className="flex flex-col gap-1.5">
              {projects.map((project, index) => (
                <ProjectFrame
                  key={project.slug}
                  project={project}
                  cover={covers[index]}
                  active={active === index}
                  index={index}
                  onJump={goToProject}
                  frameRef={(node) => {
                    frameRefs.current[index] = node;
                  }}
                />
              ))}
              <div className="mt-10 flex items-center justify-between border-t border-hairline pt-5 lg:hidden">
                <p className="eyebrow text-muted">{t(ui.home.indexLabel)}</p>
                <p className="eyebrow text-muted">
                  10 {t(ui.home.of)} 10
                </p>
              </div>
            </div>

            {renderIndex(
              projects.slice(5),
              ui.home.international,
              "06—10",
            )}
          </div>
        ) : (
          <SliderView
            active={active}
            covers={covers}
            onSelect={setActive}
            onStep={stepProject}
          />
        )}
      </section>

      <section className="px-4 pb-4 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between border-t border-hairline pt-6">
          <p className="eyebrow text-muted">{t(ui.home.scroll)}</p>
          <span className="h-8 w-px animate-pulse-dot bg-hairline" />
        </div>
      </section>
    </div>
  );
}

type ProjectFrameProps = {
  project: Project;
  cover: string;
  active: boolean;
  index: number;
  onJump: (index: number) => void;
  frameRef: (node: HTMLElement | null) => void;
};

function ProjectFrame({
  project,
  cover,
  active,
  index,
  onJump,
  frameRef,
}: ProjectFrameProps) {
  const { t } = useLanguage();
  const pillRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const pill = pillRef.current;
    if (!pill) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pill.style.left = `${event.clientX - rect.left}px`;
    pill.style.top = `${event.clientY - rect.top}px`;
  };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!active && window.matchMedia("(min-width: 1024px)").matches) {
      event.preventDefault();
      onJump(index);
    }
  };

  return (
    <article
      data-frame
      data-index={index}
      ref={frameRef}
      className="relative"
    >
      <Link
        href={`/projects/${project.slug}/`}
        onClick={handleClick}
        onMouseMove={handleMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group block"
        aria-label={`${t(project.title)} — ${t(ui.home.openProject)}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-surface">
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 1800px) 760px, (min-width: 1024px) 42vw, 100vw"
            className={cn(
              "object-cover transition-[filter,transform] duration-700 ease-editorial",
              active
                ? "scale-100 saturate-100"
                : "scale-[1.015] saturate-[0.35] group-hover:saturate-100",
            )}
            priority={index < 2}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-black/35 to-transparent p-3 text-white/85">
            <span className="font-mono text-[10px] tracking-[0.14em]">
              {String(project.order).padStart(2, "0")}
            </span>
            <span className="tag text-[9px] text-white/75">
              {t(categoryLabels[project.category])}
            </span>
          </div>
          <span
            ref={pillRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-canvas/95 px-4 py-2 text-[9px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur transition-opacity duration-200 lg:inline-flex",
              hovered ? "opacity-100" : "opacity-0",
            )}
          >
            {t(ui.home.openProject)}
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>

      <div className="mt-3 flex items-start justify-between gap-4 lg:hidden">
        <div>
          <p className="eyebrow text-muted">
            {String(project.order).padStart(2, "0")}
            <span className="mx-2">/</span>
            {t(categoryLabels[project.category])}
          </p>
          <h2 className="mt-1.5 text-base font-medium leading-snug text-ink">
            {t(project.title)}
          </h2>
        </div>
        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted" />
      </div>
    </article>
  );
}

type SliderViewProps = {
  active: number;
  covers: string[];
  onSelect: (index: number) => void;
  onStep: (delta: number) => void;
};

function SliderView({ active, covers, onSelect, onStep }: SliderViewProps) {
  const { t, isRtl } = useLanguage();
  const stageRef = useRef<HTMLDivElement>(null);
  const project = projects[active];

  useEffect(() => {
    if (!stageRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = gsap.fromTo(
      stageRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
    );
    return () => {
      animation.kill();
    };
  }, [active]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const forward = isRtl ? -1 : 1;
      onStep(event.key === "ArrowRight" ? forward : -forward);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRtl, onStep]);

  return (
    <div className="mx-auto max-w-5xl pb-8">
      <div ref={stageRef}>
        <Link
          href={`/projects/${project.slug}/`}
          className="group relative block aspect-[16/9] overflow-hidden bg-surface"
        >
          <Image
            src={covers[active]}
            alt={t(project.title)}
            fill
            sizes="(min-width: 1024px) 900px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-4 text-white sm:p-6">
            <div>
              <p className="eyebrow text-white/70">
                {String(project.order).padStart(2, "0")}
                <span className="mx-2">/</span>
                {t(categoryLabels[project.category])}
                <span className="mx-2">·</span>
                {project.year}
              </p>
              <h2 className="mt-2 max-w-2xl text-[clamp(22px,3.2vw,40px)] font-medium leading-[1.1] tracking-[-0.02em]">
                {t(project.title)}
              </h2>
            </div>
            <span className="tag inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/20 px-4 py-2 text-[9px] backdrop-blur-sm">
              {t(ui.home.openProject)}
              <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="max-w-xl text-sm leading-relaxed text-secondary">
            {t(project.tagline)}
          </p>
          <p className="eyebrow mt-3 text-muted">
            {project.year}
            <span className="mx-2">·</span>
            {t(project.format)}
            <span className="mx-2">·</span>
            {t(project.episodes)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label={t(ui.a11y.prev)}
            className="grid h-10 w-10 place-items-center rounded-full border border-hairline text-secondary transition hover:border-ink hover:text-ink"
          >
            <ArrowLeft className={cn("h-4 w-4", isRtl && "directional")} />
          </button>
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label={t(ui.a11y.next)}
            className="grid h-10 w-10 place-items-center rounded-full border border-hairline text-secondary transition hover:border-ink hover:text-ink"
          >
            <ArrowRight className={cn("h-4 w-4", isRtl && "directional")} />
          </button>
        </div>
      </div>

      <ol className="mt-8 flex flex-wrap items-center gap-x-1 gap-y-2 border-t border-hairline pt-4">
        {projects.map((item, index) => (
          <li key={item.slug}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={index === active ? "true" : undefined}
              aria-label={t(item.title)}
              className={cn(
                "border-b px-2 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors",
                index === active
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-secondary",
              )}
            >
              {String(item.order).padStart(2, "0")}
            </button>
          </li>
        ))}
        <li className="ms-auto hidden sm:block">
          <p className="eyebrow text-muted">
            {String(active + 1).padStart(2, "0")} {t(ui.home.of)} 10
          </p>
        </li>
      </ol>
    </div>
  );
}
