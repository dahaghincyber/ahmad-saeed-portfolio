"use client";

import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useViewMode } from "@/context/ViewModeContext";
import { projects } from "@/data/projects";
import { site, ui } from "@/data/site";
import type { Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/lenis";
import { ArrowLeft, ArrowRight } from "./icons";

type HomeFilmstripProps = {
  covers: string[];
};

export default function HomeFilmstrip({ covers }: HomeFilmstripProps) {
  const { t } = useLanguage();
  const { view } = useViewMode();
  const [active, setActive] = useState(0);
  const activeRef = useRef(active);
  const frameRefs = useRef<Array<HTMLElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const previousView = useRef(view);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    if (view !== "list") return;
    let frame = 0;
    const checkBottom = () => {
      frame = 0;
      const documentHeight = document.documentElement.scrollHeight;
      if (window.scrollY + window.innerHeight >= documentHeight - 8) {
        setActive((current) =>
          current === projects.length - 1 ? current : projects.length - 1,
        );
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(checkBottom);
    };
    checkBottom();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [view]);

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
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, listRef);
    return () => context.revert();
  }, [view]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = gsap.utils.toArray<HTMLElement>("[data-side-index-item]");
    if (!nodes.length) return;
    const tween = gsap.fromTo(
      nodes,
      { opacity: 0, scale: 0.985 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        stagger: 0.03,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
    );
    return () => {
      tween.kill();
    };
  }, [view]);

  useEffect(() => {
    if (view === previousView.current) return;
    if (view === "slider") {
      window.scrollTo({ top: 0, behavior: "auto" });
      previousView.current = view;
      return;
    }
    const target = activeRef.current;
    previousView.current = view;
    const timeout = window.setTimeout(() => {
      const node = frameRefs.current[target];
      if (!node) return;
      setActive(target);
      scrollToElement(node, { center: true });
    }, 90);
    return () => window.clearTimeout(timeout);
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

  return (
    <div className="relative">
      <h1 className="sr-only">
        {t(site.name)} — {t(site.role)}
      </h1>
      <SideIndex
        items={projects.slice(0, 5)}
        side="start"
        active={active}
        onJump={goToProject}
      />
      <SideIndex
        items={projects.slice(5)}
        side="end"
        active={active}
        onJump={goToProject}
      />

      <section
        className={cn(
          "mx-auto",
          view === "list"
            ? "filmstrip-stage w-[clamp(290px,28vw,430px)]"
            : "flex min-h-screen w-[clamp(290px,36vw,520px)] flex-col justify-center pb-24 pt-20 md:pt-0",
        )}
      >
        {view === "list" ? (
          <div ref={listRef} className="flex flex-col">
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
    </div>
  );
}

type SideIndexProps = {
  items: Project[];
  side: "start" | "end";
  active: number;
  onJump: (index: number) => void;
};

function SideIndex({ items, side, active, onJump }: SideIndexProps) {
  const { t } = useLanguage();

  return (
    <aside
      className={cn(
        "pointer-events-none fixed inset-y-0 z-20 hidden w-[240px] flex-col justify-between px-8 py-24 lg:flex lg:px-12 xl:w-[280px]",
        side === "start" ? "start-0" : "end-0",
      )}
    >
      {items.map((project) => {
        const index = project.order - 1;
        const selected = active === index;
        return (
          <button
            key={project.slug}
            type="button"
            data-side-index-item
            onClick={() => onJump(index)}
            aria-current={selected ? "true" : undefined}
            className={cn(
              "pointer-events-auto flex w-full items-baseline justify-between gap-5 text-start transition-colors duration-[250ms]",
              selected
                ? "text-ink"
                : "text-[#BDBDBD] hover:text-ink",
            )}
          >
            <span className="font-mono text-[9px] tracking-[0.08em]">
              {String(project.order).padStart(2, "0")}
            </span>
            <span className="index-title text-end">{t(project.title)}</span>
          </button>
        );
      })}
    </aside>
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
  const { t, isRtl } = useLanguage();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!active && window.matchMedia("(min-width: 1024px)").matches) {
      event.preventDefault();
      onJump(index);
    }
  };

  return (
    <article data-frame data-index={index} ref={frameRef} className="relative">
      <Link
        href={`/projects/${project.slug}/`}
        onClick={handleClick}
        className="group relative block aspect-square overflow-hidden"
        aria-label={`${t(project.title)} — ${t(ui.home.openProject)}`}
      >
        <Image
          src={cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 28vw, 290px"
          priority={index < 2}
          className={cn(
            "object-cover transition-[opacity,filter] duration-700 ease-editorial",
            active
              ? "opacity-100 saturate-100"
              : "opacity-[0.92] saturate-[0.65] group-hover:opacity-100 group-hover:saturate-100",
          )}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          <span
            className={cn(
              "font-medium text-white",
              isRtl
                ? "font-arabic text-[13px]"
                : "text-[11px] uppercase tracking-[0.12em]",
            )}
          >
            {t(ui.home.openProject)}
          </span>
        </span>
      </Link>

      <div className="mt-3 flex items-baseline gap-3 lg:hidden">
        <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
          {String(project.order).padStart(2, "0")}
        </span>
        <h2 className="index-title text-ink">{t(project.title)}</h2>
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
    <div className="flex flex-col justify-center">
      <div ref={stageRef}>
        <Link
          href={`/projects/${project.slug}/`}
          className="group relative block aspect-square overflow-hidden"
        >
          <Image
            src={covers[active]}
            alt={t(project.title)}
            fill
            sizes="(min-width: 1024px) 36vw, 290px"
            className="object-cover"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          >
            <span
              className={cn(
                "font-medium text-white",
                isRtl
                  ? "font-arabic text-[13px]"
                  : "text-[11px] uppercase tracking-[0.12em]",
              )}
            >
              {t(ui.home.openProject)}
            </span>
          </span>
        </Link>
      </div>

      <div className="mt-7">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-muted">
              {String(project.order).padStart(2, "0")}
              <span className="mx-2">/</span>
              {t(project.format)}
              <span className="mx-2">/</span>
              {project.year}
            </p>
            <h2 className="mt-2 text-[clamp(20px,2.4vw,30px)] font-medium leading-tight tracking-[-0.02em] text-ink">
              {t(project.title)}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label={t(ui.a11y.prev)}
              className="text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className={cn("h-4 w-4", isRtl && "directional")} />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label={t(ui.a11y.next)}
              className="text-muted transition-colors hover:text-ink"
            >
              <ArrowRight className={cn("h-4 w-4", isRtl && "directional")} />
            </button>
          </div>
        </div>

        <p
          className={cn(
            "mt-4 max-w-md text-secondary",
            isRtl ? "text-[13px] leading-[1.8]" : "text-[12px] leading-relaxed",
          )}
        >
          {t(project.tagline)}
        </p>

        <ol className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
          {projects.map((item, index) => (
            <li key={item.slug}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={index === active ? "true" : undefined}
                aria-label={t(item.title)}
                className={cn(
                  "font-mono text-[10px] tracking-[0.08em] transition-colors",
                  index === active
                    ? "text-ink"
                    : "text-[#BDBDBD] hover:text-ink",
                )}
              >
                {String(item.order).padStart(2, "0")}
              </button>
            </li>
          ))}
          <li className="ms-auto">
            <p className="eyebrow text-muted">
              {String(active + 1).padStart(2, "0")} {t(ui.home.of)} 10
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}
