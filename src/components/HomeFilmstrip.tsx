"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { useViewMode } from "@/context/ViewModeContext";
import { ui } from "@/data/site";
import type { Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { useLiveGalleryMap } from "@/lib/galleryClient";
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

const LERP = 0.058;
const SIDE_REVEAL_MS = 700;
const SLIDER_SCALE = 1.38;
const SNAP_IDLE_MS = 220;
const APERTURE_SCALE = 1.34;
const APERTURE_PARALLAX = 24;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function frameDimensions(index: number, viewportWidth: number) {
  const landscape = index % 2 === 0;
  const isNarrow = viewportWidth < 480;
  const width = landscape
    ? isNarrow
      ? clamp(viewportWidth * 0.62, 210, 290)
      : clamp(viewportWidth * 0.245, 290, 430)
    : isNarrow
      ? clamp(viewportWidth * 0.54, 190, 240)
      : clamp(viewportWidth * 0.185, 230, 330);
  return {
    width,
    height: landscape ? width * 0.75 : width * 1.25,
  };
}

function syncFrameSizes(
  frameRefs: React.MutableRefObject<Array<HTMLAnchorElement | null>>,
  count: number,
  viewportWidth: number,
) {
  for (let index = 0; index < count; index += 1) {
    const frame = frameRefs.current[index];
    if (!frame) continue;
    const { width, height } = frameDimensions(index, viewportWidth);
    frame.style.width = `${width.toFixed(1)}px`;
    frame.style.height = `${height.toFixed(1)}px`;
  }
}

function buildMetrics(
  mode: Mode,
  viewportWidth: number,
  viewportHeight: number,
  count: number,
): Metrics {
  const sliderGap = mode === "slider" ? clamp(viewportWidth * 0.026, 22, 42) : 0;
  const sizes = Array.from({ length: count }, (_, index) => {
    const { width, height } = frameDimensions(index, viewportWidth);
    return mode === "list" ? height : width * SLIDER_SCALE + sliderGap;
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

function circularIndexDistance(floatIndex: number, itemIndex: number, count: number) {
  let difference = Math.abs(floatIndex - itemIndex) % count;
  if (difference > count / 2) difference = count - difference;
  return difference;
}

function circularOpacity(floatIndex: number, itemIndex: number, count: number) {
  const distance = circularIndexDistance(floatIndex, itemIndex, count);
  return Math.max(0.15, 0.15 + 0.8 * Math.pow(0.42, distance));
}

function dialogIsOpen() {
  return Boolean(document.querySelector('[role="dialog"]'));
}

export default function HomeFilmstrip({ covers }: HomeFilmstripProps) {
  const { content } = useContent();
  const projects = content.projects;
  const site = content.site;
  const COUNT = projects.length;
  const { t, lang, isRtl } = useLanguage();
  const { view } = useViewMode();
  const router = useRouter();
  const liveGallery = useLiveGalleryMap();
  const [activeIndex, setActiveIndex] = useState(0);
  const [crosshairHover, setCrosshairHover] = useState(false);
  const [preloaderReady, setPreloaderReady] = useState(() => isPreloaderDone());
  const [isMobileOrTouch, setIsMobileOrTouch] = useState(false);

  useEffect(() => {
    const mqNarrow = window.matchMedia("(max-width: 767px)");
    const mqNoHover = window.matchMedia("(hover: none), (pointer: coarse)");
    const sync = () => {
      setIsMobileOrTouch(mqNarrow.matches || mqNoHover.matches);
    };
    sync();
    mqNarrow.addEventListener("change", sync);
    mqNoHover.addEventListener("change", sync);
    return () => {
      mqNarrow.removeEventListener("change", sync);
      mqNoHover.removeEventListener("change", sync);
    };
  }, []);

  const stageRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sideRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const wheelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hoveredWheelRef = useRef<number | null>(null);

  const viewRef = useRef<Mode>(view);
  const isRtlRef = useRef(isRtl);
  const countRef = useRef(COUNT);
  const projectsRef = useRef(projects);
  const prefersReducedRef = useRef(false);
  const listMetricsRef = useRef<Metrics>(buildMetrics("list", 1440, 900, COUNT));
  const sliderMetricsRef = useRef<Metrics>(buildMetrics("slider", 1440, 900, COUNT));
  const listPosRef = useRef<Position>({ current: 0, target: 0 });
  const sliderPosRef = useRef<Position>({ current: 0, target: 0 });
  const modeProgressRef = useRef({ value: 0 });
  const modeTweenRef = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const hoverRef = useRef(false);
  const crosshairButtonHoverRef = useRef(false);
  const hoveredSideRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: -9999,
    y: -9999,
    inside: false,
  });
  const suppressClickRef = useRef(false);
  const revealRef = useRef(0);
  const revealStartRef = useRef(0);
  const snapTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    isRtlRef.current = isRtl;
  }, [isRtl]);

  useEffect(() => {
    countRef.current = COUNT;
    projectsRef.current = projects;
  }, [COUNT, projects]);

  // Magnetic snap helper: smoothly pulls the nearest slide into exact center when scrolling stops
  const scheduleMagneticSnap = useCallback((delay = SNAP_IDLE_MS) => {
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
    }
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      if (draggingRef.current) return;
      const mode = viewRef.current;
      const metrics = mode === "list" ? listMetricsRef.current : sliderMetricsRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      const nearest = nearestIndex(position.target, metrics);
      position.target = shortestTarget(metrics.centers[nearest], position.current, metrics.span);
    }, delay);
  }, []);

  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, []);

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
    const skew = clamp(velocity * 0.011, -3.5, 3.5);
    const total = countRef.current;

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
    const cardScale = 1 + (SLIDER_SCALE - 1) * progress;

    for (let index = 0; index < total; index += 1) {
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
      )}px), 0) scale(${cardScale.toFixed(4)})`;

      const inner = innerRefs.current[index];
      if (inner) {
        const modeOffset = mode === "list" ? listOffset : sliderOffset;
        const normalized = clamp(
          modeOffset / Math.max(1, activeMetrics.viewport * 0.55),
          -1.2,
          1.2,
        );
        const parallax = -normalized * APERTURE_PARALLAX;
        const translateX = parallax * progress;
        const translateY = parallax * (1 - progress);
        const skewX = skew * progress;
        const skewY = skew * (1 - progress);
        inner.style.transform = `translate3d(${translateX.toFixed(
          2,
        )}%, ${translateY.toFixed(2)}%, 0) scale(${APERTURE_SCALE}) skew(${skewX.toFixed(
          2,
        )}deg, ${skewY.toFixed(2)}deg)`;
      }

      const side = sideRefs.current[index];
      if (side) {
        const baseOpacity =
          hoveredSideRef.current === index ? 1 : circularOpacity(activeFloat, index, total);
        const listVisibility = 1 - progress;
        side.style.opacity = (baseOpacity * reveal * listVisibility).toFixed(3);
        side.style.filter =
          reveal < 0.999 ? `blur(${((1 - reveal) * 8).toFixed(2)}px)` : "none";
      }

      // Smooth flat horizontal wheel-picker synced frame-by-frame with slider position
      const wheelEl = wheelRefs.current[index];
      if (wheelEl) {
        const sliderFloat = activeFloatAt(sliderPos.current, sliderMetrics);
        const signedDelta =
          ((((index - sliderFloat) % total) + total + total / 2) % total) - total / 2;
        const absDist = Math.abs(signedDelta);
        const wheelStep = clamp(sliderMetrics.viewport * 0.145, 145, 220);
        const wx = signedDelta * wheelStep;
        const baseWheelOpacity = absDist > 2.8 ? 0 : Math.pow(0.36, absDist);
        const wheelOpacity =
          hoveredWheelRef.current === index
            ? Math.max(baseWheelOpacity, 0.85)
            : baseWheelOpacity;
        const wheelScale = 1 - Math.min(absDist, 2.2) * 0.04;
        wheelEl.style.transform = `translate3d(calc(-50% + ${wx.toFixed(2)}px), -50%, 0) scale(${wheelScale.toFixed(3)})`;
        wheelEl.style.opacity = (wheelOpacity * progress).toFixed(3);
        wheelEl.style.pointerEvents =
          progress > 0.5 && wheelOpacity > 0.08 ? "auto" : "none";
      }
    }

    // Keep crosshair hover accurate only AFTER preloader finishes
    const activeFrame = frameRefs.current[nearest];
    const ptr = pointerPosRef.current;
    let overActive = false;
    if (isPreloaderDone() && !dialogIsOpen()) {
      overActive = crosshairButtonHoverRef.current;
      if (!overActive && ptr.inside && activeFrame) {
        const rect = activeFrame.getBoundingClientRect();
        overActive =
          ptr.x >= rect.left &&
          ptr.x <= rect.right &&
          ptr.y >= rect.top &&
          ptr.y <= rect.bottom;
      }
    }
    if (overActive !== hoverRef.current) {
      hoverRef.current = overActive;
      setCrosshairHover(overActive);
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    prefersReducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const listMetrics = buildMetrics("list", window.innerWidth, window.innerHeight, countRef.current);
    const sliderMetrics = buildMetrics("slider", window.innerWidth, window.innerHeight, countRef.current);
    syncFrameSizes(frameRefs, countRef.current, window.innerWidth);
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
      revealStartRef.current = 0;
    }

    paint(performance.now());
    // Mount-only setup; view changes are handled by the morph effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  useEffect(() => {
    if (isPreloaderDone()) {
      revealRef.current = 1;
      setPreloaderReady(true);
      return;
    }
    return onPreloaderDone(() => {
      setPreloaderReady(true);
      if (revealRef.current < 1) {
        revealStartRef.current = performance.now();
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
      duration: 0.9,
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
      const listMetrics = buildMetrics("list", window.innerWidth, window.innerHeight, countRef.current);
      const sliderMetrics = buildMetrics("slider", window.innerWidth, window.innerHeight, countRef.current);
      syncFrameSizes(frameRefs, countRef.current, window.innerWidth);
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
      scheduleMagneticSnap(SNAP_IDLE_MS);
      event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [scheduleMagneticSnap]);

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
      const total = countRef.current;
      const next = (from + direction + total) % total;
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
      draggingRef.current = true;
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
      draggingRef.current = false;
      const mode = viewRef.current;
      const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
      if (performance.now() - lastTime < 90) {
        position.target -= pointerVelocity * 240;
      }
      if (moved) {
        scheduleMagneticSnap(180);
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
  }, [scheduleMagneticSnap]);

  const goToProject = useCallback((index: number) => {
    const mode = viewRef.current;
    const metrics = mode === "list" ? listMetricsRef.current : sliderMetricsRef.current;
    const position = mode === "list" ? listPosRef.current : sliderPosRef.current;
    position.target = shortestTarget(metrics.centers[index], position.current, metrics.span);
  }, []);

  const openProject = useCallback(
    (index: number) => {
      const project = projectsRef.current[index];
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

  useEffect(() => {
    const onPointerTrack = (event: PointerEvent) => {
      pointerPosRef.current = {
        x: event.clientX,
        y: event.clientY,
        inside: true,
      };
    };
    const onPointerLeaveWindow = () => {
      pointerPosRef.current.inside = false;
    };
    window.addEventListener("pointermove", onPointerTrack, { passive: true });
    document.addEventListener("pointerleave", onPointerLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onPointerTrack);
      document.removeEventListener("pointerleave", onPointerLeaveWindow);
    };
  }, []);

  const setHover = useCallback((value: boolean) => {
    crosshairButtonHoverRef.current = value;
    if (hoverRef.current === value) return;
    hoverRef.current = value;
    setCrosshairHover(value);
  }, []);

  const activeProject = projects[activeIndex] ?? projects[0];
  const openLabel = `${t(ui.home.openProject)} — ${t(activeProject.title)}`;
  const openProjectText = t(ui.home.openProject);
  const mobileProjectTitle = t(activeProject.title);

  // Crosshair visibility rules:
  // - Desktop (hover capable & >=768px): square + label completely hidden unless hovering center card.
  // - Mobile / Touch:
  //   - Vertical mode ("list"): permanently show square + active project title (after preloader).
  //   - Horizontal mode ("slider"): completely hide square & crosshair overlay.
  const showCrosshair =
    preloaderReady &&
    (isMobileOrTouch ? view === "list" : crosshairHover);
  const crosshairText = isMobileOrTouch ? mobileProjectTitle : openProjectText;

  return (
    <section
      className="relative h-[100svh] max-h-screen select-none overflow-hidden bg-[var(--bg)] text-[var(--ink)]"
      data-home-aperture
    >
      <h1 className="sr-only">
        {t(site.name)} — {t(site.role)}
      </h1>

      {/* Vertical Side Indices (hidden cleanly in Horizontal / slider mode) */}
      <SideIndex
        projects={projects.slice(0, 5)}
        side="start"
        active={activeIndex}
        hidden={view === "slider"}
        sideRefs={sideRefs}
        hoveredSideRef={hoveredSideRef}
        onJump={goToProject}
      />
      <SideIndex
        projects={projects.slice(5)}
        side="end"
        active={activeIndex}
        hidden={view === "slider"}
        sideRefs={sideRefs}
        hoveredSideRef={hoveredSideRef}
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
                hoveredWheelRef.current = index;
              }}
              onPointerLeave={() => {
                if (hoveredWheelRef.current === index) hoveredWheelRef.current = null;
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
                style={{ transform: `scale(${APERTURE_SCALE})` }}
              >
                <Image
                  src={liveGallery?.[project.slug]?.cover || covers[index]}
                  alt=""
                  fill
                  unoptimized
                  sizes={
                    landscape
                      ? "(min-width: 1800px) 600px, 34vw"
                      : "(min-width: 1800px) 460px, 26vw"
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

      {/* Real-time per-pixel pure Black-or-White Center Crosshair */}
      <div
        className={cn(
          "pointer-events-none fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ease-editorial",
          showCrosshair ? "opacity-100" : "opacity-0",
        )}
        aria-hidden={!showCrosshair}
      >
        {/* Inline SVG mask so the backdrop-filter shapes are clipped strictly to the glyph outlines */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <mask id="crosshair-text-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="260" height="32">
              <rect x="0" y="0" width="260" height="32" fill="black" />
              <text
                x={isRtl ? "256" : "4"}
                y="17"
                direction={isRtl ? "rtl" : "ltr"}
                dominantBaseline="central"
                textAnchor="start"
                fill="white"
                style={{
                  fontFamily: isRtl
                    ? "var(--font-current-arabic), system-ui, sans-serif"
                    : "var(--font-inter), system-ui, sans-serif",
                  fontSize: lang === "en" ? "11px" : "13px",
                  fontWeight: 600,
                  letterSpacing: lang === "en" ? "0.12em" : "0",
                  textTransform: lang === "en" ? "uppercase" : "none",
                }}
              >
                {crosshairText}
              </text>
            </mask>
          </defs>
        </svg>

        <div id="pixelCrosshair" className="relative h-0 w-0">
          {/* Interactive 10x10 center square with per-pixel pure B/W backdrop filter */}
          <button
            type="button"
            tabIndex={showCrosshair ? 0 : -1}
            onClick={() => openProject(activeRef.current)}
            onPointerEnter={() => preloaderReady && !isMobileOrTouch && setHover(true)}
            onPointerLeave={() => !isMobileOrTouch && setHover(false)}
            aria-label={openLabel}
            className={cn(
              "fixed left-1/2 top-1/2 block h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 cursor-pointer",
              showCrosshair ? "pointer-events-auto" : "pointer-events-none",
            )}
          >
            {/* Hollow 1px border frame using per-pixel grayscale -> invert -> contrast(999) */}
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backdropFilter: "grayscale(1) invert(1) contrast(999)",
                WebkitBackdropFilter: "grayscale(1) invert(1) contrast(999)",
                clipPath:
                  "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 1px, 1px 1px, 1px calc(100% - 1px), calc(100% - 1px) calc(100% - 1px), calc(100% - 1px) 1px, 0% 1px)",
              }}
            />
            {/* Hover solid fill using the exact same per-pixel pure B/W backdrop filter */}
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backdropFilter: "grayscale(1) invert(1) contrast(999)",
                WebkitBackdropFilter: "grayscale(1) invert(1) contrast(999)",
                clipPath:
                  !isMobileOrTouch && crosshairHover ? "inset(0%)" : "inset(100%)",
                transition: "clip-path 0.35s cubic-bezier(0.215, 0.61, 0.355, 1)",
              }}
            />
          </button>

          {/* Per-pixel pure B/W label (Desktop hover: "OPEN PROJECT" · Mobile vertical: active project title) */}
          <div className="pointer-events-none absolute start-full top-1/2 h-[32px] w-[260px] -translate-y-1/2 overflow-hidden ps-3">
            <div
              className="h-[32px] w-[260px] will-change-transform"
              style={{
                transform: showCrosshair ? "translateY(0%)" : "translateY(100%)",
                transition: "transform 0.35s cubic-bezier(0.215, 0.61, 0.355, 1)",
              }}
            >
              <div
                aria-hidden="true"
                className="h-[32px] w-[260px]"
                style={{
                  backdropFilter: "grayscale(1) invert(1) contrast(999)",
                  WebkitBackdropFilter: "grayscale(1) invert(1) contrast(999)",
                  mask: "url(#crosshair-text-mask)",
                  WebkitMask: "url(#crosshair-text-mask)",
                }}
              />
            </div>
            <span className="sr-only">{crosshairText}</span>
          </div>
        </div>
      </div>

      {/* Minimal Flat Horizontal Wheel-Picker (Horizontal / slider mode) */}
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-14 z-30 flex justify-center transition-opacity duration-500 ease-editorial sm:bottom-10 lg:bottom-8",
          view === "slider" ? "opacity-100" : "opacity-0",
        )}
        aria-hidden={view !== "slider"}
      >
        <nav
          aria-label={t(ui.home.indexLabel)}
          className="relative h-10 w-[min(86vw,960px)] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 22%, black 78%, transparent 100%)",
          }}
        >
          {projects.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              ref={(node) => {
                wheelRefs.current[index] = node;
              }}
              tabIndex={view === "slider" ? 0 : -1}
              onClick={() => goToProject(index)}
              onPointerEnter={() => {
                hoveredWheelRef.current = index;
              }}
              onPointerLeave={() => {
                if (hoveredWheelRef.current === index) hoveredWheelRef.current = null;
              }}
              aria-current={activeIndex === index ? "true" : undefined}
              className="absolute left-1/2 top-1/2 flex items-baseline gap-2 whitespace-nowrap text-ink opacity-0 will-change-transform"
              style={{ transform: "translate3d(-50%, -50%, 0)" }}
            >
              <span className="font-mono text-[9.5px] tracking-[0.06em] opacity-60">
                {String(project.order).padStart(2, "0")}/
              </span>
              <span
                className={cn(
                  "font-medium",
                  isRtl
                    ? "font-arabic text-[13.5px]"
                    : "text-[11px] uppercase tracking-[0.08em]",
                )}
              >
                {t(project.title)}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

type SideIndexProps = {
  projects: Project[];
  side: "start" | "end";
  active: number;
  hidden: boolean;
  sideRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  hoveredSideRef: React.MutableRefObject<number | null>;
  offset?: number;
  onJump: (index: number) => void;
};

function SideIndex({
  projects: items,
  side,
  active,
  hidden,
  sideRefs,
  hoveredSideRef,
  offset = 0,
  onJump,
}: SideIndexProps) {
  const { t } = useLanguage();

  return (
    <aside
      className={cn(
        "pointer-events-none fixed inset-y-0 z-20 hidden h-screen flex-col justify-between py-[12vh] lg:flex",
        side === "start" ? "start-[7.7vw]" : "end-[7.7vw]",
      )}
      aria-label={side === "start" ? "01–05" : "06–10"}
      aria-hidden={hidden}
    >
      {items.map((project, itemIndex) => {
        const index = offset + itemIndex;
        const selected = active === index;
        return (
          <div
            key={project.slug}
            className={cn(
              "flex h-[11vh] items-center",
              side === "start" ? "justify-start" : "justify-end",
            )}
          >
            <button
              type="button"
              ref={(node) => {
                sideRefs.current[index] = node;
              }}
              tabIndex={hidden ? -1 : 0}
              data-side-index-item
              onClick={() => onJump(index)}
              onPointerEnter={() => {
                hoveredSideRef.current = index;
              }}
              onPointerLeave={() => {
                if (hoveredSideRef.current === index) {
                  hoveredSideRef.current = null;
                }
              }}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "flex items-baseline gap-[0.55vw] text-ink opacity-0 blur-[8px] transition-opacity duration-200",
                hidden ? "pointer-events-none" : "pointer-events-auto",
              )}
            >
              <span className="w-[8.2vw] shrink-0 text-start font-mono text-[clamp(9px,0.68vw,11px)] tracking-[0.06em]">
                {String(project.order).padStart(2, "0")}/
              </span>
              <span
                className={cn(
                  "index-title w-[16vw]",
                  side === "start" ? "text-start" : "text-end",
                )}
              >
                {t(project.title)}
              </span>
            </button>
          </div>
        );
      })}
    </aside>
  );
}
