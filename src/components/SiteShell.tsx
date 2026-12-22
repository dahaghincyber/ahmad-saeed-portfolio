"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useViewMode } from "@/context/ViewModeContext";
import { ENABLE_PERSIAN_PREVIEW, site, ui } from "@/data/site";
import { cn } from "@/lib/cn";
import { isPreloaderDone, onPreloaderDone } from "@/lib/preloaderState";
import { navigateWithTransition, notifyRouteChanged } from "@/lib/viewTransition";
import AboutOverlay from "./AboutOverlay";
import ContactOverlay from "./ContactOverlay";
import Preloader from "./Preloader";
import TelemetryTracker from "./TelemetryTracker";

type SiteShellProps = {
  covers: string[];
  children: React.ReactNode;
};

type OverlayName = "about" | "contact" | null;

export default function SiteShell({ covers, children }: SiteShellProps) {
  const { lang, isRtl, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [overlay, setOverlay] = useState<OverlayName>(null);
  const [progress, setProgress] = useState(0);
  const [preloaderReady, setPreloaderReady] = useState(() => isPreloaderDone());

  const isAdmin = Boolean(pathname && pathname.startsWith("/admin"));
  const isHome = pathname === "/";
  const isFilmography = Boolean(pathname && pathname.startsWith("/filmography"));
  const closeOverlay = useCallback(() => setOverlay(null), []);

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

      <header
        className={cn(
          "site-header-fixed pointer-events-none fixed inset-x-0 top-0 z-[52]",
          !isHome && "bg-[var(--bg)]/85 backdrop-blur-[6px]",
        )}
      >
        <div className="relative flex w-full flex-col gap-2 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-[1.1vw] lg:py-[0.85vw]">
          <div className="flex items-center justify-between gap-3 lg:contents">
            <Link
              href="/"
              className="brand pointer-events-auto shrink-0 transition-opacity duration-[250ms] hover:opacity-50"
              aria-label={t(site.name)}
            >
              {t(site.name)}
            </Link>

            {isHome && (
              <div
                className={cn(
                  "pointer-events-auto hidden transition-all duration-700 ease-editorial lg:fixed lg:start-[16.5vw] lg:top-[0.85vw] lg:flex",
                  preloaderReady
                    ? "opacity-100 blur-0"
                    : "pointer-events-none opacity-0 blur-[4px]",
                )}
              >
                <ViewToggle />
              </div>
            )}

            <nav className="pointer-events-auto flex shrink-0 items-center gap-4 sm:gap-7 lg:gap-[2.4vw]">
              <button
                type="button"
                onClick={() => setOverlay(overlay === "about" ? null : "about")}
                className={cn(
                  "nav-link group relative py-0.5 transition-opacity duration-[250ms]",
                  overlay === "about" ? "text-ink opacity-100" : "text-ink opacity-85 hover:opacity-50",
                )}
              >
                {t(ui.nav.about)}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-1 start-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-ink transition-opacity duration-200",
                    overlay === "about" ? "opacity-100" : "opacity-0 group-hover:opacity-60",
                  )}
                />
              </button>
              <Link
                href="/filmography/"
                className={cn(
                  "nav-link group relative py-0.5 transition-opacity duration-[250ms]",
                  isFilmography ? "text-ink opacity-100" : "text-ink opacity-85 hover:opacity-50",
                )}
                aria-current={isFilmography ? "page" : undefined}
              >
                {t(ui.nav.filmography)}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-1 start-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-ink transition-opacity duration-200",
                    isFilmography ? "opacity-100" : "opacity-0 group-hover:opacity-60",
                  )}
                />
              </Link>
              <LanguageSwitcher className="hidden lg:flex" />
              <ThemeToggle className="hidden lg:inline-flex" />
            </nav>
          </div>

          <div className="pointer-events-auto flex items-center justify-between gap-2 lg:hidden">
            {isHome ? <ViewToggle /> : <span aria-hidden="true" />}
            <div className="ms-auto flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main id="main">{children}</main>

      {!isHome && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed bottom-3 start-4 z-50 font-mono text-[10px] font-medium tracking-[0.06em] text-ink sm:bottom-4 sm:start-6 lg:bottom-[0.85vw] lg:start-[1.1vw]"
        >
          {progress}%
        </span>
      )}

      <button
        type="button"
        onClick={() => setOverlay(overlay === "contact" ? null : "contact")}
        className={cn(
          "site-contact-fixed fixed bottom-3 end-4 z-50 text-ink transition-opacity duration-[250ms] hover:underline hover:opacity-70 sm:bottom-4 sm:end-6 lg:bottom-[0.85vw] lg:end-[1.1vw]",
          isRtl
            ? "font-arabic text-[13px] font-medium"
            : "nav-link",
        )}
      >
        {t(ui.nav.contact)}
      </button>

      <AboutOverlay open={overlay === "about"} onClose={closeOverlay} />
      <ContactOverlay open={overlay === "contact"} onClose={closeOverlay} />
    </>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { lang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = t(isDark ? ui.theme.dark : ui.theme.light);
  const ariaLabel = `${t(ui.theme.label)} — ${label}`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 text-ink transition-opacity duration-[250ms] hover:opacity-55",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="theme-square block h-[7px] w-[7px] shrink-0 border border-ink"
      />
      <span
        aria-hidden="true"
        className={cn(
          "theme-label nav-link inline-flex h-full items-center justify-start whitespace-nowrap leading-none",
          lang === "en" ? "w-[36px]" : "w-[42px]",
        )}
      >
        <span className="theme-label-light">{t(ui.theme.light)}</span>
        <span className="theme-label-dark">{t(ui.theme.dark)}</span>
      </span>
    </button>
  );
}

