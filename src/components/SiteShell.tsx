"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useViewMode } from "@/context/ViewModeContext";
import { site, ui } from "@/data/site";
import { cn } from "@/lib/cn";
import AboutOverlay from "./AboutOverlay";
import ContactOverlay from "./ContactOverlay";
import Preloader from "./Preloader";

type SiteShellProps = {
  covers: string[];
  children: React.ReactNode;
};

type OverlayName = "about" | "contact" | null;

export default function SiteShell({ covers, children }: SiteShellProps) {
  const { lang, t, toggleLang } = useLanguage();
  const pathname = usePathname();
  const [overlay, setOverlay] = useState<OverlayName>(null);
  const [progress, setProgress] = useState(0);

  const isHome = pathname === "/";
  const isFilmography = Boolean(pathname && pathname.startsWith("/filmography"));
  const closeOverlay = useCallback(() => setOverlay(null), []);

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

  return (
    <>
      <Preloader covers={covers} />

      <a href="#main" className="skip-link">
        {lang === "en" ? "Skip to content" : "انتقل إلى المحتوى"}
      </a>

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-3 px-3 py-4 sm:px-6 lg:h-16 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-10 lg:py-0">
          <div className="flex items-center justify-between gap-3 lg:contents">
            <div className="flex min-w-0 items-center gap-5 sm:gap-9">
              <Link
                href="/"
                className="brand shrink-0 transition-opacity hover:opacity-50"
                aria-label={t(site.name)}
              >
                {t(site.name)}
              </Link>

              {isHome && (
                <div className="hidden lg:flex">
                  <ViewToggle />
                </div>
              )}
            </div>

            <nav className="flex shrink-0 items-center gap-3 sm:gap-7">
              <Link
                href="/filmography/"
                className={cn(
                  "nav-link transition-colors",
                  isFilmography ? "text-ink" : "text-muted hover:text-ink",
                )}
                aria-current={isFilmography ? "page" : undefined}
              >
                {t(ui.nav.filmography)}
              </Link>
              <button
                type="button"
                onClick={() => setOverlay("about")}
                className={cn(
                  "nav-link transition-colors",
                  overlay === "about" ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {t(ui.nav.about)}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                aria-label={t(ui.a11y.switchLang)}
                className="inline-flex items-center gap-1.5"
              >
                <span
                  className={cn(
                    "font-mono text-[10px] tracking-[0.08em] transition-colors",
                    lang === "en" ? "text-ink" : "text-muted",
                  )}
                >
                  EN
                </span>
                <span className="text-[9px] text-muted" aria-hidden="true">
                  /
                </span>
                <span
                  className={cn(
                    "font-arabic text-[13px] leading-none transition-colors",
                    lang === "ar" ? "font-medium text-ink" : "text-muted",
                  )}
                >
                  عربي
                </span>
              </button>
            </nav>
          </div>

          {isHome && (
            <div className="flex lg:hidden">
              <ViewToggle />
            </div>
          )}
        </div>
      </header>

      <main id="main">{children}</main>

      <span
        aria-hidden="true"
        className="pointer-events-none fixed bottom-5 start-5 z-40 font-mono text-[10px] tracking-[0.08em] text-white mix-blend-difference sm:bottom-6 sm:start-6"
      >
        {progress}%
      </span>

      <button
        type="button"
        onClick={() => setOverlay("contact")}
        className={cn(
          "fixed bottom-5 end-5 z-40 text-white mix-blend-difference transition-opacity hover:opacity-60 sm:bottom-6 sm:end-6",
          lang === "ar"
            ? "font-arabic text-[13px] font-medium"
            : "text-[10px] uppercase tracking-[0.12em]",
        )}
      >
        {t(ui.nav.contact)}
      </button>

      <AboutOverlay open={overlay === "about"} onClose={closeOverlay} />
      <ContactOverlay open={overlay === "contact"} onClose={closeOverlay} />
    </>
  );
}

function ViewToggle() {
  const { t } = useLanguage();
  const { view, setView } = useViewMode();

  return (
    <div className="flex items-center gap-2" role="group" aria-label={t(ui.home.view)}>
      <button
        type="button"
        onClick={() => setView("list")}
        aria-pressed={view === "list"}
        className={cn(
          "nav-link transition-colors",
          view === "list" ? "text-ink" : "text-muted hover:text-secondary",
        )}
      >
        {t(ui.home.list)}
      </button>
      <span className="text-[9px] text-muted" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        onClick={() => setView("slider")}
        aria-pressed={view === "slider"}
        className={cn(
          "nav-link transition-colors",
          view === "slider" ? "text-ink" : "text-muted hover:text-secondary",
        )}
      >
        {t(ui.home.slider)}
      </button>
    </div>
  );
}
