"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/site";
import { startScroll, stopScroll } from "@/lib/lenis";
import { cn } from "@/lib/cn";
import { CloseIcon } from "./icons";

type OverlayProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  tone?: "default" | "centered";
};

export default function Overlay({
  open,
  onClose,
  label,
  children,
  tone = "default",
}: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    stopScroll();
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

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

  if (!open) return null;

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

  return (
    <div
      className="fixed inset-0 z-[70] animate-overlay-in"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onKeyDown={trapFocus}
    >
      <div
        className="glass absolute inset-0"
        aria-hidden="true"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex shrink-0 justify-end px-4 py-3 sm:px-6">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="group inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas/60 px-4 py-2 text-[10px] font-medium uppercase tracking-label text-secondary transition hover:border-ink/40 hover:text-ink"
          >
            <CloseIcon className="h-3 w-3 transition group-hover:rotate-90" />
            <span>{t(ui.detail.close)}</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className={cn("min-h-full", tone === "centered" && "flex items-center")}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
