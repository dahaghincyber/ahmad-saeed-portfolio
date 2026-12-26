"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useViewMode } from "@/context/ViewModeContext";
import { ui } from "@/data/site";
import type { Lang } from "@/data/types";
import { cn } from "@/lib/cn";
import { localizePath, normalizeCanonicalPath } from "@/lib/locale";
import { isPreloaderDone, onPreloaderDone } from "@/lib/preloaderState";
import { navigateWithTransition, notifyRouteChanged } from "@/lib/viewTransition";
import AboutOverlay from "./AboutOverlay";
import { GlobeIcon, MoonIcon, SunIcon } from "./icons";
import Preloader from "./Preloader";
import TelemetryTracker from "./TelemetryTracker";

type SiteShellProps = {
  covers: string[];
  children: React.ReactNode;
};

export default function SiteShell({ covers, children }: SiteShellProps) {
  const { content } = useContent();
  const { lang, isRtl, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [aboutOpen, setAboutOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preloaderReady, setPreloaderReady] = useState(() => isPreloaderDone());

  const canonicalPath = normalizeCanonicalPath(pathname);
  const isAdmin = Boolean(pathname && pathname.startsWith("/admin"));
  const isHome = canonicalPath === "/";
  const isFilmography = canonicalPath.startsWith("/filmography");
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  useEffect(() => {
    notifyRouteChanged();
  }, [pathname]);

  useEffect(() => {
    if (isPreloaderDone()) {
      setPreloaderReady(true);
      return;
    }
    return onPreloaderDone(() => setPreloaderReady(true));
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const value =
        scrollable > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)))
          : 0;
      setProgress(value);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.dataset.viewTransition === "manual") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      navigateWithTransition(router, `${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  if (isAdmin) {
    return <main id="main">{children}</main>;
  }

  return (
    <>
      <TelemetryTracker />
      <Preloader covers={covers} />

      <a href="#main" className="skip-link">
        {lang === "en"
          ? "Skip to content"
          : lang === "ar"
            ? "انتقل إلى المحتوى"
            : "رفتن به محتوا"}
      </a>

      {/* Strict 4-Corner Top Bar: Top-Start (Brand) + Top-End (ViewMode / Theme / Globe) */}
      <header
        className={cn(
          "site-header-fixed pointer-events-none fixed inset-x-0 top-0 z-[52]",
          // Real frosted glass backdrop (CSS var alpha via --frosted-bg) on ALL pages on mobile (<768px),
          // and on inner scrollable pages on desktop.
          isHome ? "site-header-frosted-mobile" : "site-header-frosted",
        )}
      >
        <div className="flex w-full flex-nowrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 md:py-3 lg:px-[1.1vw] lg:py-[0.85vw]">
          {/* TOP-START: Brand Name */}
          <Link
            href={localizePath(lang, "/")}
            className="brand pointer-events-auto shrink-0 whitespace-nowrap transition-opacity duration-[250ms] hover:opacity-50"
            aria-label={t(content.site.name)}
          >
            {t(content.site.name)}
          </Link>

          {/* TOP-END: Single grouped UX controls cluster */}
          <div className="pointer-events-auto flex shrink-0 flex-nowrap items-center gap-2.5 sm:gap-4 lg:gap-[1.6vw]">
            {isHome && (
              <div
                className={cn(
                  "flex items-center transition-all duration-700 ease-editorial",
                  preloaderReady
                    ? "opacity-100 blur-0"
                    : "md:pointer-events-none md:opacity-0 md:blur-[4px]",
                )}
              >
                <ViewToggle />
              </div>
            )}

            <ThemeToggle />
            <LanguageGlobe />
          </div>
        </div>
      </header>

      <main id="main">{children}</main>

      {/* Subtle frosted bottom bar backing on inner scrollable pages so corner links stay crisp over scrolling rows */}
      {!isHome && (
        <div
          aria-hidden="true"
          className="site-footer-frosted pointer-events-none fixed inset-x-0 bottom-0 z-40 h-11 sm:h-12 lg:h-[3vw]"
        />
      )}

      {/* BOTTOM-START: Filmography link */}
      <Link
        href={localizePath(lang, "/filmography/")}
        aria-current={isFilmography ? "page" : undefined}
        className={cn(
          "fixed bottom-3 start-3.5 z-50 whitespace-nowrap text-ink transition-opacity duration-[250ms] hover:opacity-55 sm:bottom-4 sm:start-6 lg:bottom-[0.85vw] lg:start-[1.1vw]",
          isRtl ? "font-arabic text-[13px] font-medium" : "nav-link",
          isFilmography ? "underline underline-offset-4 opacity-100" : "opacity-90",
        )}
      >
        {t(ui.nav.filmography)}
      </Link>

      {/* BOTTOM-CENTER: Scroll Progress (0%-100%) on inner scrollable pages only */}
      {!isHome && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed bottom-3 left-1/2 z-50 -translate-x-1/2 font-mono text-[10px] font-medium tracking-[0.06em] text-ink/75 sm:bottom-4 lg:bottom-[0.85vw]"
        >
          {progress}%
        </span>
      )}

      {/* BOTTOM-END: Merged About & Contact trigger */}
      <button
        type="button"
        onClick={() => setAboutOpen((current) => !current)}
        className={cn(
          "site-contact-fixed fixed bottom-3 end-3.5 z-50 whitespace-nowrap text-ink transition-opacity duration-[250ms] hover:opacity-55 sm:bottom-4 sm:end-6 lg:bottom-[0.85vw] lg:end-[1.1vw]",
          isRtl ? "font-arabic text-[13px] font-medium" : "nav-link",
          aboutOpen ? "underline underline-offset-4 opacity-100" : "opacity-90",
        )}
      >
        {t(ui.nav.about)}
      </button>

      <AboutOverlay open={aboutOpen} onClose={closeAbout} />
    </>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const actionLabel = t(isDark ? ui.theme.toLight : ui.theme.toDark);
  const ariaLabel = `${t(ui.theme.label)} — ${actionLabel}`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      data-theme-toggle
      data-theme-state={theme}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center text-ink transition-opacity duration-[250ms] hover:opacity-55",
        className,
      )}
    >
      {isDark ? (
        <MoonIcon className="h-[17px] w-[17px]" />
      ) : (
        <SunIcon className="h-[17px] w-[17px]" />
      )}
    </button>
  );
}

function LanguageGlobe() {
  const { lang, persianEnabled, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const options: Array<{ code: Lang; label: string; dir: "ltr" | "rtl" }> = [
    ...(persianEnabled ? [{ code: "fa" as const, label: "فارسی", dir: "rtl" as const }] : []),
    { code: "ar", label: "العربية", dir: "rtl" },
    { code: "en", label: "English", dir: "ltr" },
  ];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={t(ui.a11y.language)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={t(ui.a11y.language)}
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center text-ink transition-opacity duration-[250ms]",
          open ? "opacity-100" : "opacity-85 hover:opacity-50",
        )}
      >
        <GlobeIcon className="h-[17px] w-[17px]" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t(ui.a11y.language)}
          className="site-popover-surface absolute end-0 top-full z-[60] mt-2 flex min-w-[104px] flex-col gap-0.5 px-2.5 py-2 shadow-sm"
        >
          {options.map((opt) => {
            const active = lang === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={opt.code}
                dir={opt.dir}
                onClick={() => {
                  setLang(opt.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center justify-between gap-2 whitespace-nowrap px-1 py-1 text-start transition-opacity duration-200",
                  opt.code === "en"
                    ? "font-mono text-[10.5px] uppercase tracking-[0.06em]"
                    : "font-arabic text-[12.5px]",
                  active ? "font-medium text-ink opacity-100" : "text-ink/50 hover:text-ink hover:opacity-100",
                )}
              >
                <span>{opt.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-[4px] w-[4px] rounded-full bg-ink transition-opacity",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ViewToggle() {
  const { t } = useLanguage();
  const { view, setView } = useViewMode();

  return (
    <div
      className="flex items-center gap-2 sm:gap-3.5"
      role="group"
      aria-label={t(ui.home.view)}
    >
      <button
        type="button"
        data-view-mode="list"
        onClick={() => setView("list")}
        aria-pressed={view === "list"}
        className={cn(
          "nav-link whitespace-nowrap text-ink transition-opacity duration-[250ms]",
          view === "list" ? "opacity-100" : "opacity-35 hover:opacity-65",
        )}
      >
        {t(ui.home.list)}
      </button>
      <button
        type="button"
        data-view-mode="slider"
        onClick={() => setView("slider")}
        aria-pressed={view === "slider"}
        className={cn(
          "nav-link whitespace-nowrap text-ink transition-opacity duration-[250ms]",
          view === "slider" ? "opacity-100" : "opacity-35 hover:opacity-65",
        )}
      >
        {t(ui.home.slider)}
      </button>
    </div>
  );
}
