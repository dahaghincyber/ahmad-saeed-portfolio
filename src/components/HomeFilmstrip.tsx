"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useViewMode } from "@/context/ViewModeContext";
import { projects } from "@/data/projects";
import { site, ui } from "@/data/site";
import type { Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { isPreloaderDone, onPreloaderDone } from "@/lib/preloaderState";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";
import { navigateWithTransition } from "@/lib/viewTransition";

type HomeFilmstripProps = {
  covers: string[];
};

type Mode = "list" | "slider";

type Metrics = {
  sizes: number[];
  centers: number[];
  span: number;
  viewport: number;
};

type Position = {
  current: number;
  target: number;
};

const COUNT = projects.length;
const LERP = 0.075;
const SIDE_REVEAL_MS = 700;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function frameDimensions(index: number, viewportWidth: number) {
  const landscape = index % 2 === 0;
  const width = landscape
    ? clamp(viewportWidth * 0.245, 290, 430)
    : clamp(viewportWidth * 0.185, 230, 330);
  return {
    width,
    height: landscape ? width * 0.75 : width * 1.25,
  };
}

function buildMetrics(mode: Mode, viewportWidth: number, viewportHeight: number): Metrics {
  const sizes = projects.map((_, index) => {
    const { width, height } = frameDimensions(index, viewportWidth);
    return mode === "list" ? height : width;
  });
  let cursor = 0;
  const centers = sizes.map((size) => {
    const center = cursor + size / 2;
    cursor += size;
    return center;
  });
  return {
    sizes,
    centers,
    span: cursor || 1,
    viewport: mode === "list" ? viewportHeight : viewportWidth,
  };
}

function wrap(value: number, span: number) {
  if (span <= 0) return 0;
  return (((value + span / 2) % span) + span) % span - span / 2;
}

function shortestTarget(center: number, position: number, span: number) {
  const base = center + Math.round((position - center) / span) * span;
  let best = base;
  let bestDistance = Math.abs(base - position);
  [base - span, base + span].forEach((candidate) => {
    const distance = Math.abs(candidate - position);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  });
  return best;
}

function nearestIndex(position: number, metrics: Metrics) {
  let nearest = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  metrics.centers.forEach((center, index) => {
    const distance = Math.abs(wrap(center - position, metrics.span));
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
}

function activeFloatAt(position: number, metrics: Metrics) {
  const base = metrics.centers[0] ?? 0;
  const span = metrics.span;
  if (!metrics.centers.length || span <= 0) return 0;
  const relative = (((position - base) % span) + span) % span;

  for (let index = 0; index < metrics.centers.length - 1; index += 1) {
    const start = metrics.centers[index] - base;
    const end = metrics.centers[index + 1] - base;
    if (relative >= start && relative <= end) {
      return index + (relative - start) / Math.max(1, end - start);
    }
  }

  const last = metrics.centers[metrics.centers.length - 1] - base;
  if (relative >= last) {
    return metrics.centers.length - 1 + (relative - last) / Math.max(1, span - last);
  }
  return 0;
}

function circularIndexDistance(floatIndex: number, itemIndex: number) {
  let difference = Math.abs(floatIndex - itemIndex) % COUNT;
  if (difference > COUNT / 2) difference = COUNT - difference;
  return difference;
}

function circularOpacity(floatIndex: number, itemIndex: number) {
  const distance = circularIndexDistance(floatIndex, itemIndex);
  return Math.max(0.15, 0.15 + 0.8 * Math.pow(0.42, distance));
}

function dialogIsOpen() {
  return Boolean(document.querySelector('[role="dialog"]'));
}

export default function HomeFilmstrip({ covers }: HomeFilmstripProps) {
  const { t, lang, isRtl } = useLanguage();
  const { view } = useViewMode();
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [crosshairHover, setCrosshairHover] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sideRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const viewRef = useRef<Mode>(view);
  const isRtlRef = useRef(isRtl);
  const prefersReducedRef = useRef(false);
  const listMetricsRef = useRef<Metrics>(buildMetrics("list", 1440, 900));
  const sliderMetricsRef = useRef<Metrics>(buildMetrics("slider", 1440, 900));
  const listPosRef = useRef<Position>({ current: 0, target: 0 });
  const sliderPosRef = useRef<Position>({ current: 0, target: 0 });
  const modeProgressRef = useRef({ value: 0 });
  const modeTweenRef = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const hoverRef = useRef(false);
  const suppressClickRef = useRef(false);
  const revealRef = useRef(0);
  const revealStartRef = useRef(0);

  useEffect(() => {
    isRtlRef.current = isRtl;
  }, [isRtl]);

  const paint = useCallback((timestamp: number) => {
    const mode = viewRef.current;
    const listMetrics = listMetricsRef.current;
    const sliderMetrics = sliderMetricsRef.current;
    const listPos = listPosRef.current;
    const sliderPos = sliderPosRef.current;
    const progress = modeProgressRef.current.value;
    const activeMetrics = mode === "list" ? listMetrics : sliderMetrics;
    const activePosition = mode === "list" ? listPos.current : sliderPos.current;
    const velocity =
      mode === "list" ? listPos.target - listPos.current : sliderPos.target - sliderPos.current;
    const skew = clamp(velocity * 0.008, -2.5, 2.5);

    const activeFloat = activeFloatAt(activePosition, activeMetrics);
    const nearest = nearestIndex(activePosition, activeMetrics);
    if (nearest !== activeRef.current) {
      activeRef.current = nearest;
      setActiveIndex(nearest);
    }

    if (revealRef.current < 1 && revealStartRef.current > 0) {
      const elapsed = timestamp - revealStartRef.current;
      if (elapsed > 0) {
        const linear = clamp(elapsed / SIDE_REVEAL_MS, 0, 1);
        revealRef.current = 1 - Math.pow(1 - linear, 3);
      }
    }
    const reveal = revealRef.current;

    for (let index = 0; index < COUNT; index += 1) {
      const frame = frameRefs.current[index];
      if (!frame) continue;

      const listOffset = wrap(listMetrics.centers[index] - listPos.current, listMetrics.span);
      const sliderOffset = wrap(
        sliderMetrics.centers[index] - sliderPos.current,
        sliderMetrics.span,
      );
      const x = sliderOffset * progress;
      const y = listOffset * (1 - progress);

      frame.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(
        2,
      )}px), 0)`;

      const inner = innerRefs.current[index];
      if (inner) {
        const modeOffset = mode === "list" ? listOffset : sliderOffset;
        const normalized = clamp(
          modeOffset / Math.max(1, activeMetrics.viewport * 0.55),
          -1.2,
          1.2,
        );
        const parallax = -normalized * 14;
        const translateX = parallax * progress;
        const translateY = parallax * (1 - progress);
        const skewX = skew * progress;
        const skewY = skew * (1 - progress);
        inner.style.transform = `translate3d(${translateX.toFixed(
          2,
        )}%, ${translateY.toFixed(2)}%, 0) scale(1.28) skew(${skewX.toFixed(
          2,
        )}deg, ${skewY.toFixed(2)}deg)`;
      }

      const side = sideRefs.current[index];
      if (side) {
        side.style.opacity = (circularOpacity(activeFloat, index) * reveal).toFixed(3);
        side.style.filter =
          reveal < 0.999 ? `blur(${((1 - reveal) * 8).toFixed(2)}px)` : "none";
      }
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    prefersReducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const listMetrics = buildMetrics("list", window.innerWidth, window.innerHeight);
    const sliderMetrics = buildMetrics("slider", window.innerWidth, window.innerHeight);
    listMetricsRef.current = listMetrics;
    sliderMetricsRef.current = sliderMetrics;
    listPosRef.current = {
      current: listMetrics.centers[0],
      target: listMetrics.centers[0],
    };
    sliderPosRef.current = {
      current: sliderMetrics.centers[0],
      target: sliderMetrics.centers[0],
    };
    viewRef.current = view;
    modeProgressRef.current.value = view === "slider" ? 1 : 0;

    if (prefersReducedRef.current || isPreloaderDone()) {
      revealRef.current = 1;
    } else {
      revealStartRef.current = performance.now() + 480;
    }

    paint(performance.now());
    // Mount-only setup; view changes are handled by the morph effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  useEffect(() => {
    if (isPreloaderDone()) {
      revealRef.current = 1;
      return;
    }
    return onPreloaderDone(() => {
      if (revealRef.current < 1) {
        revealStartRef.current = Math.min(
          revealStartRef.current || performance.now(),
          performance.now() - 320,
        );
      }
    });
  }, []);

  useEffect(() => {
    viewRef.current = view;

    const active = activeRef.current;
    const targetMetrics = view === "list" ? listMetricsRef.current : sliderMetricsRef.current;
    const position = view === "list" ? listPosRef.current : sliderPosRef.current;
    const center = targetMetrics.centers[active];
    position.current = center;
    position.target = center;

    const targetProgress = view === "slider" ? 1 : 0;
    modeTweenRef.current?.kill();

    if (Math.abs(modeProgressRef.current.value - targetProgress) < 0.001) {
      paint(performance.now());
      return;
    }

    if (prefersReducedRef.current) {
      modeProgressRef.current.value = targetProgress;
      paint(performance.now());
      return;
    }
    modeTweenRef.current = gsap.to(modeProgressRef.current, {
      value: targetProgress,
      duration: 0.95,
      ease: "power3.inOut",
      onUpdate: () => paint(performance.now()),
    });
  }, [view, paint]);

  useEffect(() => {
    let frame = 0;
    const tick = (time: number) => {
      const mode = viewRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      if (prefersReducedRef.current) {
        position.current = position.target;
      } else {
        position.current += (position.target - position.current) * LERP;
        if (Math.abs(position.target - position.current) < 0.02) {
          position.current = position.target;
        }
      }
      paint(time);
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [paint]);

  useEffect(() => {
    const onResize = () => {
      const active = activeRef.current;
      const listMetrics = buildMetrics("list", window.innerWidth, window.innerHeight);
      const sliderMetrics = buildMetrics("slider", window.innerWidth, window.innerHeight);
      listMetricsRef.current = listMetrics;
      sliderMetricsRef.current = sliderMetrics;
      listPosRef.current = {
        current: listMetrics.centers[active],
        target: listMetrics.centers[active],
      };
      sliderPosRef.current = {
        current: sliderMetrics.centers[active],
        target: sliderMetrics.centers[active],
      };
      paint(performance.now());
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [paint]);

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest('[role="dialog"], [data-lenis-prevent]')) {
        return;
      }
      if (dialogIsOpen()) return;

      const mode = viewRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? mode === "list"
              ? window.innerHeight
              : window.innerWidth
            : 1;
      const delta =
        mode === "list"
          ? event.deltaY
          : Math.abs(event.deltaX) >= Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY;

      if (!delta) return;
      position.target += delta * unit * 1.15;
      event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (dialogIsOpen()) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const mode = viewRef.current;
      const horizontal = mode === "slider";
      let direction = 0;

      if (event.key === "ArrowDown") direction = 1;
      else if (event.key === "ArrowUp") direction = -1;
      else if (event.key === "ArrowRight") {
        direction = horizontal && isRtlRef.current ? -1 : 1;
      } else if (event.key === "ArrowLeft") {
        direction = horizontal && isRtlRef.current ? 1 : -1;
      } else {
        return;
      }

      event.preventDefault();
      const metrics = mode === "list" ? listMetricsRef.current : sliderMetricsRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      const from = nearestIndex(position.target, metrics);
      const next = (from + direction + COUNT) % COUNT;
      position.target = shortestTarget(metrics.centers[next], position.current, metrics.span);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let dragging = false;
    let lastAxis = 0;
    let lastTime = 0;
    let pointerVelocity = 0;
    let moved = false;

    const axisOf = (event: PointerEvent) =>
      viewRef.current === "list" ? event.clientY : event.clientX;

    const onPointerDown = (event: PointerEvent) => {
      if (dialogIsOpen()) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      moved = false;
      pointerVelocity = 0;
      lastAxis = axisOf(event);
      lastTime = performance.now();
      suppressClickRef.current = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const axis = axisOf(event);
      const now = performance.now();
      const elapsed = Math.max(1, now - lastTime);
      const delta = axis - lastAxis;
      if (Math.abs(delta) > 0.5) moved = true;
      pointerVelocity = delta / elapsed;

      const mode = viewRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      position.target -= delta;

      lastAxis = axis;
      lastTime = now;
      if (event.cancelable) event.preventDefault();
    };

    const finish = () => {
      if (!dragging) return;
      dragging = false;
      const mode = viewRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      if (performance.now() - lastTime < 90) {
        position.target -= pointerVelocity * 260;
      }
      if (moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);
      }
    };

    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, []);

  const goToProject = useCallback((index: number) => {
    const mode = viewRef.current;
    const metrics = mode === "list" ? listMetricsRef.current : sliderMetricsRef.current;
    const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
    position.target = shortestTarget(metrics.centers[index], position.current, metrics.span);
  }, []);

  const openProject = useCallback(
    (index: number) => {
      const project = projects[index];
      if (!project) return;
      navigateWithTransition(router, `/projects/${project.slug}/`);
    },
    [router],
  );

  const handleFrameClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    index: number,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.button !== 0) return;
    if (suppressClickRef.current) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    if (event.detail === 0 || activeRef.current === index) {
      openProject(index);
    } else {
      goToProject(index);
    }
  };

  const setHover = useCallback((value: boolean) => {
    if (hoverRef.current === value) return;
    hoverRef.current = value;
    setCrosshairHover(value);
  }, []);

  const activeProject = projects[activeIndex] ?? projects[0];
  const openLabel = `${t(ui.home.openProject)} — ${t(activeProject.title)}`;

  return (
    <section
      className="relative h-[100svh] max-h-screen select-none overflow-hidden bg-[var(--bg)] text-[var(--ink)]"
      data-home-aperture
    >
      <h1 className="sr-only">
        {t(site.name)} — {t(site.role)}
      </h1>

      <SideIndex
        projects={projects.slice(0, 5)}
        side="start"
        active={activeIndex}
        sideRefs={sideRefs}
        onJump={goToProject}
      />
      <SideIndex
        projects={projects.slice(5)}
        side="end"
        active={activeIndex}
        sideRefs={sideRefs}
        offset={5}
        onJump={goToProject}
      />

      <div
        ref={stageRef}
        className="relative z-0 h-full w-full touch-none overflow-hidden"
        aria-label={t(ui.home.indexLabel)}
      >
        {projects.map((project, index) => {
          const landscape = index % 2 === 0;
          return (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}/`}
              ref={(node) => {
                frameRefs.current[index] = node;
              }}
              data-view-transition="manual"
              data-aperture-index={index}
              onClick={(event) => handleFrameClick(event, index)}
              onPointerEnter={() => {
                if (activeRef.current === index) setHover(true);
              }}
              onPointerLeave={() => {
                if (activeRef.current === index) setHover(false);
              }}
              aria-label={`${t(project.title)} — ${t(ui.home.openProject)}`}
              className="absolute left-1/2 top-1/2 block cursor-pointer overflow-hidden bg-surface will-change-transform"
              style={{
                width: landscape
                  ? "clamp(290px, 24.5vw, 430px)"
                  : "clamp(230px, 18.5vw, 330px)",
                aspectRatio: landscape ? "4 / 3" : "4 / 5",
                transform: "translate3d(-50%, -50%, 0)",
              }}
            >
              <div
                ref={(node) => {
                  innerRefs.current[index] = node;
                }}
                className="absolute -inset-[4%] will-change-transform"
                style={{ transform: "scale(1.28)" }}
              >
                <Image
                  src={covers[index]}
                  alt=""
                  fill
                  sizes={
                    landscape
                      ? "(min-width: 1800px) 430px, 24.5vw"
                      : "(min-width: 1800px) 330px, 18.5vw"
                  }
                  priority={index < 2}
                  draggable={false}
                  className="object-cover"
                />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center mix-blend-difference">
        <div id="pixelCrosshair" className="relative h-0 w-0">
          <button
            type="button"
            onClick={() => openProject(activeRef.current)}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            aria-label={openLabel}
            className="pointer-events-auto fixed left-1/2 top-1/2 block h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 border border-white"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-white"
              style={{
                clipPath: crosshairHover ? "inset(0%)" : "inset(100%)",
                transition: "clip-path 0.35s cubic-bezier(0.215, 0.61, 0.355, 1)",
              }}
            />
          </button>
          <p className="pointer-events-none absolute top-1/2 start-full ps-4 -translate-y-1/2 overflow-hidden whitespace-nowrap text-white">
            <span
              className={cn(
                "block will-change-transform",
                lang === "en"
                  ? "text-[11px] uppercase tracking-[0.12em]"
                  : "font-arabic text-[13px]",
              )}
              style={{
                transform: crosshairHover ? "translateY(0%)" : "translateY(100%)",
                transition: "transform 0.35s cubic-bezier(0.215, 0.61, 0.355, 1)",
              }}
            >
              {t(ui.home.openProject)}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

type SideIndexProps = {
  projects: Project[];
  side: "start" | "end";
  active: number;
  sideRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  offset?: number;
  onJump: (index: number) => void;
};

function SideIndex({
  projects: items,
  side,
  active,
  sideRefs,
  offset = 0,
  onJump,
}: SideIndexProps) {
  const { t } = useLanguage();

  return (
    <aside
      className={cn(
        "pointer-events-none fixed inset-y-0 z-20 hidden h-screen flex-col justify-between py-[10vh] lg:flex",
        side === "start"
          ? "start-0 w-[clamp(190px,21vw,330px)] pe-6 ps-5 xl:ps-10"
          : "end-0 w-[clamp(190px,21vw,330px)] ps-6 pe-5 xl:pe-10",
      )}
      aria-label={side === "start" ? "01–05" : "06–10"}
    >
      {items.map((project, itemIndex) => {
        const index = offset + itemIndex;
        const selected = active === index;
        return (
          <button
            key={project.slug}
            type="button"
            ref={(node) => {
              sideRefs.current[index] = node;
            }}
            data-side-index-item
            onClick={() => onJump(index)}
            aria-current={selected ? "true" : undefined}
            className={cn(
              "pointer-events-auto flex w-full items-baseline text-ink opacity-0 blur-[8px]",
              side === "start"
                ? "flex-row gap-3 text-start"
                : "flex-row-reverse gap-3 text-end",
            )}
          >
            <span className="w-[22px] shrink-0 font-mono text-[9px] tracking-[0.08em]">
              {String(project.order).padStart(2, "0")}/
            </span>
            <span className="index-title">{t(project.title)}</span>
          </button>
        );
      })}
    </aside>
  );
}
