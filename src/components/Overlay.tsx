"use client";

import { useEffect, useRef, useState } from "react";
import { startScroll, stopScroll } from "@/lib/lenis";
import { cn } from "@/lib/cn";

type OverlayProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  tone?: "default" | "centered";
};

const EXIT_MS = 320;
const INTERACTIVE_SELECTOR =
  "a, button, video, iframe, input, textarea, select, [data-overlay-interactive]";

export default function Overlay({
  open,
  onClose,
  label,
  children,
  tone = "default",
}: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  // Smooth mount + enter + exit lifecycle
  useEffect(() => {
    if (open) {
      setRendered(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    stopScroll();
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      startScroll();
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!rendered) return null;

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Click anywhere (even over static text or whitespace) to close.
  // Ignore only clicks on interactive controls or when the user just dragged to select text.
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest(INTERACTIVE_SELECTOR)) return;
    const selection = window.getSelection()?.toString().trim() ?? "";
    if (selection.length > 0) return;
    onClose();
  };

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      className={cn(
        "fixed inset-0 z-[70] cursor-pointer outline-none",
        visible ? "pointer-events-auto" : "pointer-events-none",
      )}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onKeyDown={trapFocus}
      onClick={handleOverlayClick}
    >
      {/* Animate background-color and refined 6px backdrop-filter in exact lockstep */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: visible ? "var(--overlay-bg)" : "transparent",
          backdropFilter: visible ? "blur(6px)" : "blur(0px)",
          WebkitBackdropFilter: visible ? "blur(6px)" : "blur(0px)",
          transition:
            "background-color 320ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 320ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-backdrop-filter 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 h-full overflow-y-auto overscroll-contain pt-24 transition-[opacity,transform] duration-[320ms] ease-editorial sm:pt-28",
          visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        )}
        data-lenis-prevent
      >
        <div
          className={cn(
            "min-h-full w-full",
            tone === "centered" && "flex items-center justify-center",
          )}
        >
          <div data-overlay-body className="mx-auto w-fit max-w-full cursor-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
