"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useViewMode } from "@/context/ViewModeContext";
import { ENABLE_PERSIAN_PREVIEW, site, ui } from "@/data/site";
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
  const { lang, isRtl, t, setLang } = useLanguage();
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
        {lang === "en"
          ? "Skip to content"
          : lang === "ar"
            ? "انتقل إلى المحتوى"
            : "رفتن به محتوا"}
      </a>

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-2 px-3 pb-4 pt-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-10">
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

            <nav className="flex shrink-0 items-center gap-3 sm:gap-6">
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
              <LanguageSwitcher className="hidden lg:flex" />
            </nav>
          </div>

          <div className="flex items-center justify-between gap-3 lg:hidden">
            {isHome ? <ViewToggle /> : <span aria-hidden="true" />}
            <LanguageSwitcher className="ms-auto" />
          </div>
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
          isRtl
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

function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, t, setLang } = useLanguage();

  return (
    <div
      className={cn("flex items-center gap-1.5", className)}
      role="group"
      aria-label={t(ui.a11y.language)}
    >
      <button
        type="button"
        lang="en"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "inline-flex w-[22px] items-center justify-center font-mono text-[10px] leading-none tracking-[0.08em] transition-colors duration-[250ms]",
          lang === "en" ? "text-ink" : "text-[#B8B8B8] hover:text-secondary",
        )}
      >
        EN
      </button>
      <span
        className="inline-flex w-[6px] justify-center font-mono text-[9px] text-muted"
        aria-hidden="true"
      >
        /
      </span>
      <button
        type="button"
        lang="ar"
        onClick={() => setLang("ar")}
        aria-pressed={lang === "ar"}
        className={cn(
          "inline-flex w-[34px] items-center justify-center font-arabic text-[13px] leading-none transition-colors duration-[250ms]",
          lang === "ar" ? "text-ink" : "text-[#B8B8B8] hover:text-secondary",
        )}
      >
        عربي
      </button>
      {ENABLE_PERSIAN_PREVIEW && (
        <>
          <span
            className="inline-flex w-[6px] justify-center font-mono text-[9px] text-muted"
            aria-hidden="true"
          >
            /
          </span>
          <button
            type="button"
            lang="fa"
            onClick={() => setLang("fa")}
            aria-pressed={lang === "fa"}
            className={cn(
              "inline-flex w-[44px] items-center justify-center font-arabic text-[13px] leading-none transition-colors duration-[250ms]",
              lang === "fa" ? "text-ink" : "text-[#B8B8B8] hover:text-secondary",
            )}
          >
            فارسی
          </button>
        </>
      )}
    </div>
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