function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, t, setLang } = useLanguage();

  return (
    <div
      className={cn("flex items-center gap-1 sm:gap-1.5", className)}
      role="group"
      aria-label={t(ui.a11y.language)}
    >
      <button
        type="button"
        lang="en"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "inline-flex w-[22px] items-center justify-center font-mono text-[10px] leading-none tracking-[0.06em] transition-opacity duration-[250ms]",
          lang === "en" ? "text-ink opacity-100" : "text-ink opacity-35 hover:opacity-70",
        )}
      >
        EN
      </button>
      <span
        className="inline-flex w-[6px] justify-center font-mono text-[9px] text-ink opacity-25"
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
          "inline-flex w-[34px] items-center justify-center font-arabic text-[13px] leading-none transition-opacity duration-[250ms]",
          lang === "ar" ? "text-ink opacity-100" : "text-ink opacity-35 hover:opacity-70",
        )}
      >
        عربي
      </button>
      {ENABLE_PERSIAN_PREVIEW && (
        <>
          <span
            className="inline-flex w-[6px] justify-center font-mono text-[9px] text-ink opacity-25"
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
              "inline-flex w-[44px] items-center justify-center font-arabic text-[13px] leading-none transition-opacity duration-[250ms]",
              lang === "fa" ? "text-ink opacity-100" : "text-ink opacity-35 hover:opacity-70",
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
    <div className="flex items-center gap-4" role="group" aria-label={t(ui.home.view)}>
      <button
        type="button"
        onClick={() => setView("list")}
        aria-pressed={view === "list"}
        className={cn(
          "nav-link text-ink transition-opacity duration-[250ms]",
          view === "list" ? "opacity-100" : "opacity-30 hover:opacity-60",
        )}
      >
        {t(ui.home.list)}
      </button>
      <button
        type="button"
        onClick={() => setView("slider")}
        aria-pressed={view === "slider"}
        className={cn(
          "nav-link text-ink transition-opacity duration-[250ms]",
          view === "slider" ? "opacity-100" : "opacity-30 hover:opacity-60",
        )}
      >
        {t(ui.home.slider)}
      </button>
    </div>
  );
}
