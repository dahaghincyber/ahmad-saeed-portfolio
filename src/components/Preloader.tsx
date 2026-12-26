"use client";

import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_CONTENT, useContent } from "@/context/ContentContext";
import { useLiveGalleryMap } from "@/lib/galleryClient";
import { finishPreloader, startPreloader } from "@/lib/preloaderState";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";

let hasPlayedOnThisDocumentLoad = false;

type PreloaderProps = {
  covers: string[];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function targetFrameDimensions(index: number, viewportWidth: number) {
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

export default function Preloader({ covers }: PreloaderProps) {
  const { featuredProjects } = useContent();
  const liveGallery = useLiveGalleryMap();
  const rootRef = useRef<HTMLDivElement>(null);
  const seedRef = useRef<HTMLDivElement>(null);
  const seedFillRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);
  const [active, setActive] = useState(true);

  const activeCovers = useMemo(() => {
    const coversBySlug: Record<string, string> = {};
    DEFAULT_CONTENT.projects.forEach((p, idx) => {
      if (covers[idx]) coversBySlug[p.slug] = covers[idx];
    });
    const list = featuredProjects.map(
      (proj) =>
        liveGallery?.[proj.slug]?.cover ||
        coversBySlug[proj.slug] ||
        "/images/placeholder-cover.svg",
    );
    return list.length > 0 ? list : covers;
  }, [covers, featuredProjects, liveGallery]);

  const close = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();
    finishPreloader();
    setActive(false);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!active) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hasPlayedOnThisDocumentLoad || reduced) {
      finishPreloader();
      setActive(false);
      return;
    }

    const root = rootRef.current;
    const seed = seedRef.current;
    const seedFill = seedFillRef.current;
    const strip = stripRef.current;
    if (!root || !seed || !seedFill || !strip) return;

    const thumbs = Array.from(strip.querySelectorAll<HTMLElement>("[data-thumb]"));
    if (!thumbs.length) {
      close();
      return;
    }

    hasPlayedOnThisDocumentLoad = true;
    startPreloader();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const centerX = vw / 2;
    const centerY = vh / 2;
    const count = thumbs.length;

    const thumbSize = clamp(vw * 0.011, 12, 16);
    const maxRowWidth = vw * 0.84;
    const rawGap = clamp(vw * 0.014, 14, 24);
    const fitGap =
      count > 1 ? Math.max(6, Math.min(rawGap, (maxRowWidth - count * thumbSize) / (count - 1))) : 0;
    const thumbGap = fitGap;
    const rowWidth = count * thumbSize + Math.max(0, count - 1) * thumbGap;
    const rowStartX = centerX - rowWidth / 2;

    // Precompute exact HomeFilmstrip vertical offsets centered on index 0
    const dims = thumbs.map((_, index) => targetFrameDimensions(index, vw));
    const centers: number[] = [];
    let cursor = 0;
    for (let i = 0; i < count; i += 1) {
      centers.push(cursor + dims[i].height / 2);
      cursor += dims[i].height;
    }
    const span = cursor || 1;
    const focusPos = centers[0] ?? 0;

    const wrapOffset = (value: number) =>
      ((((value + span / 2) % span) + span) % span) - span / 2;

    // Monotonic order (top -> center -> bottom) so cards never cross
    const items = thumbs
      .map((el, projectIndex) => {
        const offsetY = wrapOffset(centers[projectIndex] - focusPos);
        const normalized = clamp(offsetY / Math.max(1, vh * 0.55), -1.2, 1.2);
        const parallaxYPercent = -normalized * 24;
        return {
          el,
          inner: el.querySelector<HTMLElement>("[data-thumb-inner]"),
          projectIndex,
          dim: dims[projectIndex],
          offsetY,
          parallaxYPercent,
        };
      })
      .sort((a, b) => a.offsetY - b.offsetY);

    const centerSlot = items.findIndex((item) => item.projectIndex === 0);
    const middleSlot = centerSlot >= 0 ? centerSlot : (count - 1) / 2;

    gsap.set(seed, {
      width: 10,
      height: 10,
      opacity: 1,
      scaleX: 1,
      scaleY: 1,
    });
    gsap.set(seedFill, {
      scaleY: 0,
      transformOrigin: "bottom center",
    });

    items.forEach(({ el, inner }) => {
      gsap.set(el, {
        position: "fixed",
        top: 0,
        left: 0,
        width: thumbSize,
        height: thumbSize,
        x: centerX - thumbSize / 2,
        y: centerY - thumbSize / 2,
        opacity: 0,
        rotate: 0,
        scale: 0.6,
        transformOrigin: "center center",
        force3D: true,
      });
      if (inner) {
        gsap.set(inner, {
          scale: 1,
          yPercent: 0,
          force3D: true,
        });
      }
    });

    const timeline = gsap.timeline({
      onComplete: close,
    });
    timelineRef.current = timeline;

    // Stage 1: Centered 10x10 crosshair square fills dark (~30% calmer pacing)
    timeline.to(
      seedFill,
      {
        scaleY: 1,
        duration: 0.42,
        ease: "power2.inOut",
      },
      0.08,
    );

    // Stage 2: Expands horizontally into a thin dark bar
    timeline.to(
      seed,
      {
        width: clamp(vw * 0.06, 64, 96),
        height: 4,
        duration: 0.34,
        ease: "power2.inOut",
      },
      0.5,
    );

    // Stage 3: Bar fades as thumbnails fan out into horizontal row
    timeline.to(
      seed,
      {
        opacity: 0,
        scaleX: 1.8,
        duration: 0.26,
        ease: "power2.out",
      },
      0.82,
    );

    items.forEach(({ el }, slot) => {
      const targetRowX = rowStartX + slot * (thumbSize + thumbGap);
      timeline.to(
        el,
        {
          x: targetRowX,
          y: centerY - thumbSize / 2,
          opacity: 1,
          scale: 1,
          duration: 0.46,
          ease: "power2.inOut",
        },
        0.78 + Math.abs(slot - middleSlot) * 0.018,
      );
    });

    // Stage 4: Wait for every card to snap plumb-vertical on exact centerX (rotate 0, zero tilt)
    // BEFORE any card begins expanding into its final frame dimensions.
    items.forEach(({ el, inner, dim, offsetY, parallaxYPercent }, slot) => {
      const relativeSlot = slot - middleSlot;
      const intermediateSize = clamp(vw * 0.068, 72, 108);

      timeline.to(
        el,
        {
          x: centerX - intermediateSize / 2,
          y: centerY + relativeSlot * (intermediateSize * 0.9) - intermediateSize / 2,
          width: intermediateSize,
          height: intermediateSize,
          rotate: 0,
          duration: 0.48,
          ease: "power2.inOut",
        },
        1.3,
      );

      // Stage 5: Expand straight into exact HomeFilmstrip frame dimensions & positions
      // AND smoothly interpolate inner image to the exact resting scale(1.34) + parallaxY(-normalized * 24)!
      const expandStart = 1.8 + Math.abs(relativeSlot) * 0.008;
      timeline.to(
        el,
        {
          x: centerX - dim.width / 2,
          y: centerY + offsetY - dim.height / 2,
          width: dim.width,
          height: dim.height,
          rotate: 0,
          duration: 0.72,
          ease: "expo.inOut",
        },
        expandStart,
      );

      if (inner) {
        timeline.to(
          inner,
          {
            scale: 1.34,
            yPercent: parallaxYPercent,
            duration: 0.72,
            ease: "expo.inOut",
          },
          expandStart,
        );
      }
    });

    // Stage 6: Pixel-matched handoff to live HomeFilmstrip (zero zoom/parallax jump!)
    timeline.call(() => finishPreloader(), undefined, 2.62);
    timeline.to(
      root,
      {
        opacity: 0,
        duration: 0.28,
        ease: "power1.out",
      },
      2.68,
    );

    return () => {
      if (!finishedRef.current) {
        timeline.kill();
        finishPreloader();
      }
    };
  }, [active, close]);

  useEffect(() => {
    if (!active) return;
    const skip = () => close();
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [active, close]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      className="fixed inset-0 z-[45] flex cursor-pointer items-center justify-center overflow-hidden bg-[var(--bg)]"
      onClick={close}
      aria-hidden="true"
    >
      <div
        ref={seedRef}
        className="relative h-[10px] w-[10px] overflow-hidden border border-ink/35 bg-surface"
      >
        <div ref={seedFillRef} className="absolute inset-0 bg-ink" />
      </div>

      <div ref={stripRef} className="pointer-events-none fixed inset-0">
        {activeCovers.map((cover, index) => (
          <span
            key={`${cover}-${index}`}
            data-thumb
            aria-hidden="true"
            className="block overflow-hidden bg-surface opacity-0"
          >
            <span
              data-thumb-inner
              className="absolute -inset-[4%] block bg-cover bg-center will-change-transform"
              style={{ backgroundImage: `url(${cover})` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
