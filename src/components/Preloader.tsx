"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";

const SESSION_KEY = "as-preloader-seen";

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
    setActive(false);
    document.documentElement.classList.remove("is-preloading");
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!active) return;

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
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

    document.documentElement.classList.add("is-preloading");

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const itemHeight = Math.min(64, Math.max(30, viewportHeight * 0.062));
    const itemWidth = itemHeight * 1.6;
    const gap = 4;
    const totalHeight = thumbs.length * itemHeight + (thumbs.length - 1) * gap;
    const startY = (viewportHeight - totalHeight) / 2;
    const centerX = viewportWidth / 2;
    const rects = thumbs.map((thumb) => thumb.getBoundingClientRect());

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
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top,
        transformOrigin: "top left",
      });
      timeline.to(
        thumb,
        {
          x: centerX - itemWidth / 2,
          y: startY + index * (itemHeight + gap),
          width: itemWidth,
          height: itemHeight,
          duration: 0.62,
        },
        0,
      );
    });

    timeline.to(
      root.querySelectorAll("[data-preloader-meta]"),
      { opacity: 0, duration: 0.18, ease: "power1.out" },
      0.18,
    );
    timeline.to(
      root,
      { opacity: 0, duration: 0.22, ease: "power1.out" },
      0.8,
    );

    return () => {
      timeline.kill();
      document.documentElement.classList.remove("is-preloading");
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
      className="fixed inset-0 z-[90] flex cursor-pointer items-center justify-center bg-canvas"
      onClick={close}
      aria-hidden="true"
    >
      <div ref={stripRef} className="flex items-center gap-[6px]">
        {covers.slice(0, 10).map((cover, index) => (
          <div
            key={`${cover}-${index}`}
            data-thumb
            aria-hidden="true"
            className="relative h-5 w-4 overflow-hidden bg-surface bg-cover bg-center grayscale"
            style={{ backgroundImage: `url(${cover})` }}
          />
        ))}
      </div>
      <div
        data-preloader-meta
        className="absolute inset-x-0 bottom-7 flex items-center justify-between px-5 sm:px-7"
      >
        <span className="eyebrow">{site.name.en}</span>
        <span className="eyebrow">{site.years}</span>
      </div>
    </div>
  );
}
