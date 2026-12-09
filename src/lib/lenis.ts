import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

export function stopScroll() {
  instance?.stop();
  document.body.style.overflow = "hidden";
}

export function startScroll() {
  instance?.start();
  document.body.style.overflow = "";
}

export function scrollToElement(
  element: HTMLElement | string,
  options: { center?: boolean; offset?: number } = {},
) {
  const { center = false, offset = -72 } = options;
  const target =
    typeof element === "string" ? document.querySelector<HTMLElement>(element) : element;

  if (!target) return;

  let top: number;
  if (center) {
    const rect = target.getBoundingClientRect();
    const room = Math.max(0, window.innerHeight - rect.height);
    top = window.scrollY + rect.top - Math.max(offset * -1, room / 2);
  } else {
    top = window.scrollY + target.getBoundingClientRect().top + offset;
  }

  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { duration: 1.15 });
  } else {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
}
