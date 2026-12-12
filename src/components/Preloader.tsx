"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { finishPreloader, startPreloader } from "@/lib/preloaderState";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";

let hasPlayedOnThisDocumentLoad = false;

type PreloaderProps = {
  covers: string[];
};

export default function Preloader({ covers }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);
  const [active, setActive] = useState(true);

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
    const strip = stripRef.current;
    if (!root || !strip) return;

    const thumbs = Array.from(strip.querySelectorAll<HTMLElement>("[data-thumb]"));
    if (!thumbs.length) {
      close();
      return;
    }

    hasPlayedOnThisDocumentLoad = true;
    startPreloader();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const size = 14;
    const gap = 8;
    const totalHeight = thumbs.length * size + (thumbs.length - 1) * gap;
    const startY = (viewportHeight - totalHeight) / 2;
    const centerX = viewportWidth / 2;
    const rects = thumbs.map((thumb) => thumb.getBoundingClientRect());
    const middle = (thumbs.length - 1) / 2;

    const timeline = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: close,
    });
    timelineRef.current = timeline;

    thumbs.forEach((thumb, index) => {
      const rect = rects[index];
      gsap.set(thumb, {
        position: "fixed",
        top: 0,
        left: 0,
        width: rect.width || size,
        height: rect.height || size,
        x: rect.left,
        y: rect.top,
        opacity: 0,
        rotate: 0,
        transformOrigin: "center center",
        force3D: true,
      });

      timeline.to(
        thumb,
        { opacity: 1, duration: 0.14, ease: "power1.out" },
        index * 0.012,
      );

      timeline.to(
        thumb,
        {
          x: rect.left + index * 1.4,
          y: rect.top + (index - middle) * 2.4,
          rotate: -14,
          scale: 1 - Math.abs(index - middle) * 0.012,
          duration: 0.28,
          ease: "power2.out",
        },
        0.18 + index * 0.006,
      );

      timeline.to(
        thumb,
        {
          x: centerX - size / 2,
          y: startY + index * (size + gap),
          rotate: 0,
          scale: 1,
          width: size,
          height: size,
          duration: 0.55,
          ease: "power3.inOut",
        },
        0.46 + index * 0.01,
      );
    });

    timeline.to(root, { opacity: 0, duration: 0.18, ease: "power1.out" }, 1.08);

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
      className="fixed inset-0 z-[90] flex cursor-pointer items-center justify-center overflow-hidden bg-[var(--bg)]"
      onClick={close}
      aria-hidden="true"
    >
      <div ref={stripRef} className="flex items-center gap-2">
        {covers.slice(0, 10).map((cover, index) => (
          <span
            key={`${cover}-${index}`}
            data-thumb
            aria-hidden="true"
            className="relative block h-[14px] w-[14px] overflow-hidden bg-surface bg-cover bg-center opacity-0"
            style={{ backgroundImage: `url(${cover})` }}
          />
        ))}
      </div>
    </div>
  );
}
